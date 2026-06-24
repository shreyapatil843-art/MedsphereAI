import { getConfiguredApiKey } from "./dietAiApi"
import { buildTrilingualReportInsight } from "./reportInsight"
import type { ReportInsightTri, ReportSummaryLang } from "./types"

function langInstruction(lang: ReportSummaryLang): string {
  switch (lang) {
    case "kn":
      return "Write your entire response in Kannada (ಕನ್ನಡ), using Kannada script. Keep medical terms or units in common form if there is no simple Kannada equivalent."
    case "hi":
      return "Write your entire response in Hindi (देवनागरी). Keep medical terms or units in common form if there is no simple Hindi equivalent."
    default:
      return "Write your entire response in clear, simple English suitable for a non-medical reader."
  }
}

async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  const bytes = new Uint8Array(buf)
  let binary = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

async function extractPdfPlainText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist")
  const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
  pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const maxPages = Math.min(pdf.numPages, 14)
  const parts: string[] = []
  for (let p = 1; p <= maxPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    const line = content.items
      .map((item) => ("str" in item ? String((item as { str: string }).str) : ""))
      .join(" ")
    parts.push(line)
  }
  return parts.join("\n").replace(/\s+/g, " ").trim()
}

function detectKind(file: File): "image" | "pdf" | "text" | "unsupported" {
  const name = file.name.toLowerCase()
  const mime = (file.type || "").toLowerCase()
  if (mime.startsWith("image/") && mime !== "image/svg+xml") return "image"
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf"
  if (mime.startsWith("text/") || name.endsWith(".txt")) return "text"
  return "unsupported"
}

/**
 * Reads the uploaded file and asks the configured OpenAI model to explain it
 * in the requested language. Not a clinical diagnosis.
 */
export async function analyzeMedicalReportWithAi(file: File, lang: ReportSummaryLang): Promise<string> {
  const apiKey = getConfiguredApiKey()
  if (!apiKey) {
    throw new Error("NO_KEY")
  }

  const maxBytes = 18 * 1024 * 1024
  if (file.size > maxBytes) {
    throw new Error("FILE_TOO_LARGE: Please use a file under about 18 MB, or a smaller photo export.")
  }

  const base = (import.meta.env.VITE_OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "")
  const model = import.meta.env.VITE_OPENAI_MODEL?.trim() || "gpt-4o-mini"

  const system = [
    "You help patients understand medical laboratory, prescription, and imaging reports.",
    "You are NOT a licensed clinician. Do not give definitive diagnoses or change medications.",
    "Explain in plain language: (1) what type of report this seems to be, (2) the main findings you can see, (3) what the patient might reasonably do next (e.g. follow up with their doctor, repeat tests) — always defer to their treating doctor.",
    langInstruction(lang),
    "Use short sections or bullet lists when helpful. Aim for under about 900 words.",
  ].join(" ")

  const kind = detectKind(file)
  const mime = file.type || "application/octet-stream"

  let messages: { role: "system" | "user"; content: unknown }[]

  if (kind === "image") {
    const b64 = await fileToBase64(file)
    const dataUrl = `data:${mime};base64,${b64}`
    messages = [
      { role: "system", content: system },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `The uploaded medical report image file name is "${file.name}". Read the image and explain it for the patient.`,
          },
          { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
        ],
      },
    ]
  } else if (kind === "pdf") {
    let text: string
    try {
      text = await extractPdfPlainText(file)
    } catch {
      throw new Error(
        "PDF_READ_FAILED: Could not read this PDF in the browser. Try a photo (JPG/PNG) of each page, or export the report as text/PDF from your lab portal.",
      )
    }
    if (text.length < 50) {
      throw new Error(
        "PDF_TEXT_TOO_SHORT: Very little text was found in this PDF (it may be a scan). Upload clear photos (JPG/PNG) of the pages instead.",
      )
    }
    const clipped = text.slice(0, 28000)
    messages = [
      { role: "system", content: system },
      {
        role: "user",
        content: `File name: "${file.name}".\nExtracted text from the PDF (may be incomplete):\n\n${clipped}`,
      },
    ]
  } else if (kind === "text") {
    const raw = (await file.text()).trim()
    const clipped = raw.slice(0, 28000) || "(empty file)"
    messages = [
      { role: "system", content: system },
      {
        role: "user",
        content: `File name: "${file.name}".\nReport text:\n\n${clipped}`,
      },
    ]
  } else {
    throw new Error(
      `Unsupported file type. Please upload a PDF, a clear photo (JPG, PNG, WebP), or a .txt file.`,
    )
  }

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.45,
      max_tokens: 2000,
    }),
  })

  if (!res.ok) {
    let detail = ""
    try {
      const j = (await res.json()) as { error?: { message?: string } }
      detail = j.error?.message ?? ""
    } catch {
      try {
        detail = await res.text()
      } catch {
        /* ignore */
      }
    }
    throw new Error(detail || `Request failed (${res.status})`)
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error("Empty model response")
  return text
}

