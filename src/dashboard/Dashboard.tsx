import { useEffect, useMemo, useState } from 'react'
import './Dashboard.css'
import type {
  AppointmentItem,
  AppointmentPaymentMethod,
  AppointmentRequestItem,
  DashboardState,
  EmergencyContactPair,
  ExpenseItem,
  LoginHistoryItem,
  MedicineItem,
  Profile,
  ReportItem,
  ReportSummaryLang,
  Severity,
  TimelineEvent,
  VitalsPoint,
  WalletTransactionItem,
} from './types'
import { APPOINTMENT_BOOKING_FEE_RUPEES, DEMO_BOOKING_UPI_VPA } from './walletConstants'
import { analyzeMedicalReport, reportAiErrorMessage } from './reportAiApi'
import {
  getConfiguredApiKey,
  OPENAI_SESSION_KEY_INPUT,
  OPENAI_SESSION_VALUE_KEY,
  setSessionApiKey,
} from './dietAiApi'
import { loadState, resetState, saveState } from './storage'
import { analyzeMedicineStrip, medicineAiErrorMessage } from './medicineAiApi'
import {
  canSendEmergencyEmail,
  canSendEmergencyHubAlert,
  sendEmergencyAlertEmail,
  sendEmergencyHubAlert,
} from './emailApi'
import { analyzeSymptoms, type SymptomAnalysis } from './symptomAnalysis'
import { IconHeadlineSpark, IconHealthLogo, IconUser, IconWallet } from './icons'
import {
  AppointmentsView,
  InsuranceView,
  loadOnboardingDone,
  NearbyCareView,
  OnboardingWizard,
  PredictionsView,
  SymptomCheckerView,
  VoiceAssistantFab,
} from './ecosystemViews'
import { DietAiAssistant } from './DietAiAssistant'
import { adaptMealPlansForPreferences, extractDietPreferences } from './dietPreferences'
import {
  applyMealStyle,
  expandPlanWithDetailLines,
  mealStyleLabel,
  mergePlansForSingleDay,
  type MealStyle,
} from './dietPlanDetail'

type View =
  | 'overview'
  | 'symptom'
  | 'nearby'
  | 'timeline'
  | 'reports'
  | 'medicines'
  | 'fitness'
  | 'family'
  | 'emergency'
  | 'appointments'
  | 'predictions'
  | 'insurance'

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString(undefined, {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function todayIso() {
  const d = new Date()
  return d.toISOString()
}

function getDeviceInfo() {
  if (typeof navigator === 'undefined') return 'web'
  return navigator.userAgent || 'web'
}

function isValidEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())
}

function severityDotClass(sev: Severity | undefined) {
  if (sev === 'critical') return 'hsDotCrit'
  if (sev === 'medium') return 'hsDotMed'
  return 'hsDotLow'
}

const EMPTY_EMERGENCY_PAIR: EmergencyContactPair = [
  { name: '', email: '' },
  { name: '', email: '' },
]

function addTimelineEvent(state: DashboardState, profileId: string, event: Omit<TimelineEvent, 'id'>) {
  const next: TimelineEvent = { id: `t_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`, ...event }
  state.timeline[profileId] = [next, ...(state.timeline[profileId] ?? [])].slice(0, 200)
}

