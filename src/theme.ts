export type ThemeMode = "light" | "dark"

const STORAGE_KEY = "medisphere.theme.v1"

function readStored(): ThemeMode | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === "light" || v === "dark") return v
  } catch {
    /* ignore */
  }
  return null
}

/** First paint: prefer saved theme, else OS preference. */
export function initThemeBeforeRender(): ThemeMode {
  if (typeof document === "undefined") return "light"
  const stored = readStored()
  const mode: ThemeMode =
    stored ??
    (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  document.documentElement.dataset.theme = mode
  document.documentElement.style.colorScheme = mode
  return mode
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return
  document.documentElement.dataset.theme = mode
  document.documentElement.style.colorScheme = mode
  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    /* ignore */
  }
}
