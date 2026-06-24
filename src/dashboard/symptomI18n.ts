import type { Severity } from "./types"

/** UI / output language for symptom guidance */
export type SymptomLanguage = "en" | "kn" | "hi"

export type GuidancePack = {
  solutions: string[]
  homeRemedies: string[]
  followUpCare: string[]
}

/** One language block: summary + lists */
export type SymptomLangBlock = {
  message: string
  solutions: string[]
  homeRemedies: string[]
  followUpCare: string[]
}

/** English + Kannada + Hindi packs for one symptom topic */
export type TriPack = {
  en: GuidancePack
  kn: GuidancePack
  hi: GuidancePack
}

export type SymptomAnalysis = {
  severity: Severity
  possibleConditions: string[]
  specialty: string
  urgentCare: boolean
  matchedTopics: string[]
  byLang: Record<SymptomLanguage, SymptomLangBlock>
}

export function emptyGuidancePack(): GuidancePack {
  return { solutions: [], homeRemedies: [], followUpCare: [] }
}

export function emptyTriPack(): TriPack {
  return { en: emptyGuidancePack(), kn: emptyGuidancePack(), hi: emptyGuidancePack() }
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const x of items) {
    const t = x.trim()
    if (!t || seen.has(t)) continue
    seen.add(t)
    out.push(t)
  }
  return out
}

export function mergeGuidancePack(a: GuidancePack, b: GuidancePack): GuidancePack {
  return {
    solutions: dedupeStrings([...a.solutions, ...b.solutions]),
    homeRemedies: dedupeStrings([...a.homeRemedies, ...b.homeRemedies]),
    followUpCare: dedupeStrings([...a.followUpCare, ...b.followUpCare]),
  }
}

export function mergeTriPack(a: TriPack, b: TriPack): TriPack {
  return {
    en: mergeGuidancePack(a.en, b.en),
    kn: mergeGuidancePack(a.kn, b.kn),
    hi: mergeGuidancePack(a.hi, b.hi),
  }
}

/** If a topic has no KN/HI pack yet, show English in all tabs (still readable). */
export function triFromEnglishOnly(pack: GuidancePack): TriPack {
  return { en: pack, kn: pack, hi: pack }
}

export function langBlockFromPack(message: string, pack: GuidancePack): SymptomLangBlock {
  return {
    message,
    solutions: [...pack.solutions],
    homeRemedies: [...pack.homeRemedies],
    followUpCare: [...pack.followUpCare],
  }
}

export function mergeLangBlocks(a: SymptomLangBlock, b: SymptomLangBlock): SymptomLangBlock {
  return {
    message: [a.message, b.message].filter(Boolean).join(" "),
    solutions: dedupeStrings([...a.solutions, ...b.solutions]),
    homeRemedies: dedupeStrings([...a.homeRemedies, ...b.homeRemedies]),
    followUpCare: dedupeStrings([...a.followUpCare, ...b.followUpCare]),
  }
}