function pickTriLang(tri: ReportInsightTri, lang: ReportSummaryLang): string {
  return lang === "kn" ? tri.kn : lang === "hi" ? tri.hi : tri.en
}

function offlineBanner(lang: ReportSummaryLang): string {
  switch (lang) {
    case "kn":
      return "— ಆಫ್‌ಲೈನ್ ಮಾರ್ಗದರ್ಶನ (OpenAI API ಕೀ ಇಲ್ಲ). ಚಿತ್ರಗಳ ಪೂರ್ಣ ವಿಶ್ಲೇಷಣೆಗೆ ಕೀ ಉಳಿಸಿ. —\n\n"
    case "hi":
      return "— ऑफ़लाइन मार्गदर्शन (कोई OpenAI API कुंजी नहीं)। छवियों के लिए ऊपर कुंजी सहेजें। —\n\n"
    default:
      return "— Offline guide (no OpenAI API key). Save a key below for full AI on photos and scanned PDFs. —\n\n"
  }
}

function excerptToHighlights(raw: string): string[] {
  const cleaned = raw.replace(/\s+/g, " ").trim()
  if (!cleaned) return []
  const size = 160
  const chunks: string[] = []
  for (let i = 0; i < cleaned.length && chunks.length < 8; i += size) {
    chunks.push(cleaned.slice(i, i + size))
  }
  return chunks
}

async function buildOfflineReportFromFile(file: File, lang: ReportSummaryLang): Promise<string> {
  const title = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Medical report"
  const fileName = file.name
  const kind = detectKind(file)

  if (kind === "unsupported") {
    return (
      offlineBanner(lang) +
      pickTriLang(
        buildTrilingualReportInsight({
          title,
          fileName,
          highlights: [
            "This file type is not supported here. Use PDF, JPG/PNG/WebP photo, or a .txt export from your lab.",
          ],
          abnormal: [],
        }),
        lang,
      )
    )
  }

  if (kind === "image") {
    return (
      offlineBanner(lang) +
      pickTriLang(
        buildTrilingualReportInsight({
          title,
          fileName,
          highlights: [
            "Image file: reading numbers and handwriting from photos needs an OpenAI API key in this app. Save your key below, then submit again.",
          ],
          abnormal: [],
        }),
        lang,
      )
    )
  }

  let rawText = ""
  if (kind === "text") {
    rawText = (await file.text()).trim()
  } else if (kind === "pdf") {
    try {
      rawText = await extractPdfPlainText(file)
    } catch {
      rawText = ""
    }
  }

  const highlights = excerptToHighlights(rawText).slice(0, 8)
  if (kind === "pdf" && highlights.length === 0) {
    return (
      offlineBanner(lang) +
      pickTriLang(
        buildTrilingualReportInsight({
          title,
          fileName,
          highlights: [
            "This PDF has no selectable text in the browser (often a scan). Save an API key for AI vision, or upload JPG/PNG photos of the pages.",
          ],
          abnormal: [],
        }),
        lang,
      )
    )
  }

  return (
    offlineBanner(lang) +
    pickTriLang(
      buildTrilingualReportInsight({
        title,
        fileName,
        highlights: highlights.length ? highlights : ["(No text found in file.)"],
        abnormal: [],
      }),
      lang,
    )
  )
}

/**
 * Uses OpenAI when a key is configured (env or session); otherwise builds a
 * rule-based offline summary from file name and any extractable text (not a diagnosis).
 */
export async function analyzeMedicalReport(
  file: File,
  lang: ReportSummaryLang,
): Promise<{ summaryText: string; mode: "openai" | "offline" }> {
  if (getConfiguredApiKey()) {
    const summaryText = await analyzeMedicalReportWithAi(file, lang)
    return { summaryText, mode: "openai" }
  }
  const summaryText = await buildOfflineReportFromFile(file, lang)
  return { summaryText, mode: "offline" }
}

export function reportAiErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "Something went wrong. Please try again."
  const m = err.message
  if (m === "NO_KEY") {
    return "No OpenAI API key is configured. Add VITE_OPENAI_API_KEY to your .env file, or paste a key under Reports (or Diet AI) — Save key for this session."
  }
  return m.length > 400 ? `${m.slice(0, 400)}…` : m
}
