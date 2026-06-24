const ADMIN_AUTH_KEY = "medisphere.admin.auth.v1"
const ADMIN_AUTH_KEY_LEGACY = "healthsphere.admin.auth.v1"

export function loadAdminAuthed(): boolean {
  try {
    let raw = localStorage.getItem(ADMIN_AUTH_KEY)
    if (!raw) raw = localStorage.getItem(ADMIN_AUTH_KEY_LEGACY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { ok?: boolean }
    const ok = Boolean(parsed.ok)
    if (ok && localStorage.getItem(ADMIN_AUTH_KEY_LEGACY)) {
      localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ ok: true }))
      localStorage.removeItem(ADMIN_AUTH_KEY_LEGACY)
    }
    return ok
  } catch {
    return false
  }
}

export function saveAdminAuthed(ok: boolean) {
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ ok }))
  localStorage.removeItem(ADMIN_AUTH_KEY_LEGACY)
}
