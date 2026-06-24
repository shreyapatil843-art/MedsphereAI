import { useState } from "react"
import type { ThemeMode } from "./theme"
import { applyTheme } from "./theme"

function initialMode(): ThemeMode {
  if (typeof document === "undefined") return "light"
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>(initialMode)

  function pick(next: ThemeMode) {
    applyTheme(next)
    setMode(next)
  }

  return (
    <div className="hsThemeDock" role="group" aria-label="Color theme">
      <button
        type="button"
        className={`hsThemeBtn ${mode === "light" ? "hsThemeBtnActive" : ""}`}
        onClick={() => pick("light")}
        aria-pressed={mode === "light"}
      >
        Light
      </button>
      <button
        type="button"
        className={`hsThemeBtn ${mode === "dark" ? "hsThemeBtnActive" : ""}`}
        onClick={() => pick("dark")}
        aria-pressed={mode === "dark"}
      >
        Dark
      </button>
    </div>
  )
}