export function Dashboard({ userEmail, onSignOut }: { userEmail: string; onSignOut: () => void }) {
  const [state, setState] = useState<DashboardState>(() => loadState())
  const [view, setView] = useState<View>('overview')
  const [showOnboard, setShowOnboard] = useState(() => !loadOnboardingDone())

  const activeProfile = useMemo<Profile>(() => {
    return state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0]
  }, [state.activeProfileId, state.profiles])

  const reports = state.reports[activeProfile.id] ?? []
  const medicines = state.medicines[activeProfile.id] ?? []
  const timeline = state.timeline[activeProfile.id] ?? []
  const appointments = state.appointments[activeProfile.id] ?? []
  const appointmentRequests = state.appointmentRequests[activeProfile.id] ?? []
  const expenses = state.expenses[activeProfile.id] ?? []
  const walletBalanceRupees = state.walletBalanceByProfile[activeProfile.id] ?? 0

  const healthScore = 78

  useEffect(() => {
    saveState(state)
  }, [state])

  function pushLoginEvent(next: DashboardState, profileId: string, method: LoginHistoryItem['method']) {
    const item: LoginHistoryItem = {
      id: `l_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
      at: todayIso(),
      profileId,
      method,
      device: getDeviceInfo(),
    }
    next.loginHistory[profileId] = [item, ...(next.loginHistory[profileId] ?? [])].slice(0, 120)
  }

  useEffect(() => {
    setState((prev) => {
      const next = structuredClone(prev) as DashboardState
      pushLoginEvent(next, next.activeProfileId, 'app_open')
      return next
    })
  }, [])

  function setActiveProfile(profileId: string) {
    setState((prev) => {
      const next = structuredClone(prev) as DashboardState
      next.activeProfileId = profileId
      pushLoginEvent(next, profileId, 'profile_switch')
      return next
    })
  }

  function resetDemo() {
    resetState()
    setState(loadState())
    setView('overview')
  }

  function addReport(r: {
    title: string
    fileName: string
    summaryLang: ReportSummaryLang
    summaryText: string
  }) {
    setState((s) => {
      const next = structuredClone(s) as DashboardState
      const p = activeProfile.id
      const item: ReportItem = {
        id: `r_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        at: todayIso(),
        title: r.title,
        fileName: r.fileName || 'report',
        summaryLang: r.summaryLang,
        summaryText: r.summaryText,
        highlights: [],
        abnormal: [],
      }
      next.reports[p] = [item, ...(next.reports[p] ?? [])].slice(0, 50)
      addTimelineEvent(next, p, {
        at: item.at,
        type: 'report_upload',
        title: 'Report analyzed',
        summary:
          r.summaryText.length > 140 ? `${r.summaryText.slice(0, 140).trim()}…` : r.summaryText.trim() || r.title,
        severity: 'low',
      })
      return next
    })
  }

  function addMedicine(m: Omit<MedicineItem, 'id'>) {
    setState((s) => {
      const next = structuredClone(s) as DashboardState
      const p = activeProfile.id
      const item: MedicineItem = {
        id: `m_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        ...m,
      }
      next.medicines[p] = [item, ...(next.medicines[p] ?? [])].slice(0, 60)
      addTimelineEvent(next, p, {
        at: todayIso(),
        type: 'medicine_scan',
        title: 'Medicine from scan',
        summary: `${item.name} — ${item.purpose.length > 120 ? `${item.purpose.slice(0, 120)}…` : item.purpose}`,
        severity: 'low',
      })
      return next
    })
  }

  type AppointmentRequestDraft = Omit<
    AppointmentRequestItem,
    'id' | 'createdAt' | 'status' | 'bookingFeeRupees' | 'paymentMethod'
  >

  type AppointmentRequestUpdatePatch = Partial<
    Pick<
      AppointmentRequestItem,
      'preferredAt' | 'doctorName' | 'specialty' | 'hospital' | 'mode' | 'notes' | 'userName' | 'userEmail' | 'userPhone'
    >
  >

  type AppointmentVisitPatch = Partial<
    Pick<AppointmentItem, 'at' | 'doctorName' | 'specialty' | 'hospital' | 'mode' | 'token' | 'queueMins'>
  >

  function submitAppointmentRequest(
    req: AppointmentRequestDraft,
    paymentMethod: AppointmentPaymentMethod,
  ): {
    ok: boolean
    error?: string
    newBalance?: number
    paidAmount?: number
    paymentMethod?: AppointmentPaymentMethod
  } {
    const fee = APPOINTMENT_BOOKING_FEE_RUPEES
    let outcome: {
      ok: boolean
      error?: string
      newBalance?: number
      paidAmount?: number
      paymentMethod?: AppointmentPaymentMethod
    } = { ok: false, error: 'Could not save booking.' }

    setState((prev) => {
      const pid = req.profileId
      const bal = prev.walletBalanceByProfile[pid] ?? 0
      if (bal < fee) {
        outcome = {
          ok: false,
          error: `Insufficient wallet balance. Booking needs Rs.${fee}; your wallet has Rs.${bal}.`,
        }
        return prev
      }

      const next = structuredClone(prev) as DashboardState
      const newBal = bal - fee
      const item: AppointmentRequestItem = {
        id: `ar_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        createdAt: todayIso(),
        status: 'pending',
        ...req,
        bookingFeeRupees: fee,
        paymentMethod,
      }

      next.appointmentRequests[pid] = [item, ...(next.appointmentRequests[pid] ?? [])].slice(0, 120)
      next.walletBalanceByProfile[pid] = newBal

      const txn: WalletTransactionItem = {
        id: `wt_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        at: item.createdAt,
        profileId: pid,
        deltaRupees: -fee,
        balanceAfter: newBal,
        kind: 'appointment_booking',
        description: `Appointment booking fee — ${item.doctorName} (${paymentMethod === 'upi' ? 'UPI (wallet debit demo)' : 'wallet'})`,
        appointmentRequestId: item.id,
        paymentMethod,
      }
      next.walletTransactions[pid] = [txn, ...(next.walletTransactions[pid] ?? [])].slice(0, 200)

      addTimelineEvent(next, pid, {
        at: item.createdAt,
        type: 'appointment',
        title: `Appointment request: ${item.doctorName}`,
        summary: `Paid Rs.${fee} from wallet (${paymentMethod}) · ${item.specialty} | ${item.hospital} · pending admin confirmation`,
        severity: 'low',
      })
      outcome = { ok: true, newBalance: newBal, paidAmount: fee, paymentMethod }
      return next
    })

    return outcome
  }

  function cancelAppointmentRequest(requestId: string): { ok: boolean; error?: string } {
    let outcome: { ok: boolean; error?: string } = { ok: false, error: 'Could not cancel request.' }
    setState((prev) => {
      const pid = activeProfile.id
      const list = [...(prev.appointmentRequests[pid] ?? [])]
      const idx = list.findIndex((r) => r.id === requestId)
      if (idx === -1) {
        outcome = { ok: false, error: 'Request not found.' }
        return prev
      }
      const r = list[idx]
      if (r.status !== 'pending') {
        outcome = { ok: false, error: 'Only pending requests can be cancelled.' }
        return prev
      }
      const next = structuredClone(prev) as DashboardState
      const refund = r.bookingFeeRupees ?? 0
      const bal = next.walletBalanceByProfile[pid] ?? 0
      const newBal = bal + refund
      list[idx] = { ...r, status: 'cancelled', cancelledAt: todayIso() }
      next.appointmentRequests[pid] = list
      if (refund > 0) {
        next.walletBalanceByProfile[pid] = newBal
        const txn: WalletTransactionItem = {
          id: `wt_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
          at: todayIso(),
          profileId: pid,
          deltaRupees: refund,
          balanceAfter: newBal,
          kind: 'appointment_refund',
          description: `Refund — cancelled booking request for ${r.doctorName}`,
          appointmentRequestId: r.id,
          paymentMethod: r.paymentMethod ?? 'wallet',
        }
        next.walletTransactions[pid] = [txn, ...(next.walletTransactions[pid] ?? [])].slice(0, 200)
      }
      addTimelineEvent(next, pid, {
        at: todayIso(),
        type: 'appointment',
        title: `Booking request cancelled: ${r.doctorName}`,
        summary: refund > 0 ? `Rs.${refund} refunded to wallet` : 'No fee to refund',
        severity: 'low',
      })
      outcome = { ok: true }
      return next
    })
    return outcome
  }

  function updateAppointmentRequest(requestId: string, patch: AppointmentRequestUpdatePatch): { ok: boolean; error?: string } {
    let outcome: { ok: boolean; error?: string } = { ok: false, error: 'Could not update request.' }
    setState((prev) => {
      const pid = activeProfile.id
      const list = [...(prev.appointmentRequests[pid] ?? [])]
      const idx = list.findIndex((r) => r.id === requestId)
      if (idx === -1) {
        outcome = { ok: false, error: 'Request not found.' }
        return prev
      }
      const r = list[idx]
      if (r.status !== 'pending') {
        outcome = { ok: false, error: 'Only pending requests can be updated.' }
        return prev
      }
      const next = structuredClone(prev) as DashboardState
      const merged: AppointmentRequestItem = { ...r, ...patch, updatedAt: todayIso() }
      list[idx] = merged
      next.appointmentRequests[pid] = list
      addTimelineEvent(next, pid, {
        at: todayIso(),
        type: 'appointment',
        title: `Booking request updated: ${merged.doctorName}`,
        summary: `${merged.specialty} | ${merged.hospital} | ${new Date(merged.preferredAt).toLocaleString()}`,
        severity: 'low',
      })
      outcome = { ok: true }
      return next
    })
    return outcome
  }

  function cancelAppointmentVisit(appointmentId: string) {
    setState((prev) => {
      const pid = activeProfile.id
      const next = structuredClone(prev) as DashboardState
      const list = [...(next.appointments[pid] ?? [])]
      const idx = list.findIndex((a) => a.id === appointmentId)
      if (idx === -1) return prev
      const a = list[idx]
      if (a.status === 'cancelled') return prev
      list[idx] = { ...a, status: 'cancelled', cancelledAt: todayIso() }
      next.appointments[pid] = list
      addTimelineEvent(next, pid, {
        at: todayIso(),
        type: 'appointment',
        title: `Appointment cancelled: ${a.doctorName}`,
        summary: `${a.specialty} | ${a.hospital}`,
        severity: 'low',
      })
      return next
    })
  }

  function updateAppointmentVisit(appointmentId: string, patch: AppointmentVisitPatch) {
    setState((prev) => {
      const pid = activeProfile.id
      const next = structuredClone(prev) as DashboardState
      const list = [...(next.appointments[pid] ?? [])]
      const idx = list.findIndex((a) => a.id === appointmentId)
      if (idx === -1) return prev
      const a = list[idx]
      if (a.status === 'cancelled') return prev
      const merged = { ...a, ...patch, updatedAt: todayIso() }
      list[idx] = merged
      next.appointments[pid] = list
      addTimelineEvent(next, pid, {
        at: todayIso(),
        type: 'appointment',
        title: `Appointment updated: ${merged.doctorName}`,
        summary: `${merged.specialty} | ${merged.hospital} | ${new Date(merged.at).toLocaleString()}`,
        severity: 'low',
      })
      return next
    })
  }

  function addExpense(ex: Omit<ExpenseItem, 'id'>) {
    setState((prev) => {
      const next = structuredClone(prev) as DashboardState
      const p = activeProfile.id
      const item: ExpenseItem = {
        id: `x_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        ...ex,
      }
      next.expenses[p] = [item, ...(next.expenses[p] ?? [])].slice(0, 120)
      addTimelineEvent(next, p, {
        at: item.at,
        type: 'expense_logged',
        title: 'Expense logged',
        summary: `${item.category} Rs.${item.amount} | ${item.note}`,
        severity: 'low',
      })
      return next
    })
  }

  function recordSymptomAnalysis(symptoms: string, result: SymptomAnalysis) {
    const detail = `${result.severity.toUpperCase()} | ${result.possibleConditions.join(', ') || 'n/a'} | ${result.specialty} — ${result.byLang.en.message}`
    setState((prev) => {
      const next = structuredClone(prev) as DashboardState
      addTimelineEvent(next, activeProfile.id, {
        at: todayIso(),
        type: 'symptom_check',
        title: 'AI Symptom check',
        summary: `${symptoms.trim()} — ${detail}`,
        severity: result.severity,
      })
      return next
    })
    if (result.severity === 'critical' || result.urgentCare) setView('emergency')
  }

  function addSymptomCheck(symptoms: string) {
    const r = analyzeSymptoms(symptoms)
    recordSymptomAnalysis(symptoms, r)
    if (r.severity !== 'critical' && !r.urgentCare) setView('timeline')
  }

  return (
    <>
      {showOnboard && (
        <OnboardingWizard
          onClose={(displayName) => {
            setShowOnboard(false)
            setState((prev) => {
              const next = structuredClone(prev) as DashboardState
              const self = next.profiles.find((p) => p.id === 'p_self')
              if (self) self.name = displayName
              return next
            })
          }}
        />
      )}
    <div className="hsApp">
      <div className="hsShell">
        <header className="hsTopbar">
          <div className="hsBrand">
            <div className="hsLogo" aria-hidden="true">
              <IconHealthLogo size={22} />
            </div>
            <div className="hsBrandText">
              <h1 className="hsBrandHeadline">
                <span className="hsBrandHeadlineIcon" aria-hidden>
                  <IconHeadlineSpark size={20} />
                </span>
                Medisphere AI
              </h1>
              <small>AI Personal Healthcare Ecosystem • Medisphere AI Dashboard</small>
            </div>
          </div>

          <div className="hsUserRibbonBlock" title={userEmail}>
            <small>Signed in</small>
            <span className="hsUserRibbonEmail">{userEmail}</span>
            <button className="hsButton" type="button" onClick={onSignOut}>
              Sign out
            </button>
          </div>

          <div className="hsTopActions">
            <button
              className="hsWalletChip"
              type="button"
              onClick={() => setView('appointments')}
              title="Wallet balance for the active profile — open Appointments to book and pay"
            >
              <span className="hsWalletChipIcon" aria-hidden>
                <IconWallet size={20} title="Wallet" />
              </span>
              <span className="hsWalletChipInner">
                <span className="hsWalletChipLabel">Wallet</span>
                <span>Rs.{walletBalanceRupees.toLocaleString('en-IN')}</span>
              </span>
            </button>
            <button className="hsButton" onClick={() => setView('timeline')} type="button">
              Health Timeline
            </button>
            <button className="hsButton hsButtonPrimary" onClick={() => setView('overview')} type="button">
              Dashboard
            </button>
            <button className="hsButton" onClick={resetDemo} type="button" title="Reset demo data">
              Reset
            </button>
          </div>
        </header>

        <aside className="hsSidebar">
          <h3>Family</h3>
          <div className="hsProfileList">
            {state.profiles.map((p) => (
              <div
                key={p.id}
                className={`hsProfileItem ${p.id === activeProfile.id ? 'hsProfileItemActive' : ''}`}
                onClick={() => setActiveProfile(p.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' ? setActiveProfile(p.id) : null)}
              >
                <div className="hsAvatar" aria-hidden="true" title="Profile">
                  <IconUser size={20} />
                </div>
                <div className="hsProfileMeta">
                  <strong>{p.name}</strong>
                  <span>
                    {p.relation} â€¢ {p.age}y â€¢ {p.conditions.length ? p.conditions.join(', ') : 'No known conditions'}
                  </span>
                </div>
                <span className="hsTag">{p.id === activeProfile.id ? 'Active' : 'Switch'}</span>
              </div>
            ))}
          </div>

          <h3>Modules</h3>
          <nav className="hsNav">
            {(
              [
                ['overview', 'Overview'],
                ['symptom', 'AI Symptom'],
                ['nearby', 'Find care'],
                ['reports', 'Reports'],
                ['medicines', 'Medicines'],
                ['fitness', 'Diet & Fitness'],
                ['appointments', 'Appointments'],
                ['predictions', 'Risk AI'],
                ['insurance', 'Insurance'],
                ['family', 'Family Health'],
                ['emergency', 'Emergency & SOS'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                className={view === k ? 'active' : ''}
                onClick={() => setView(k)}
                type="button"
              >
                {label}
              </button>
            ))}
            <button className={view === 'timeline' ? 'active' : ''} onClick={() => setView('timeline')} type="button">
              Health Timeline
            </button>
          </nav>
        </aside>

        <main className="hsMain">
          {view === 'overview' && (
            <>
              <div className="hsGrid">
                <div className="hsCard">
                  <div className="hsCardHeader">
                    <div className="hsCardHeaderTitle">
                      <h2>Today&apos;s snapshot</h2>
                      <small>Profile summary and quick symptom check</small>
                    </div>
                    <span className="hsPill">
                      <span className={`hsPillDot ${healthScore >= 80 ? '' : healthScore >= 65 ? 'hsPillDotWarn' : 'hsPillDotDanger'}`} />
                      Wellness score: <strong style={{ color: 'var(--text-h)' }}>{healthScore}/100</strong>
                    </span>
                  </div>

                  <div className="hsList" style={{ marginBottom: 12 }}>
                    <p style={{ margin: 0, lineHeight: 1.5 }}>
                      <strong>{activeProfile.name}</strong> — {activeProfile.age}y, {activeProfile.gender}
                    </p>
                    <p style={{ margin: '8px 0 0', lineHeight: 1.5 }}>
                      Conditions:{' '}
                      {activeProfile.conditions.length ? activeProfile.conditions.join(', ') : 'None listed'}
                    </p>
                  </div>

                  <div className="hsCard" style={{ padding: 12, background: 'rgba(255,255,255,0.35)' }}>
                    <div className="hsCardHeader" style={{ marginBottom: 8 }}>
                      <div className="hsCardHeaderTitle">
                        <h3>Quick actions</h3>
                        <small>Symptom check is saved to your timeline</small>
                      </div>
                    </div>
                    <QuickActions onSymptomCheck={addSymptomCheck} />
                  </div>
                </div>

                <div className="hsCard">
                  <div className="hsCardHeader">
                    <div className="hsCardHeaderTitle">
                      <h2>Health timeline</h2>
                      <small>Everything saved in one place (most recent first)</small>
                    </div>
                    <button className="hsButton" onClick={() => setView('timeline')} type="button">
                      View all
                    </button>
                  </div>
                  <TimelineList items={timeline.slice(0, 6)} />
                  <div className="hsFooterHint">Tip: critical symptom check will open Emergency & SOS automatically.</div>
                </div>
              </div>


              <div className="hsCard hsHubCard">
                <div className="hsCardHeader">
                  <div className="hsCardHeaderTitle">
                    <h2>Ecosystem modules</h2>
                    <small>One platform for symptom AI, scans, reports, SOS, diet, appointments, insurance, and family care.</small>
                  </div>
                </div>
                <div className="hsHubTiles">
                  <button type="button" className="hsHubTile" onClick={() => setView('symptom')}>
                    <strong>AI Symptom</strong>
                    <small>Checker + severity</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('nearby')}>
                    <strong>Find care</strong>
                    <small>Hospitals + pharmacy</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('medicines')}>
                    <strong>Medicine scan</strong>
                    <small>Strip photo + AI</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('reports')}>
                    <strong>Reports</strong>
                    <small>Simple language</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('appointments')}>
                    <strong>Appointments</strong>
                    <small>Video OPD</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('predictions')}>
                    <strong>Risk AI</strong>
                    <small>Diabetes / heart</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('insurance')}>
                    <strong>Insurance</strong>
                    <small>Spend tracker</small>
                  </button>
                  <button type="button" className="hsHubTile" onClick={() => setView('emergency')}>
                    <strong>Emergency</strong>
                    <small>SOS + ambulance</small>
                  </button>
                </div>
              </div>

              <div className="hsGrid3">
                <div className="hsCard">
                  <div className="hsCardHeader">
                    <div className="hsCardHeaderTitle">
                      <h2>Reports</h2>
                      <small>Upload & AI explanation</small>
                    </div>
                    <button className="hsButton" onClick={() => setView('reports')} type="button">
                      Open
                    </button>
                  </div>
                  <div className="hsList">
                    {reports.slice(0, 2).map((r) => (
                      <div key={r.id} className="hsRow">
                        <div className="hsRowTop">
                          <strong>{r.title}</strong>
                          <small>{formatDate(r.at)}</small>
                        </div>
                        <small>
                          {(r.summaryText || "").length > 120
                            ? `${(r.summaryText || "").slice(0, 120).trim()}…`
                            : r.summaryText || "—"}
                        </small>
                      </div>
                    ))}
                    {!reports.length && <small className="hsFooterHint">No reports yet. Add one in Reports.</small>}
                  </div>
                </div>

                <div className="hsCard">
                  <div className="hsCardHeader">
                    <div className="hsCardHeaderTitle">
                      <h2>Medicines</h2>
                      <small>Saved from strip photo + AI (same OpenAI key as Reports)</small>
                    </div>
                    <button className="hsButton" onClick={() => setView('medicines')} type="button">
                      Open
                    </button>
                  </div>
                  <div className="hsList">
                    {medicines.slice(0, 2).map((m) => (
                      <div key={m.id} className="hsRow">
                        <div className="hsRowTop">
                          <strong>{m.name}</strong>
                          <small>{m.nextReminderAt ? `Reminder: ${formatDate(m.nextReminderAt)}` : 'No reminder'}</small>
                        </div>
                        <small>{m.purpose}</small>
                      </div>
                    ))}
                    {!medicines.length && <small className="hsFooterHint">No medicines yet. Add one in Medicines.</small>}
                  </div>
                </div>

                <div className="hsCard">
                  <div className="hsCardHeader">
                    <div className="hsCardHeaderTitle">
                      <h2>Emergency</h2>
                      <small>SOS shortcuts (demo UI)</small>
                    </div>
                    <button className="hsButton" onClick={() => setView('emergency')} type="button">
                      Open
                    </button>
                  </div>
                  <EmergencyCardMini />
                </div>
              </div>
            </>
          )}

          {view === 'timeline' && (
            <div className="hsCard">
              <div className="hsCardHeader">
                <div className="hsCardHeaderTitle">
                  <h2>Health Timeline</h2>
                  <small>Symptoms, scans, reports, diet, fitness — everything is stored here.</small>
                </div>
              </div>
              <TimelineList items={timeline} />
              {!timeline.length && <div className="hsFooterHint">No timeline events yet.</div>}
            </div>
          )}

          {view === 'reports' && (
            <ReportsView reports={reports} onAdd={addReport} />
          )}

          {view === 'medicines' && (
            <MedicinesView medicines={medicines} onAdd={addMedicine} />
          )}

          {view === 'fitness' && (
            <FitnessView latest={undefined} profile={activeProfile} />
          )}

          {view === 'family' && (
            <FamilyView profiles={state.profiles} activeId={activeProfile.id} />
          )}


          {view === 'symptom' && (
            <SymptomCheckerView
              onResult={(symptoms, result) => {
                recordSymptomAnalysis(symptoms, result)
              }}
            />
          )}

          {view === 'nearby' && <NearbyCareView />}

          {view === 'appointments' && (
            <AppointmentsView
              profile={activeProfile}
              items={appointments}
              requests={appointmentRequests}
              walletBalanceRupees={state.walletBalanceByProfile[activeProfile.id] ?? 0}
              bookingFeeRupees={APPOINTMENT_BOOKING_FEE_RUPEES}
              demoUpiVpa={DEMO_BOOKING_UPI_VPA}
              onSubmitRequest={submitAppointmentRequest}
              onCancelRequest={cancelAppointmentRequest}
              onUpdateRequest={updateAppointmentRequest}
              onCancelVisit={cancelAppointmentVisit}
              onUpdateVisit={updateAppointmentVisit}
            />
          )}

          {view === 'predictions' && (
            <PredictionsView
              profile={activeProfile}
              onSave={(summary, severity) => {
                setState((prev) => {
                  const next = structuredClone(prev) as DashboardState
                  addTimelineEvent(next, activeProfile.id, {
                    at: todayIso(),
                    type: 'risk_prediction',
                    title: 'Risk prediction snapshot',
                    summary,
                    severity,
                  })
                  return next
                })
              }}
            />
          )}

          {view === 'insurance' && <InsuranceView items={expenses} onAdd={addExpense} />}

          {view === 'emergency' && (
            <EmergencyView
              profile={activeProfile}
              userEmail={userEmail}
              contacts={state.emergencyContacts[activeProfile.id] ?? EMPTY_EMERGENCY_PAIR}
              onContactsChange={(next) =>
                setState((prev) => {
                  const cloned = structuredClone(prev) as DashboardState
                  cloned.emergencyContacts[activeProfile.id] = next
                  return cloned
                })
              }
              onLogEmergency={(title, summary) =>
                setState((prev) => {
                  const next = structuredClone(prev) as DashboardState
                  addTimelineEvent(next, activeProfile.id, {
                    at: todayIso(),
                    type: 'emergency',
                    title,
                    summary,
                    severity: 'critical',
                  })
                  return next
                })
              }
            />
          )}
        </main>
      </div>
    </div>
    <VoiceAssistantFab onSymptomPhrase={addSymptomCheck} />
    </>
  )
}

function TimelineList({ items }: { items: TimelineEvent[] }) {
  return (
    <div className="hsTimeline">
      {items.map((t) => (
        <div key={t.id} className="hsTimelineItem">
          <div className="hsTimelineLine">
            <div className={`hsTimelineDot ${severityDotClass(t.severity)}`} aria-hidden="true" />
          </div>
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>{t.title}</strong>
              <small>{formatDate(t.at)}</small>
            </div>
            <small>{t.summary ?? t.type}</small>
          </div>
        </div>
      ))}
    </div>
  )
}

function QuickActions({ onSymptomCheck }: { onSymptomCheck: (symptoms: string) => void }) {
  const [symptoms, setSymptoms] = useState('Fever and headache')

  return (
    <div className="hsList">
      <div className="hsField">
        <label>AI Symptom Checker (demo)</label>
        <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="e.g., Chest pain + sweating" />
      </div>
      <div className="hsInputRow">
        <button className="hsButton hsButtonPrimary" type="button" onClick={() => onSymptomCheck(symptoms)}>
          Check symptoms
        </button>
      </div>
    </div>
  )
}

function summaryLangLabel(lang: ReportSummaryLang): string {
  switch (lang) {
    case 'kn':
      return 'ಕನ್ನಡ'
    case 'hi':
      return 'हिन्दी'
    default:
      return 'English'
  }
}

function ReportSummaryReadout({ summaryLang, summaryText }: { summaryLang: ReportSummaryLang; summaryText: string }) {
  const box = { padding: 10, background: 'rgba(255,255,255,0.45)', borderRadius: 8 } as const
  return (
    <div style={box}>
      <small style={{ opacity: 0.85 }}>Explanation language: {summaryLangLabel(summaryLang)}</small>
      <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5, marginTop: 8, fontSize: '0.95rem' }}>{summaryText}</div>
    </div>
  )
}

function ReportsView({
  reports,
  onAdd,
}: {
  reports: ReportItem[]
  onAdd: (r: { title: string; fileName: string; summaryLang: ReportSummaryLang; summaryText: string }) => void
}) {
  const [pickedFile, setPickedFile] = useState<File | null>(null)
  const [summaryLang, setSummaryLang] = useState<ReportSummaryLang>('en')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const [keyInput, setKeyInput] = useState(() => {
    try {
      return (
        sessionStorage.getItem(OPENAI_SESSION_VALUE_KEY) ??
        sessionStorage.getItem(OPENAI_SESSION_KEY_INPUT) ??
        ''
      )
    } catch {
      return ''
    }
  })
  const [keyUiTick, setKeyUiTick] = useState(0)
  const [lastNotice, setLastNotice] = useState<string | null>(null)
  const [keySaveMessage, setKeySaveMessage] = useState<string | null>(null)

  const hasEnvKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY?.trim())
  const hasCloudKey = useMemo(() => {
    void keyUiTick
    return Boolean(getConfiguredApiKey())
  }, [keyUiTick])

  function saveReportSessionKey() {
    const trimmed = keyInput.trim()
    setErr(null)
    setKeySaveMessage(null)
    setLastNotice(null)
    if (!trimmed) {
      setSessionApiKey('')
      try {
        sessionStorage.setItem(OPENAI_SESSION_KEY_INPUT, '')
      } catch {
        /* ignore */
      }
      setKeyUiTick((n) => n + 1)
      setKeySaveMessage('Session key cleared. The app will use .env if present, otherwise offline summaries.')
      return
    }
    if (!trimmed.startsWith('sk-')) {
      setErr('OpenAI secret keys start with sk-. Check for spaces, line breaks, or missing characters.')
      return
    }
    setSessionApiKey(trimmed)
    try {
      sessionStorage.setItem(OPENAI_SESSION_KEY_INPUT, trimmed)
    } catch {
      /* ignore */
    }
    setKeyUiTick((n) => n + 1)
    if (!getConfiguredApiKey()) {
      setErr('Could not save the key. Allow site data / storage for this origin and try again.')
      return
    }
    setKeySaveMessage('Key saved. Pick your report file and click Submit — you should see cloud AI (not offline).')
  }

  function clearReportSessionKey() {
    setKeyInput('')
    setSessionApiKey('')
    try {
      sessionStorage.setItem(OPENAI_SESSION_KEY_INPUT, '')
    } catch {
      /* ignore */
    }
    setKeyUiTick((n) => n + 1)
    setErr(null)
    setKeySaveMessage('Session key removed.')
    setLastNotice(null)
  }

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Medical reports</h2>
            <div className="hsRowTop" style={{ marginBottom: 6 }}>
              <small className="hsTag">{hasCloudKey ? 'Cloud AI' : 'Offline summary'}</small>
            </div>
            <small>
              Upload a report, choose language, then Submit. With an OpenAI key (env or pasted below), the model reads the
              file. Without a key, you still get a basic offline explanation from the file name and any text we can read
              (not a diagnosis).
            </small>
          </div>
        </div>

        <div className="hsList">
          <details style={{ marginBottom: 8 }} className="hsFooterHint">
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>OpenAI API key</summary>
            <p style={{ margin: '8px 0 0' }}>
              Keys are not stored in git. A session key below is used <strong>before</strong> <code className="hsInlineCode">.env</code> so it
              works without restarting the dev server. Put <code className="hsInlineCode">VITE_OPENAI_API_KEY</code> in <code className="hsInlineCode">.env</code> and restart if you prefer env-only.
            </p>
            {hasEnvKey && (
              <p style={{ margin: '8px 0 0' }} className="hsFooterHint">
                <code>VITE_OPENAI_API_KEY</code> is set. Save a session key to override it for this tab; use Clear to go back to .env.
              </p>
            )}
            <div className="hsField" style={{ marginTop: 10 }}>
              <label>Session API key (this browser tab)</label>
              <input
                type="password"
                autoComplete="off"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value)
                  setKeySaveMessage(null)
                }}
                placeholder="sk-…"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                <button className="hsButton hsButtonPrimary" type="button" onClick={saveReportSessionKey}>
                  Save key for this session
                </button>
                <button className="hsButton" type="button" onClick={clearReportSessionKey}>
                  Clear session key
                </button>
              </div>
            </div>
          </details>

          {keySaveMessage && (
            <div className="hsCard" style={{ padding: 12, background: 'rgba(220,255,220,0.75)', borderRadius: 8 }}>
              <small>{keySaveMessage}</small>
            </div>
          )}

          <div className="hsField">
            <label>Upload report (PDF, photo, or .txt)</label>
            <input
              key={fileInputKey}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,image/*,application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null
                setPickedFile(f)
                setErr(null)
                setLastNotice(null)
                setKeySaveMessage(null)
              }}
            />
            {pickedFile && (
              <small style={{ display: 'block', marginTop: 6 }}>
                Selected: <strong>{pickedFile.name}</strong> ({Math.round(pickedFile.size / 1024)} KB)
              </small>
            )}
          </div>

          <div className="hsField">
            <label>Explanation language</label>
            <select value={summaryLang} onChange={(e) => setSummaryLang(e.target.value as ReportSummaryLang)}>
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          {lastNotice && (
            <div className="hsCard" style={{ padding: 12, background: 'rgba(230,245,255,0.75)', borderRadius: 8 }}>
              <small>{lastNotice}</small>
            </div>
          )}

          {err && (
            <div className="hsCard" style={{ padding: 12, background: 'rgba(255,230,230,0.85)', borderRadius: 8 }}>
              <small style={{ whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>{err}</small>
            </div>
          )}

          <button
            className="hsButton hsButtonPrimary"
            type="button"
            disabled={!pickedFile || busy}
            onClick={async () => {
              if (!pickedFile) return
              setBusy(true)
              setErr(null)
              try {
                const { summaryText, mode } = await analyzeMedicalReport(pickedFile, summaryLang)
                const title =
                  pickedFile.name
                    .replace(/\.[^.]+$/, '')
                    .replace(/[_-]+/g, ' ')
                    .trim() || 'Medical report'
                onAdd({
                  title,
                  fileName: pickedFile.name,
                  summaryLang,
                  summaryText,
                })
                setPickedFile(null)
                setFileInputKey((k) => k + 1)
                setLastNotice(
                  mode === 'offline'
                    ? 'Saved an offline summary (no API key). Add a key above for full AI reading of images and scans.'
                    : null,
                )
              } catch (e) {
                setErr(reportAiErrorMessage(e))
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy ? 'Analyzing report…' : 'Submit — analyze & save'}
          </button>
        </div>
      </div>

      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Saved reports</h2>
            <small>Most recent first — explanation in the language you chose (cloud or offline)</small>
          </div>
        </div>
        <div className="hsList">
          {reports.map((r) => (
            <div key={r.id} className="hsRow" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div className="hsRowTop">
                <strong>{r.title}</strong>
                <small>{formatDate(r.at)}</small>
              </div>
              <small>File: {r.fileName}</small>
              <ReportSummaryReadout summaryLang={r.summaryLang} summaryText={r.summaryText} />
            </div>
          ))}
          {!reports.length && <div className="hsFooterHint">No reports yet.</div>}
        </div>
      </div>
    </div>
  )
}

function MedicinesView({ medicines, onAdd }: { medicines: MedicineItem[]; onAdd: (m: Omit<MedicineItem, 'id'>) => void }) {
  const [pickedFile, setPickedFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const [reminder, setReminder] = useState('')

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Medicines — AI strip scan</h2>
            <small>
              Upload a clear photo of the tablet strip, blister, or carton. AI reads the pack and suggests name, typical
              uses, dosage hints, precautions, and side effects (educational only — follow your doctor and the real
              label). Same OpenAI key as Reports / Diet AI.
            </small>
          </div>
        </div>

        <div className="hsList">
          <div className="hsField">
            <label>Photo of medicine strip / box</label>
            <input
              key={fileInputKey}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null
                setPickedFile(f)
                setErr(null)
                setNotice(null)
              }}
            />
            {pickedFile && (
              <small style={{ display: 'block', marginTop: 6 }}>
                Selected: <strong>{pickedFile.name}</strong> ({Math.round(pickedFile.size / 1024)} KB)
              </small>
            )}
          </div>

          <div className="hsField">
            <label>Next reminder (optional)</label>
            <input
              value={reminder}
              onChange={(e) => setReminder(e.target.value)}
              placeholder="e.g. 2026-05-10T21:00"
            />
          </div>

          {notice && (
            <div className="hsCard" style={{ padding: 12, background: 'rgba(230,245,255,0.75)', borderRadius: 8 }}>
              <small>{notice}</small>
            </div>
          )}

          {err && (
            <div className="hsCard" style={{ padding: 12, background: 'rgba(255,230,230,0.85)', borderRadius: 8 }}>
              <small style={{ whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>{err}</small>
            </div>
          )}

          <button
            className="hsButton hsButtonPrimary"
            type="button"
            disabled={!pickedFile || busy}
            onClick={async () => {
              if (!pickedFile) return
              setBusy(true)
              setErr(null)
              setNotice(null)
              try {
                const { medicine, mode } = await analyzeMedicineStrip(pickedFile)
                let nextReminderAt: string | undefined
                if (reminder.trim()) {
                  const d = new Date(reminder.trim())
                  if (!Number.isNaN(d.getTime())) nextReminderAt = d.toISOString()
                }
                onAdd({
                  ...medicine,
                  nextReminderAt,
                })
                setPickedFile(null)
                setFileInputKey((k) => k + 1)
                setNotice(
                  mode === 'offline'
                    ? 'Saved with offline placeholder text. Add an OpenAI key (Reports page) for full vision read of your strip.'
                    : 'Medicine details were read by AI from your photo. Always confirm with your pharmacist or doctor.',
                )
              } catch (e) {
                setErr(medicineAiErrorMessage(e))
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy ? 'Analyzing photo…' : 'Submit — analyze & save'}
          </button>
        </div>
      </div>

      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Medicine history</h2>
            <small>AI-suggested details from saved scans</small>
          </div>
        </div>
        <div className="hsList">
          {medicines.map((m) => (
            <div key={m.id} className="hsRow" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div className="hsRowTop">
                <strong>{m.name}</strong>
                <small>{m.nextReminderAt ? `Reminder: ${formatDate(m.nextReminderAt)}` : 'No reminder'}</small>
              </div>
              <div style={{ marginTop: 6, lineHeight: 1.5 }}>
                <strong style={{ fontSize: 12 }}>Uses / purpose</strong>
                <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem', marginTop: 4 }}>{m.purpose}</div>
              </div>
              {m.dosage && (
                <small style={{ marginTop: 8 }}>
                  <strong>Dosage:</strong> {m.dosage}
                </small>
              )}
              {(m.precautions?.length ?? 0) > 0 && (
                <small style={{ marginTop: 4 }}>
                  <strong>Precautions:</strong> {m.precautions.join(' • ')}
                </small>
              )}
              {(m.sideEffects?.length ?? 0) > 0 && (
                <small style={{ marginTop: 4 }}>
                  <strong>Side effects:</strong> {m.sideEffects.join(' • ')}
                </small>
              )}
              {m.expiry && (
                <small style={{ marginTop: 4 }}>
                  <strong>Expiry (from pack if visible):</strong> {formatDate(m.expiry)}
                </small>
              )}
            </div>
          ))}
          {!medicines.length && <div className="hsFooterHint">No medicines yet.</div>}
        </div>
      </div>
    </div>
  )
}

function FitnessView({
  latest,
  profile,
}: {
  latest: VitalsPoint | undefined
  profile: Profile
}) {
  const defaultGoalText = useMemo(
    () =>
      profile.conditions.length
        ? `Supportive meals for ${profile.conditions.join(", ")}`
        : "Balanced everyday nutrition",
    [profile.conditions],
  )

  const [goal, setGoal] = useState(defaultGoalText)
  const [debouncedGoal, setDebouncedGoal] = useState(defaultGoalText)
  const [chipVegetarian, setChipVegetarian] = useState(false)
  const [chipVegan, setChipVegan] = useState(false)
  const [chipLowSalt, setChipLowSalt] = useState(false)
  const [chipWeightLoss, setChipWeightLoss] = useState(false)
  const [chipHighProtein, setChipHighProtein] = useState(false)
  const [chipGlutenFree, setChipGlutenFree] = useState(false)
  const [mealStyle, setMealStyle] = useState<MealStyle>("both")
  const [dietPlanVisible, setDietPlanVisible] = useState(false)
  const [steps, setSteps] = useState(latest?.steps ?? 7000)
  const [sleep, setSleep] = useState(latest?.sleepHours ?? 7.5)
  const [water, setWater] = useState(latest?.waterMl ?? 2400)

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedGoal(goal), 420)
    return () => window.clearTimeout(id)
  }, [goal])

  useEffect(() => {
    setGoal(defaultGoalText)
    setDebouncedGoal(defaultGoalText)
    setDietPlanVisible(false)
  }, [defaultGoalText])

  const dietContextLine = useMemo(() => {
    const base = debouncedGoal.trim() || defaultGoalText
    const parts = [base]
    if (chipVegetarian) parts.push("vegetarian meals preference")
    if (chipVegan) parts.push("vegan diet strictly")
    if (chipLowSalt) parts.push("low sodium low salt cooking")
    if (chipWeightLoss) parts.push("weight loss smaller portions")
    if (chipHighProtein) parts.push("high protein muscle support")
    if (chipGlutenFree) parts.push("gluten free wheat free")
    return parts.join(", ")
  }, [debouncedGoal, defaultGoalText, chipVegetarian, chipVegan, chipLowSalt, chipWeightLoss, chipHighProtein, chipGlutenFree])

  const parseIllnessTags = (raw: string) =>
    raw
      .split(/[,;\n]+/)
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean)

  function dedupeTags(items: string[]): string[] {
    const seen = new Set<string>()
    const out: string[] = []
    for (const x of items) {
      const t = x.trim().toLowerCase()
      if (!t || seen.has(t)) continue
      seen.add(t)
      out.push(t)
    }
    return out
  }

  const illnessTags = useMemo(() => {
    const whole = dietContextLine.trim().toLowerCase()
    const fromProfile = profile.conditions.map((c) => c.trim().toLowerCase()).filter(Boolean)
    const fromCommas = parseIllnessTags(dietContextLine)
    const merged = dedupeTags([whole, ...fromProfile, ...fromCommas].filter((t) => t.length > 0))
    return merged.length ? merged : ["general"]
  }, [dietContextLine, profile.conditions])

  const buildMealPlans = (tags: string[]) => {
    const hasTag = (keys: string[]) => tags.some((x) => keys.some((k) => x.includes(k)))
    const plans: Array<{
      title: string
      breakfast: string
      lunch: string
      dinner: string
      snacks: string
      avoid: string
    }> = []

    if (hasTag(['diabetes', 'sugar'])) {
      plans.push({
        title: 'Diabetes care meal plan',
        breakfast: '2 idli / oats + sambar + boiled sprouts',
        lunch: '2 phulka + dal + mixed veg + salad',
        dinner: 'Millet khichdi + paneer/tofu + sauteed greens',
        snacks: 'Nuts, roasted chana, cucumber slices, buttermilk',
        avoid: 'Sugary drinks, sweets, refined flour snacks',
      })
    }

    if (hasTag(['bp', 'hypertension', 'pressure'])) {
      plans.push({
        title: 'High BP (low-sodium) plan',
        breakfast: 'Poha/upma with veggies + fruit',
        lunch: 'Brown rice + low-salt dal + steamed vegetables',
        dinner: 'Vegetable soup + grilled fish/tofu + salad',
        snacks: 'Unsalted nuts, fruit, curd',
        avoid: 'Pickles, chips, packaged soups, extra salt',
      })
    }

    if (hasTag(['thyroid'])) {
      plans.push({
        title: 'Thyroid support plan',
        breakfast: 'Moong chilla + curd + fruit',
        lunch: 'Quinoa/roti + dal + cooked veggies',
        dinner: 'Light protein bowl + vegetables + soup',
        snacks: 'Seeds mix, yogurt, fruit',
        avoid: 'Frequent processed foods and deep-fried items',
      })
    }

    if (hasTag(['pcos', 'pcod'])) {
      plans.push({
        title: 'PCOS/PCOD plan',
        breakfast: 'High-protein dosa/chilla + chutney',
        lunch: 'Roti + dal/chicken + vegetables + salad',
        dinner: 'Low-GI bowl (millets + veg + protein)',
        snacks: 'Roasted seeds, nuts, boiled egg/sprouts',
        avoid: 'Sugary desserts, sweet beverages, white bread',
      })
    }

    if (hasTag(['heart', 'cardiac', 'cholesterol'])) {
      plans.push({
        title: 'Heart-friendly plan',
        breakfast: 'Oats + flax/chia + fruit',
        lunch: 'Whole grains + legumes + mixed vegetables',
        dinner: 'Soup + grilled protein + salad',
        snacks: 'Walnuts, fruit, low-fat yogurt',
        avoid: 'Trans-fat, deep-fried foods, processed meats',
      })
    }

    if (!plans.length && tags.length) {
      tags.forEach((illness) => {
        plans.push({
          title: `${illness[0].toUpperCase()}${illness.slice(1)} supportive meal plan`,
          breakfast: 'Light high-fiber breakfast + protein (oats/sprouts/eggs) + fruit',
          lunch: 'Home-cooked meal: whole grains + dal/protein + vegetables',
          dinner: 'Early light dinner: soup + cooked vegetables + lean protein',
          snacks: 'Hydration + nuts/seeds + curd / buttermilk',
          avoid: `Limit processed foods and sugary drinks; verify ${illness}-specific restrictions with a clinician`,
        })
      })
    }

    if (!plans.length) {
      plans.push({
        title: 'General balanced plan',
        breakfast: 'Protein + fiber meal (eggs/sprouts + whole grains)',
        lunch: 'Half plate vegetables + quarter protein + quarter grains',
        dinner: 'Light protein + vegetables + soup',
        snacks: 'Fruit + nuts + curd/buttermilk',
        avoid: 'Frequent junk food and sugary beverages',
      })
    }
    return plans
  }

  const prefs = useMemo(() => extractDietPreferences(dietContextLine), [dietContextLine])

  const effectiveMealStyle = useMemo((): MealStyle => {
    if (prefs.vegan) return "vegetarian"
    if (prefs.vegetarian && mealStyle === "nonveg") return "vegetarian"
    return mealStyle
  }, [prefs.vegan, prefs.vegetarian, mealStyle])

  const mealPipeline = useMemo(() => {
    const baseList = adaptMealPlansForPreferences(buildMealPlans(illnessTags), prefs)
    const merged = mergePlansForSingleDay(baseList)
    const styled = applyMealStyle(merged, effectiveMealStyle)
    const detailed = expandPlanWithDetailLines(styled, profile.name)
    return { baseList, merged, styled, detailed }
  }, [illnessTags, prefs, effectiveMealStyle, profile.name])

  const mealPlan = mealPipeline.baseList
  const singleDayPlanDetailed = mealPipeline.detailed
  const singleDayPlanShort = mealPipeline.styled

  const breakfastMeal = singleDayPlanDetailed.breakfast
  const lunchMeal = singleDayPlanDetailed.lunch
  const dinnerMeal = singleDayPlanDetailed.dinner

  const allMeals = `${singleDayPlanShort.breakfast}; ${singleDayPlanShort.lunch}; ${singleDayPlanShort.dinner}`
  const calories = Math.round(320 + (allMeals.length % 80) * 6.8)
  const protein = Math.round(12 + (allMeals.length % 20) * 0.9)
  const sugar = Math.round(10 + (allMeals.length % 16) * 0.8)

  async function downloadDietPdf() {
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF()
    let y = 14
    const put = (text: string, gap = 7) => {
      const lines = doc.splitTextToSize(text, 180)
      doc.text(lines, 14, y)
      y += lines.length * 6 + (gap - 6)
    }

    const p = singleDayPlanDetailed
    const titleParts = p.title.split("\n")

    doc.setFontSize(16)
    put("Your diet plan (single day)", 10)
    doc.setFontSize(11)
    put(`Generated: ${new Date().toLocaleString()}`)
    put(`Goal & preferences: ${dietContextLine || "n/a"}`)
    put(`Meal style: ${mealStyleLabel(effectiveMealStyle)}`, 6)
    put(`Patient: ${profile.name}`, 6)

    doc.setFontSize(13)
    put(titleParts[0] || "Diet plan", 8)
    doc.setFontSize(10)
    if (titleParts[1]) put(titleParts[1], 8)

    doc.setFontSize(12)
    put("Breakfast", 5)
    doc.setFontSize(10)
    put(p.breakfast, 8)

    if (y > 250) {
      doc.addPage()
      y = 14
    }
    doc.setFontSize(12)
    put("Lunch", 5)
    doc.setFontSize(10)
    put(p.lunch, 8)

    if (y > 250) {
      doc.addPage()
      y = 14
    }
    doc.setFontSize(12)
    put("Dinner", 5)
    doc.setFontSize(10)
    put(p.dinner, 8)

    if (y > 250) {
      doc.addPage()
      y = 14
    }
    doc.setFontSize(12)
    put("Snacks & rhythm", 5)
    doc.setFontSize(10)
    put(p.snacks, 8)

    if (y > 250) {
      doc.addPage()
      y = 14
    }
    doc.setFontSize(12)
    put("Limit / avoid", 5)
    doc.setFontSize(10)
    put(p.avoid, 8)

    doc.setFontSize(10)
    put(`Nutrition estimate (rough): ${calories} kcal | Protein ~${protein} g | Sugar ~${sugar} g`, 7)
    put(`Daily trackers: Steps ${steps}, Sleep ${sleep}h, Water ${water} ml`, 7)

    const safe = (debouncedGoal || defaultGoalText || "general")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
    doc.save(`diet-plan-${safe || "general"}.pdf`)
  }

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>AI Diet & Fitness</h2>
            <small>
              Choose your goal and preference chips, then press <strong>Submit</strong> to view your day plan. Use{" "}
              <strong>Reset</strong> to clear all chip selections and hide the plan until you submit again.
            </small>
          </div>
        </div>

        <div className="hsList">
          <div className="hsField">
            <label>Your diet goal</label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              placeholder="e.g., South Indian vegetarian, low salt for BP, weight loss, high protein"
            />
          </div>

          <div className="hsRow" style={{ marginTop: 4 }}>
            <div className="hsRowTop">
              <strong>Quick preferences</strong>
              <small>Tap to include — works with your goal text</small>
            </div>
            <div className="hsInputRow" style={{ flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              <button
                type="button"
                className={`hsButton ${chipVegetarian ? "hsButtonPrimary" : ""}`}
                onClick={() => {
                  setChipVegetarian((v) => {
                    const next = !v
                    if (next) setChipVegan(false)
                    return next
                  })
                }}
              >
                Vegetarian
              </button>
              <button
                type="button"
                className={`hsButton ${chipVegan ? "hsButtonPrimary" : ""}`}
                onClick={() => {
                  setChipVegan((v) => {
                    const next = !v
                    if (next) setChipVegetarian(false)
                    return next
                  })
                }}
              >
                Vegan
              </button>
              <button
                type="button"
                className={`hsButton ${chipLowSalt ? "hsButtonPrimary" : ""}`}
                onClick={() => setChipLowSalt((v) => !v)}
              >
                Low salt
              </button>
              <button
                type="button"
                className={`hsButton ${chipWeightLoss ? "hsButtonPrimary" : ""}`}
                onClick={() => setChipWeightLoss((v) => !v)}
              >
                Weight loss
              </button>
              <button
                type="button"
                className={`hsButton ${chipHighProtein ? "hsButtonPrimary" : ""}`}
                onClick={() => setChipHighProtein((v) => !v)}
              >
                High protein
              </button>
              <button
                type="button"
                className={`hsButton ${chipGlutenFree ? "hsButtonPrimary" : ""}`}
                onClick={() => setChipGlutenFree((v) => !v)}
              >
                Gluten-free
              </button>
            </div>
          </div>

          <div className="hsRow" style={{ marginTop: 10 }}>
            <div className="hsRowTop">
              <strong>Meal style for this plan</strong>
              <small>Vegetarian, non-veg, or mixed day — PDF uses this choice</small>
            </div>
            <div className="hsInputRow" style={{ flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              <button
                type="button"
                className={`hsButton ${mealStyle === "vegetarian" ? "hsButtonPrimary" : ""}`}
                onClick={() => setMealStyle("vegetarian")}
              >
                Vegetarian day
              </button>
              <button
                type="button"
                className={`hsButton ${mealStyle === "nonveg" ? "hsButtonPrimary" : ""}`}
                onClick={() => setMealStyle("nonveg")}
              >
                Non-vegetarian day
              </button>
              <button
                type="button"
                className={`hsButton ${mealStyle === "both" ? "hsButtonPrimary" : ""}`}
                onClick={() => setMealStyle("both")}
              >
                Both (mixed options)
              </button>
            </div>
            {prefs.vegan || (prefs.vegetarian && mealStyle === "nonveg") ? (
              <div className="hsFooterHint" style={{ marginTop: 6 }}>
                Vegan / vegetarian chips override non-veg day for safety.
              </div>
            ) : null}
          </div>

          <div className="hsInputRow" style={{ flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 12 }}>
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              onClick={() => {
                setDebouncedGoal(goal.trim() || defaultGoalText)
                setDietPlanVisible(true)
              }}
            >
              Submit
            </button>
            <button
              className="hsButton"
              type="button"
              onClick={() => {
                setChipVegetarian(false)
                setChipVegan(false)
                setChipLowSalt(false)
                setChipWeightLoss(false)
                setChipHighProtein(false)
                setChipGlutenFree(false)
                setMealStyle("both")
                setDietPlanVisible(false)
              }}
            >
              Reset
            </button>
            <button className="hsButton" type="button" onClick={() => setGoal(defaultGoalText)}>
              Reset goal to profile suggestion
            </button>
          </div>
          <div className="hsFooterHint" style={{ marginTop: 6 }}>
            {dietPlanVisible
              ? goal.trim() !== debouncedGoal.trim()
                ? "You edited the goal after the last submit — press Submit again to refresh the plan below."
                : "Plan below matches your last submitted goal and chip selections."
              : "Click Submit to generate and view your personalized day plan, nutrition summary, diet assistant, and PDF export."}
          </div>

          {!dietPlanVisible ? (
            <div className="hsCard" style={{ padding: 16, background: "rgba(255,255,255,0.2)", marginTop: 12 }}>
              <small style={{ lineHeight: 1.55 }}>
                Select quick-preference chips and meal style if you want, adjust your goal text, then press <strong>Submit</strong>{" "}
                to see breakfast through dinner, snacks, limits, and macro estimates. <strong>Reset</strong> clears all chips and meal style and hides this section until you submit again.
              </small>
            </div>
          ) : (
            <>
          <div className="hsCard" style={{ padding: 12, background: "var(--glass-35)" }}>
            <div className="hsRowTop" style={{ paddingBottom: 8 }}>
              <strong>Your detailed day plan</strong>
              <small>
                {mealStyleLabel(effectiveMealStyle)} · PDF saves this single plan only
              </small>
            </div>
            <div className="hsList" style={{ fontSize: 13, lineHeight: 1.45 }}>
              <div className="hsRow hsGuidanceBlock">
                <strong>Breakfast</strong>
                <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{breakfastMeal || "—"}</pre>
              </div>
              <div className="hsRow hsGuidanceBlock">
                <strong>Lunch</strong>
                <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{lunchMeal || "—"}</pre>
              </div>
              <div className="hsRow hsGuidanceBlock">
                <strong>Dinner</strong>
                <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{dinnerMeal || "—"}</pre>
              </div>
              <div className="hsRow hsGuidanceBlock">
                <strong>Snacks & rhythm</strong>
                <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
                  {singleDayPlanDetailed.snacks || "—"}
                </pre>
              </div>
              <div className="hsRow hsGuidanceBlock">
                <strong>Limit / avoid</strong>
                <pre style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
                  {singleDayPlanDetailed.avoid || "—"}
                </pre>
              </div>
            </div>
          </div>

          <div className="hsKpiRow">
            <div className="hsKpi">
              <span>Estimated calories</span>
              <strong>{calories} kcal</strong>
            </div>
            <div className="hsKpi">
              <span>Protein</span>
              <strong>{protein} g</strong>
            </div>
            <div className="hsKpi">
              <span>Sugar</span>
              <strong>{sugar} g</strong>
            </div>
            <div className="hsKpi">
              <span>Suggestion</span>
              <strong style={{ fontSize: 13 }}>
                {dietContextLine.toLowerCase().includes("diabetes") ? "Prefer low-GI carbs" : "Add vegetables"}
              </strong>
            </div>
          </div>

          <DietAiAssistant
            profile={profile}
            goal={debouncedGoal.trim() || defaultGoalText}
            illnesses={dietContextLine}
            breakfastMeal={breakfastMeal}
            lunchMeal={lunchMeal}
            dinnerMeal={dinnerMeal}
            latest={latest}
            mealPlans={[singleDayPlanDetailed]}
          />

          <div className="hsCard" style={{ padding: 12, background: 'var(--glass-35)' }}>
            <div className="hsRowTop" style={{ paddingBottom: 8 }}>
              <strong>Daily trackers</strong>
              <small>Optional notes for PDF</small>
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Steps</label>
                <input type="number" value={steps} onChange={(e) => setSteps(Number(e.target.value))} />
              </div>
              <div className="hsField">
                <label>Sleep (hours)</label>
                <input type="number" step="0.1" value={sleep} onChange={(e) => setSleep(Number(e.target.value))} />
              </div>
              <div className="hsField">
                <label>Water (ml)</label>
                <input type="number" value={water} onChange={(e) => setWater(Number(e.target.value))} />
              </div>
              <div className="hsField">
                <label>Action</label>
                <button
                  className="hsButton hsButtonPrimary"
                  type="button"
                  onClick={() => void downloadDietPdf()}
                >
                  Save (PDF)
                </button>
              </div>
            </div>
          </div>

          <div className="hsCard" style={{ padding: 12, background: "var(--glass-35)" }}>
            <div className="hsRowTop" style={{ paddingBottom: 8 }}>
              <strong>What shaped this day</strong>
              <small>All matching templates are merged into one plan above; PDF exports that plan only</small>
            </div>
            <div className="hsFooterHint" style={{ margin: 0 }}>
              Matched focus: {illnessTags.join(" · ")}
            </div>
            <div className="hsFooterHint" style={{ marginTop: 8 }}>
              Templates merged: {mealPlan.map((p) => p.title).join(" · ") || "General balanced day"}
            </div>
          </div>
            </>
          )}

          <div className="hsFooterHint">
            Next: we can plug real ML/AI (food image, report OCR, symptom models) behind these UI flows.
          </div>
        </div>
      </div>

      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Workout plan (demo)</h2>
            <small>Simple plan generator</small>
          </div>
        </div>
        <div className="hsList">
          {[
            { title: 'Warm-up', desc: '5 min brisk walk + mobility' },
            { title: 'Cardio', desc: '20 min walk / cycling (moderate)' },
            { title: 'Strength', desc: '3x (squats, pushups, plank)' },
            { title: 'Cool-down', desc: '5 min stretching' },
          ].map((x) => (
            <div key={x.title} className="hsRow">
              <div className="hsRowTop">
                <strong>{x.title}</strong>
                <small>10â€“20 min</small>
              </div>
              <small>{x.desc}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FamilyView({ profiles, activeId }: { profiles: Profile[]; activeId: string }) {
  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Family Health Management</h2>
            <small>Switch profiles from the left sidebar</small>
          </div>
        </div>
        <div className="hsList">
          {profiles.map((p) => (
            <div key={p.id} className="hsRow">
              <div className="hsRowTop">
                <strong>
                  {p.name} {p.id === activeId ? '(active)' : ''}
                </strong>
                <small>
                  {p.relation} â€¢ {p.age}y â€¢ {p.gender}
                </small>
              </div>
              <small>Conditions: {p.conditions.length ? p.conditions.join(' â€¢ ') : 'None added'}</small>
              <small>Shared reports + emergency monitoring (UI-ready)</small>
            </div>
          ))}
        </div>
      </div>

      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Shared monitoring (demo)</h2>
            <small>What the ecosystem can notify</small>
          </div>
        </div>
        <div className="hsList">
          {[
            { title: 'Critical symptom detected', desc: 'Show nearest hospital + enable ambulance + notify family contacts' },
            { title: 'Medicine reminder missed', desc: 'Send alert to caregiver after grace period' },
            { title: 'Abnormal report value', desc: 'Highlight in dashboard and suggest diet/lifestyle actions' },
          ].map((x) => (
            <div key={x.title} className="hsRow">
              <div className="hsRowTop">
                <strong>{x.title}</strong>
                <small>System</small>
              </div>
              <small>{x.desc}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function EmergencyCardMini() {
  return (
    <div className="hsList">
      <div className="hsRow">
        <div className="hsRowTop">
          <strong>SOS</strong>
          <small>1-tap</small>
        </div>
        <small>Ambulance â€¢ Nearby hospital â€¢ Emergency contacts</small>
      </div>
      <div className="hsRow">
        <div className="hsRowTop">
          <strong>Blood donors</strong>
          <small>nearby</small>
        </div>
        <small>Filter by group (UI-ready)</small>
      </div>
      <div className="hsRow">
        <div className="hsRowTop">
          <strong>ICU availability</strong>
          <small>live</small>
        </div>
        <small>Integrate hospital admin panel later</small>
      </div>
    </div>
  )
}

function EmergencyView({
  profile,
  userEmail,
  contacts,
  onContactsChange,
  onLogEmergency,
}: {
  profile: Profile
  userEmail: string
  contacts: EmergencyContactPair
  onContactsChange: (next: EmergencyContactPair) => void
  onLogEmergency: (title: string, summary: string) => void
}) {
  const [note, setNote] = useState('Chest pain + sweating')
  const [sendingSlot, setSendingSlot] = useState<0 | 1 | null>(null)
  const [connectNotice, setConnectNotice] = useState<string | null>(null)

  function updateSlot(slot: 0 | 1, field: 'name' | 'email', value: string) {
    const next: EmergencyContactPair = [
      slot === 0 ? { ...contacts[0], [field]: value } : contacts[0],
      slot === 1 ? { ...contacts[1], [field]: value } : contacts[1],
    ]
    onContactsChange(next)
  }

  function buildMailBody(contactName: string, contactEmail: string) {
    const patientSummary = `${profile.name} (${profile.relation}, ${profile.age}y)`
    return [
      `Hello ${contactName || 'there'},`,
      '',
      `${patientSummary} has used the emergency Connect button in Medisphere AI.`,
      '',
      `Signed-in account: ${userEmail}`,
      '',
      'Their emergency note:',
      note.trim() || '(no note)',
      '',
      `Time (UTC): ${new Date().toISOString()}`,
      '',
      'Please try to reach them as soon as you can.',
      '',
      'This message was prepared from a health app demo; it is not a medical diagnosis.',
      '',
      `(Recipient: ${contactEmail})`,
    ].join('\n')
  }

  async function connect(slot: 0 | 1) {
    const c = contacts[slot]
    const email = c.email.trim()
    if (!isValidEmail(email)) {
      setConnectNotice('Enter a valid email address for this contact before connecting.')
      return
    }
    setConnectNotice(null)
    setSendingSlot(slot)
    const patientSummary = `${profile.name} (${profile.relation}, ${profile.age}y)`
    const displayName = c.name.trim() || email

    const subjectLine = `Urgent: ${profile.name} needs help (Medisphere AI — SOS)`
    const hubMessage = [
      'Someone used EMERGENCY CONNECT in Medisphere AI.',
      '',
      `Patient: ${profile.name}`,
      `Profile: ${patientSummary}`,
      `Signed-in account: ${userEmail}`,
      '',
      `They are trying to reach: ${displayName} <${email}>`,
      '',
      'Emergency note:',
      note.trim() || '(none)',
      '',
      `Time (UTC): ${new Date().toISOString()}`,
      '',
      'Please try to reach them as soon as you can.',
    ].join('\n')

    try {
      let hubSent = false
      let contactSent = false

      if (canSendEmergencyHubAlert()) {
        try {
          hubSent = await sendEmergencyHubAlert({
            subject: subjectLine,
            message: hubMessage,
            replyEmail: userEmail,
            patientName: profile.name,
          })
        } catch {
          hubSent = false
        }
      }

      if (canSendEmergencyEmail()) {
        try {
          contactSent = await sendEmergencyAlertEmail({
            toEmail: email.toLowerCase(),
            contactName: c.name.trim() || 'Emergency contact',
            patientName: profile.name,
            patientSummary,
            note: note.trim(),
            accountEmail: userEmail,
          })
        } catch {
          contactSent = false
        }
      }

      if (hubSent || contactSent) {
        const bits: string[] = []
        if (hubSent) bits.push('main coordinator was notified by email')
        if (contactSent) bits.push(`emergency contact ${email} was emailed`)
        onLogEmergency(
          `SOS: ${bits.join('; ')}`,
          `Patient: ${profile.name}. Contact slot: ${displayName}.`,
        )
        setConnectNotice(
          `${hubSent ? 'Main inbox notified. ' : ''}${contactSent ? `Message sent to ${email}.` : hubSent ? `Open your mail app to also reach ${email} if needed.` : ''}`.trim(),
        )
        return
      }

      const subject = encodeURIComponent(subjectLine)
      const mailBody = encodeURIComponent(buildMailBody(c.name.trim(), email))
      const mailto = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${mailBody}`
      const w = typeof window !== 'undefined' ? window.open(mailto, '_blank', 'noopener,noreferrer') : null

      onLogEmergency(
        `SOS mail opened for ${displayName}`,
        w
          ? `Compose window opened for ${email} — tap Send in your mail app to deliver.`
          : `Popup may be blocked. Email ${email} manually with the urgent subject about ${profile.name}.`,
      )
      setConnectNotice(
        canSendEmergencyHubAlert() || canSendEmergencyEmail()
          ? `Automatic send failed; opened your mail app for ${email}.`
          : `Opened your mail app for ${email}. For instant email without composing, add VITE_WEB3FORMS_ACCESS_KEY or VITE_EMERGENCY_HUB_EMAIL (see .env.example).`,
      )
    } finally {
      setSendingSlot(null)
    }
  }

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Emergency & SOS</h2>
            <small>
              Save two trusted contacts. Connect notifies your{' '}
              <strong>main coordinator</strong> immediately (Web3Forms or FormSubmit hub email) and, if configured, emails the
              contact via EmailJS.
            </small>
          </div>
          <span className="hsPill">
            <span className="hsPillDot hsPillDotDanger" />
            Critical
          </span>
        </div>

        <div className="hsList">
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>Patient</strong>
              <small>{profile.name}</small>
            </div>
            <small>
              {profile.relation} · {profile.age}y · Conditions:{' '}
              {profile.conditions.length ? profile.conditions.join(' · ') : 'None'}
            </small>
          </div>

          <div className="hsRow hsGuidanceBlock">
            <div className="hsRowTop">
              <strong>Emergency contact 1</strong>
              <small>Name + email</small>
            </div>
            <div className="hsField">
              <label>Name</label>
              <input
                type="text"
                value={contacts[0].name}
                onChange={(e) => updateSlot(0, 'name', e.target.value)}
                placeholder="e.g. Spouse"
                autoComplete="name"
              />
            </div>
            <div className="hsField">
              <label>Email</label>
              <input
                type="email"
                value={contacts[0].email}
                onChange={(e) => updateSlot(0, 'email', e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              disabled={sendingSlot !== null}
              onClick={() => void connect(0)}
            >
              {sendingSlot === 0 ? 'Sending…' : 'Connect'}
            </button>
          </div>

          <div className="hsRow hsGuidanceBlock">
            <div className="hsRowTop">
              <strong>Emergency contact 2</strong>
              <small>Name + email</small>
            </div>
            <div className="hsField">
              <label>Name</label>
              <input
                type="text"
                value={contacts[1].name}
                onChange={(e) => updateSlot(1, 'name', e.target.value)}
                placeholder="e.g. Parent"
                autoComplete="name"
              />
            </div>
            <div className="hsField">
              <label>Email</label>
              <input
                type="email"
                value={contacts[1].email}
                onChange={(e) => updateSlot(1, 'email', e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              disabled={sendingSlot !== null}
              onClick={() => void connect(1)}
            >
              {sendingSlot === 1 ? 'Sending…' : 'Connect'}
            </button>
          </div>

          <div className="hsField">
            <label>Emergency note (included in the message)</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
          </div>

          {connectNotice ? <div className="hsFooterHint">{connectNotice}</div> : null}

          <div className="hsGrid3">
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              onClick={() => onLogEmergency('Ambulance requested (demo)', `Note: ${note}`)}
            >
              Book ambulance
            </button>
            <button
              className="hsButton"
              type="button"
              onClick={() => onLogEmergency('Nearest hospital opened (demo)', 'Showing hospitals/pharmacies/ICU')}
            >
              Find hospitals
            </button>
          </div>

          <div className="hsFooterHint">
            Connect sends to that contact only. Live care search uses OpenStreetMap in Find care; ambulance and ICU data
            would use provider APIs in production.
          </div>
        </div>
      </div>

      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Nearby (quick)</h2>
            <small>For live OSM suggestions, use Find care in the hub.</small>
          </div>
        </div>
        <div className="hsList">
          {[
            { title: 'City Hospital', meta: '2.1 km | ICU: 3 beds | 24/7' },
            { title: 'Apollo Clinic', meta: '3.4 km | Cardiology available' },
            { title: 'MedPlus Pharmacy', meta: '0.8 km | Open now' },
          ].map((x) => (
            <div key={x.title} className="hsRow">
              <div className="hsRowTop">
                <strong>{x.title}</strong>
                <small>Directions</small>
              </div>
              <small>{x.meta}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

