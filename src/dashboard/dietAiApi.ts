/** Stored OpenAI API secret for this tab (set via setSessionApiKey). */
export const OPENAI_SESSION_VALUE_KEY = "medisphere.openai.session.v1"

/** Same sessionStorage key as Diet AI — draft text in the "session API key" input field. */
export const OPENAI_SESSION_KEY_INPUT = "medisphere.openai.session.input.v1"

export type DietChatMessage = { role: "user" | "assistant"; content: string }

export type DietAssistantContext = {
  profileName: string
  conditions: string[]
  goal: string
  illnesses: string
  breakfast: string
  lunch: string
  dinner: string
  vitalsLine: string
}

function envApiKey(): string {
  return import.meta.env.VITE_OPENAI_API_KEY?.trim() ?? ""
}

export function getConfiguredApiKey(): string {
  try {
    const session = sessionStorage.getItem(OPENAI_SESSION_VALUE_KEY)?.trim() ?? ""
    if (session) return session
  } catch {
    /* ignore */
  }
  return envApiKey()
}

export function setSessionApiKey(key: string) {
  try {
    const t = key.trim()
    if (t) sessionStorage.setItem(OPENAI_SESSION_VALUE_KEY, t)
    else sessionStorage.removeItem(OPENAI_SESSION_VALUE_KEY)
  } catch {
    /* ignore */
  }
}

export async function dietAssistantChat(
  messages: DietChatMessage[],
  context: DietAssistantContext,
): Promise<string> {
  const apiKey = getConfiguredApiKey()
  if (!apiKey) {
    throw new Error("NO_KEY")
  }

  const base = (import.meta.env.VITE_OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "")
  const model = import.meta.env.VITE_OPENAI_MODEL?.trim() || "gpt-4o-mini"

  const system = [
    "You are a practical nutrition coach for Medisphere AI. Prefer Indian home-cooked options (roti, dal, idli, millets, etc.) when relevant.",
    "You are not a doctor. Give general wellness and diet ideas only; remind the user to consult a licensed clinician for diagnosis, medication, and strict therapeutic diets.",
    `Patient name: ${context.profileName}.`,
    `Known conditions (from profile): ${context.conditions.length ? context.conditions.join(", ") : "none listed"}.`,
    `Stated goal: ${context.goal}.`,
    `Illness / focus tags: ${context.illnesses || "general"}.`,
    `Current meal ideas in the app — Breakfast: ${context.breakfast}; Lunch: ${context.lunch}; Dinner: ${context.dinner}.`,
    `Activity / vitals hint: ${context.vitalsLine}.`,
    "Keep answers clear and actionable. Use short paragraphs or bullet lists unless the user asks for detail.",
  ].join(" ")

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))],
      temperature: 0.65,
      max_tokens: 1000,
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

export type DietMealPlanRow = {
  title: string
  breakfast: string
  lunch: string
  dinner: string
  snacks: string
  avoid: string
}

export type DietOfflineContext = DietAssistantContext & { mealPlans: DietMealPlanRow[] }

/** Rule-based diet plan when no OpenAI key — uses the same choices as “Create diet plan”. */
export function buildOfflineDietPlanReply(userMessage: string, ctx: DietOfflineContext): string {
  const lines: string[] = []
  lines.push("Here is a diet plan built from your choices on this page (offline — no API key needed).")
  lines.push("")
  lines.push(`• Profile: ${ctx.profileName}`)
  lines.push(`• Conditions: ${ctx.conditions.length ? ctx.conditions.join(", ") : "none listed"}`)
  lines.push(`• Goal: ${ctx.goal}`)
  lines.push(`• Illness / focus tags: ${ctx.illnesses || "general"}`)
  lines.push("")
  lines.push("Suggested meals for today (aligned with your inputs):")
  lines.push(`  Breakfast — ${ctx.breakfast}`)
  lines.push(`  Lunch — ${ctx.lunch}`)
  lines.push(`  Dinner — ${ctx.dinner}`)
  lines.push("")

  if (ctx.mealPlans.length) {
    lines.push("Topic-based reference plans:")
    ctx.mealPlans.forEach((p, i) => {
      lines.push("")
      lines.push(`${i + 1}. ${p.title}`)
      lines.push(`   Breakfast: ${p.breakfast}`)
      lines.push(`   Lunch: ${p.lunch}`)
      lines.push(`   Dinner: ${p.dinner}`)
      lines.push(`   Snacks: ${p.snacks}`)
      lines.push(`   Limit / avoid: ${p.avoid}`)
    })
    lines.push("")
  }

  lines.push(`Activity / vitals: ${ctx.vitalsLine}`)
  lines.push("")
  const short = userMessage.length > 280 ? `${userMessage.slice(0, 280)}…` : userMessage
  lines.push(
    `Your note: “${short}” — use the meals and “Avoid” lines above as your main guide; adjust salt, portions, and spices with your clinician if you need a strict medical diet.`,
  )
  lines.push("")
  lines.push("General wellness information only — not a diagnosis or prescription.")
  return lines.join("\n")
}
