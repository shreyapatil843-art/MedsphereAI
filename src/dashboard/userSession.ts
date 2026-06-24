const USER_SESSION_KEY = "medisphere.user.session.v1"
const USER_SESSION_KEY_LEGACY = "healthsphere.user.session.v1"

export type UserSession = {
  email: string
}

export function loadUserSession(): UserSession | null {
  try {
    let usedLegacy = false
    let raw = localStorage.getItem(USER_SESSION_KEY)
    if (!raw) {
      raw = localStorage.getItem(USER_SESSION_KEY_LEGACY)
      usedLegacy = Boolean(raw)
    }
    if (!raw) return null
    const parsed = JSON.parse(raw) as { email?: string }
    if (!parsed.email || typeof parsed.email !== "string") return null
    const email = parsed.email.trim()
    if (usedLegacy) {
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify({ email }))
      localStorage.removeItem(USER_SESSION_KEY_LEGACY)
    }
    return { email }
  } catch {
    return null
  }
}

export function saveUserSession(email: string) {
  localStorage.setItem(USER_SESSION_KEY, JSON.stringify({ email: email.trim() }))
  localStorage.removeItem(USER_SESSION_KEY_LEGACY)
}

export function clearUserSession() {
  localStorage.removeItem(USER_SESSION_KEY)
  localStorage.removeItem(USER_SESSION_KEY_LEGACY)
}
