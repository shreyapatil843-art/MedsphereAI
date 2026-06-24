import type { DashboardState, EmergencyContactPair, ReportItem, WalletTransactionItem } from "./types"
import { buildTrilingualReportInsight } from "./reportInsight"
import { seedState } from "./sampleData"
import { INITIAL_WALLET_BALANCE_RUPEES } from "./walletConstants"

const KEY = "medisphere.dashboard.v1"
const LEGACY_KEY = "healthsphere.dashboard.v1"

function normalizeEmergencyPair(row: unknown, fallback: EmergencyContactPair): EmergencyContactPair {
  if (!Array.isArray(row) || row.length !== 2) return fallback
  const a = row[0] as { name?: unknown; email?: unknown }
  const b = row[1] as { name?: unknown; email?: unknown }
  return [
    { name: typeof a?.name === "string" ? a.name : "", email: typeof a?.email === "string" ? a.email : "" },
    { name: typeof b?.name === "string" ? b.name : "", email: typeof b?.email === "string" ? b.email : "" },
  ]
}

function migrateState(parsed: DashboardState): DashboardState {
  const ids = parsed.profiles.map((p) => p.id)
  const seed = seedState()
  const seedEmergency = seed.emergencyContacts

  function ensureEmergencyContacts(
    rec: Record<string, EmergencyContactPair> | undefined,
  ): Record<string, EmergencyContactPair> {
    const next: Record<string, EmergencyContactPair> = { ...(rec ?? {}) }
    for (const id of ids) {
      next[id] = normalizeEmergencyPair(next[id], seedEmergency[id] ?? seedEmergency.p_self)
    }
    for (const k of Object.keys(next)) {
      if (!ids.includes(k)) delete next[k]
    }
    return next
  }

  function ensure<T>(rec: Record<string, T[]> | undefined, fallback: Record<string, T[]>): Record<string, T[]> {
    const next: Record<string, T[]> = { ...(rec ?? {}) }
    for (const id of ids) {
      if (!Array.isArray(next[id])) next[id] = [...(fallback[id] ?? [])]
    }
    return next
  }

  function normalizeReports(rec: Record<string, ReportItem[]>): Record<string, ReportItem[]> {
    const next: Record<string, ReportItem[]> = { ...rec }
    for (const pid of Object.keys(next)) {
      next[pid] = (next[pid] ?? []).map((r) => {
        const highlights = Array.isArray(r.highlights) ? r.highlights : []
        const abnormal = Array.isArray(r.abnormal) ? r.abnormal : []
        const summaryText = typeof r.summaryText === "string" ? r.summaryText.trim() : ""
        if (summaryText.length > 0) {
          return {
            ...r,
            highlights,
            abnormal,
            summaryLang: r.summaryLang ?? "en",
            summaryText,
          }
        }
        const insight =
          r.insight ??
          buildTrilingualReportInsight({
            title: r.title,
            fileName: r.fileName,
            highlights,
            abnormal,
          })
        return {
          ...r,
          highlights,
          abnormal,
          summaryLang: "en" as const,
          summaryText: insight.en,
          insight,
        }
      })
    }
    return next
  }

  function ensureWalletBalance(
    bal: Record<string, number> | undefined,
    fallback: Record<string, number>,
  ): Record<string, number> {
    const next: Record<string, number> = { ...(bal ?? {}) }
    for (const id of ids) {
      const v = next[id]
      if (typeof v !== "number" || Number.isNaN(v)) {
        next[id] = fallback[id] ?? INITIAL_WALLET_BALANCE_RUPEES
      }
    }
    for (const k of Object.keys(next)) {
      if (!ids.includes(k)) delete next[k]
    }
    return next
  }

  function ensureWalletTransactions(
    rec: Record<string, WalletTransactionItem[]> | undefined,
    fallback: Record<string, WalletTransactionItem[]>,
  ): Record<string, WalletTransactionItem[]> {
    const next: Record<string, WalletTransactionItem[]> = { ...(rec ?? {}) }
    for (const id of ids) {
      if (!Array.isArray(next[id])) next[id] = [...(fallback[id] ?? [])]
    }
    for (const k of Object.keys(next)) {
      if (!ids.includes(k)) delete next[k]
    }
    return next
  }

  return {
    ...parsed,
    vitals: ensure(parsed.vitals, seed.vitals),
    reports: normalizeReports(ensure(parsed.reports, seed.reports)),
    medicines: ensure(parsed.medicines, seed.medicines),
    timeline: ensure(parsed.timeline, seed.timeline),
    appointments: ensure(parsed.appointments, seed.appointments),
    appointmentRequests: ensure(parsed.appointmentRequests, seed.appointmentRequests),
    expenses: ensure(parsed.expenses, seed.expenses),
    loginHistory: ensure(parsed.loginHistory, seed.loginHistory),
    emergencyContacts: ensureEmergencyContacts(parsed.emergencyContacts),
    walletBalanceByProfile: ensureWalletBalance(parsed.walletBalanceByProfile, seed.walletBalanceByProfile),
    walletTransactions: ensureWalletTransactions(parsed.walletTransactions, seed.walletTransactions),
  }
}

export function loadState(): DashboardState {
  try {
    let raw = localStorage.getItem(KEY)
    const fromLegacy = !raw
    if (!raw) raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) return seedState()
    const parsed = JSON.parse(raw) as Partial<DashboardState> & Pick<DashboardState, "profiles" | "activeProfileId">
    if (!parsed?.profiles?.length) return seedState()
    const merged: DashboardState = {
      activeProfileId: parsed.activeProfileId ?? "p_self",
      profiles: parsed.profiles,
      vitals: parsed.vitals ?? {},
      reports: parsed.reports ?? {},
      medicines: parsed.medicines ?? {},
      timeline: parsed.timeline ?? {},
      appointments: parsed.appointments ?? {},
      appointmentRequests: parsed.appointmentRequests ?? {},
      expenses: parsed.expenses ?? {},
      loginHistory: parsed.loginHistory ?? {},
      emergencyContacts: (parsed as Partial<DashboardState>).emergencyContacts ?? {},
      walletBalanceByProfile: (parsed as Partial<DashboardState>).walletBalanceByProfile ?? {},
      walletTransactions: (parsed as Partial<DashboardState>).walletTransactions ?? {},
    }
    const migrated = migrateState(merged)
    if (fromLegacy) {
      localStorage.setItem(KEY, JSON.stringify(migrated))
      localStorage.removeItem(LEGACY_KEY)
    }
    return migrated
  } catch {
    return seedState()
  }
}

export function saveState(state: DashboardState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function resetState() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(LEGACY_KEY)
}
