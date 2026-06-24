import { useEffect, useRef, useState } from "react"
import type { Profile, VitalsPoint } from "./types"
import {
  buildOfflineDietPlanReply,
  dietAssistantChat,
  getConfiguredApiKey,
  OPENAI_SESSION_KEY_INPUT,
  setSessionApiKey,
  type DietChatMessage,
  type DietMealPlanRow,
} from "./dietAiApi"

function loadSessionKeyInput(): string {
  try {
    return sessionStorage.getItem(OPENAI_SESSION_KEY_INPUT) ?? ""
  } catch {
    return ""
  }
}

function vitalsSummary(latest: VitalsPoint | undefined): string {
  if (!latest) return "No recent vitals logged."
  return `Steps ${latest.steps}, sleep ${latest.sleepHours}h, water ${latest.waterMl}ml, BP ${latest.systolic}/${latest.diastolic}, glucose ${latest.sugarMgDl} mg/dL (context only).`
}

export function DietAiAssistant({
  profile,
  goal,
  illnesses,
  breakfastMeal,
  lunchMeal,
  dinnerMeal,
  latest,
  mealPlans,
}: {
  profile: Profile
  goal: string
  illnesses: string
  breakfastMeal: string
  lunchMeal: string
  dinnerMeal: string
  latest: VitalsPoint | undefined
  mealPlans: DietMealPlanRow[]
}) {
  const [messages, setMessages] = useState<DietChatMessage[]>([
    {
      role: "assistant",
      content:
        "Plans follow your goal (and any preference chips on the Diet page). You can ask questions here — offline mode uses those same choices; add an OpenAI key for richer cloud replies.",
    },
  ])
  const [draft, setDraft] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [keyInput, setKeyInput] = useState(loadSessionKeyInput)
  const listRef = useRef<HTMLDivElement>(null)

  const hasEnvKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY?.trim())
  const hasCloudKey = Boolean(getConfiguredApiKey())

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages, loading])

  async function sendWithText(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    setError(null)
    setDraft("")
    setLoading(true)
    try {
      const baseContext = {
        profileName: profile.name,
        conditions: profile.conditions,
        goal: goal.trim() || "general wellness",
        illnesses: illnesses.trim(),
        breakfast: breakfastMeal,
        lunch: lunchMeal,
        dinner: dinnerMeal,
        vitalsLine: vitalsSummary(latest),
      }

      let reply: string
      if (getConfiguredApiKey()) {
        const historyForApi = messages.slice(1)
        reply = await dietAssistantChat([...historyForApi, { role: "user", content: trimmed }], baseContext)
      } else {
        await new Promise((r) => window.setTimeout(r, 220))
        reply = buildOfflineDietPlanReply(trimmed, { ...baseContext, mealPlans })
      }

      setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: reply }])
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong."
      setError(msg)
      setDraft(trimmed)
    } finally {
      setLoading(false)
    }
  }

  function saveSessionKey() {
    setSessionApiKey(keyInput)
    try {
      sessionStorage.setItem(OPENAI_SESSION_KEY_INPUT, keyInput)
    } catch {
      /* ignore */
    }
    setError(null)
  }

  const defaultPlanPrompt =
    "Summarize my current diet plan using my goal, profile conditions, preference chips, and the generated breakfast / lunch / dinner on this page."

  return (
    <div className="hsDietAiCard">
      <div className="hsRowTop" style={{ marginBottom: 10 }}>
        <strong>Diet assistant</strong>
        <small className="hsTag">{hasCloudKey ? "Cloud AI" : "Offline plan"}</small>
      </div>

      <p className="hsFooterHint" style={{ marginBottom: 10 }}>
        Your choices on this page always drive the plan. OpenAI is optional: add <code className="hsInlineCode">VITE_OPENAI_API_KEY</code> in{" "}
        <code className="hsInlineCode">.env</code> and restart the dev server for smarter chat — or use the session key below (saved session key is used before .env).
      </p>

      <details style={{ marginBottom: 12 }} className="hsFooterHint">
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Optional OpenAI setup</summary>
        <p style={{ margin: "8px 0 0" }}>
          Env: <code className="hsInlineCode">VITE_OPENAI_API_KEY</code>, and optionally{" "}
          <code className="hsInlineCode">VITE_OPENAI_MODEL</code>, <code className="hsInlineCode">VITE_OPENAI_BASE_URL</code>.
        </p>
        {!hasEnvKey ? (
          <div className="hsField" style={{ marginTop: 10 }}>
            <label>Session API key (this tab only)</label>
            <input
              type="password"
              autoComplete="off"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="sk-…"
            />
            <button className="hsButton" type="button" style={{ marginTop: 8 }} onClick={saveSessionKey}>
              Save key for this session
            </button>
          </div>
        ) : (
          <p style={{ marginTop: 8 }}>Environment API key is loaded.</p>
        )}
      </details>

      <div
        ref={listRef}
        className="hsDietAiMessages"
        style={{
          maxHeight: 320,
          overflowY: "auto",
          display: "grid",
          gap: 10,
          marginBottom: 12,
          padding: 10,
          borderRadius: 12,
          border: "1px solid var(--border)",
          background: "var(--glass-35)",
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "end" : "start",
              maxWidth: "92%",
              padding: "10px 12px",
              borderRadius: 12,
              background: m.role === "user" ? "var(--brand-bg)" : "var(--panel-solid)",
              border: "1px solid var(--border)",
              fontSize: 13,
              lineHeight: 1.45,
              whiteSpace: "pre-wrap",
            }}
          >
            <strong style={{ fontSize: 11, color: "var(--muted)", display: "block", marginBottom: 4 }}>
              {m.role === "user" ? "You" : "Assistant"}
            </strong>
            {m.content}
          </div>
        ))}
        {loading ? (
          <div className="hsFooterHint" style={{ margin: 4 }}>
            {hasCloudKey ? "Thinking…" : "Building your plan…"}
          </div>
        ) : null}
      </div>

      {error ? <div className="hsWarnText" style={{ marginBottom: 10 }}>{error}</div> : null}

      <div className="hsInputRow" style={{ flexWrap: "wrap", alignItems: "flex-end", gap: 10 }}>
        <div className="hsField" style={{ flex: "1 1 220px" }}>
          <label>Message</label>
          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g., One-day low-sodium plan using South Indian foods."
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                void sendWithText(draft)
              }
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            className="hsButton hsButtonPrimary"
            type="button"
            disabled={loading || !draft.trim()}
            onClick={() => void sendWithText(draft)}
          >
            Send
          </button>
          <button
            className="hsButton"
            type="button"
            disabled={loading}
            onClick={() => void sendWithText(defaultPlanPrompt)}
          >
            Build plan from my settings
          </button>
        </div>
      </div>
    </div>
  )
}
