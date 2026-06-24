import { getConfiguredApiKey } from "./dietAiApi"
import type { MedicineItem } from "./types"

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

function isImageFile(file: File): boolean {
  const mime = (file.type || "").toLowerCase()
  return mime.startsWith("image/") && mime !== "image/svg+xml"
}

export type MedicineFromAi = Omit<MedicineItem, "id">

function normalizeMedicine(raw: Record<string, unknown>): MedicineFromAi {
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Medicine (unreadable strip)"
  const purpose =
    typeof raw.purpose === "string" && raw.purpose.trim()
      ? raw.purpose.trim()
      : typeof raw.uses === "string" && raw.uses.trim()
        ? raw.uses.trim()
        : "Purpose could not be read from the image. Confirm with your pharmacist or doctor."
  const dosage =
    typeof raw.dosage === "string" && raw.dosage.trim()
      ? raw.dosage.trim()
      : "Follow the label or your doctor's instructions."
  const precautions = Array.isArray(raw.precautions)
    ? raw.precautions.map((x) => String(x).trim()).filter(Boolean).slice(0, 6)
    : []
  const sideEffects = Array.isArray(raw.sideEffects)
    ? raw.sideEffects.map((x) => String(x).trim()).filter(Boolean).slice(0, 6)
    : []
  const expiryRaw = typeof raw.expiry === "string" ? raw.expiry.trim() : ""
  let expiry: string | undefined
  if (expiryRaw) {
    const d = new Date(expiryRaw)
    if (!Number.isNaN(d.getTime())) expiry = d.toISOString()
  }
  return {
    name,
    purpose,
    dosage,
    precautions: precautions.length ? precautions : ["Confirm dose and duration with a licensed clinician."],
    sideEffects: sideEffects.length ? sideEffects : ["See package insert or ask your pharmacist for this product."],
    nextReminderAt: undefined,
    expiry,
  }
}

function offlineFromFileName(file: File): MedicineFromAi {
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Uploaded strip"
  return {
    name: base,
    purpose:
      "Offline mode: no API key is set. Add your OpenAI key under Reports (session key) or VITE_OPENAI_API_KEY in .env, then scan again. " +
      "A clear photo of the full strip (brand name, strength, and indications text) gives the best AI read.",
    dosage: "Use only as directed on the actual packaging or by your doctor.",
    precautions: [
      "Do not self-diagnose or change treatment without your clinician.",
      "Check batch number and expiry on the physical pack.",
    ],
    sideEffects: ["See package insert or ask your pharmacist for this product."],
    nextReminderAt: undefined,
    expiry: undefined,
  }
}

function tryParseJsonObject(text: string): Record<string, unknown> | null {
  const t = text.trim()
  const start = t.indexOf("{")
  const end = t.lastIndexOf("}")
  if (start === -1 || end <= start) return null
  try {
    return JSON.parse(t.slice(start, end + 1)) as Record<string, unknown>
  } catch {
    return null
  }
}

/**
 * Vision + JSON: reads tablet strip / blister / box photo and returns structured fields.
 * Educational only — not a prescription.
 */
export async function analyzeMedicineStripWithAi(file: File): Promise<MedicineFromAi> {
  const apiKey = getConfiguredApiKey()
  if (!apiKey) {
    throw new Error("NO_KEY")
  }
  if (!isImageFile(file)) {
    throw new Error("Please upload a photo (JPG, PNG, or WebP) of the medicine strip or box.")
  }
  const maxBytes = 16 * 1024 * 1024
  if (file.size > maxBytes) {
    throw new Error("Image is too large. Try a photo under about 16 MB.")
  }

  const base = (import.meta.env.VITE_OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "")
  const model = import.meta.env.VITE_OPENAI_MODEL?.trim() || "gpt-4o-mini"
  const mime = file.type || "image/jpeg"
  const b64 = await fileToBase64(file)
  const dataUrl = `data:${mime};base64,${b64}`

  const system = [
    "You read medicine packaging photos (strips, blisters, cartons) for a patient-facing app.",
    "You are NOT a doctor. Extract only what is reasonable from the image plus widely known generic facts when the product is identifiable.",
    "Return a single JSON object with keys: name (string, product + strength if visible), purpose (string: what it is typically used for in plain language), dosage (string: typical directions ONLY if visible on pack; otherwise say to follow pack/doctor), precautions (array of short strings, max 6), sideEffects (array of short strings, max 6), expiry (optional ISO date string if an expiry date is clearly visible, else omit).",
    "If text is unreadable, set name to best guess or Unknown and explain in purpose.",
    "No markdown, no code fences — JSON only.",
  ].join(" ")

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 900,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content: [
            { type: "text", text: `File name: "${file.name}". Read this medicine packaging image and fill the JSON schema.` },
            { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
          ],
        },
      ],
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
  const parsed = tryParseJsonObject(text)
  if (!parsed) throw new Error("Could not parse AI response as JSON.")
  return normalizeMedicine(parsed)
}

export async function analyzeMedicineStrip(
  file: File,
): Promise<{ medicine: MedicineFromAi; mode: "openai" | "offline" }> {
  if (!isImageFile(file)) {
    throw new Error("Please upload a photo (JPG, PNG, or WebP) of the tablet strip or box.")
  }
  if (getConfiguredApiKey()) {
    try {
      const medicine = await analyzeMedicineStripWithAi(file)
      return { medicine, mode: "openai" }
    } catch {
      return { medicine: offlineFromFileName(file), mode: "offline" }
    }
  }
  return { medicine: offlineFromFileName(file), mode: "offline" }
}

export function medicineAiErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "Something went wrong. Please try again."
  const m = err.message
  if (m === "NO_KEY") {
    return "No API key: add VITE_OPENAI_API_KEY or save a session key under Reports, then try again."
  }
  return m.length > 400 ? `${m.slice(0, 400)}…` : m
}
