import { useEffect, useState } from "react"
import "./Dashboard.css"
import type {
  AppointmentItem,
  AppointmentRequestItem,
  DashboardState,
  TimelineEvent,
} from "./types"
import { loadAdminAuthed, saveAdminAuthed } from "./adminSession"
import { loadState, saveState } from "./storage"
import { canSendEmail, getDashboardMail, sendAppointmentConfirmationEmail } from "./emailApi"
import { AdminLoginView, AdminPanel } from "./ecosystemViews"
import { IconAdminShield, IconHealthLogo } from "./icons"

function todayIso() {
  return new Date().toISOString()
}

function addTimelineEvent(state: DashboardState, profileId: string, event: Omit<TimelineEvent, "id">) {
  const next: TimelineEvent = { id: `t_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`, ...event }
  state.timeline[profileId] = [next, ...(state.timeline[profileId] ?? [])].slice(0, 200)
}

export function AdminApp({ onBackToHome }: { onBackToHome: () => void }) {
  const [state, setState] = useState<DashboardState>(() => loadState())
  const [adminAuthed, setAdminAuthed] = useState(() => loadAdminAuthed())

  useEffect(() => {
    saveState(state)
  }, [state])

  async function confirmAppointmentRequest(profileId: string, requestId: string) {
    let toSend: AppointmentRequestItem | null = null

    setState((prev) => {
      const next = structuredClone(prev) as DashboardState
      const reqs = next.appointmentRequests[profileId] ?? []
      const idx = reqs.findIndex((x) => x.id === requestId)
      if (idx === -1) return prev
      const req = reqs[idx]
      if (req.status !== "pending") return prev

      req.status = "confirmed"
      req.confirmedAt = todayIso()
      toSend = { ...req }

      const item: AppointmentItem = {
        id: `a_${crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)}`,
        at: req.preferredAt,
        doctorName: req.doctorName,
        specialty: req.specialty,
        hospital: req.hospital,
        mode: req.mode,
        token: `T-${Math.floor(10 + Math.random() * 89)}`,
        queueMins: 8 + Math.floor(Math.random() * 20),
      }
      next.appointments[profileId] = [item, ...(next.appointments[profileId] ?? [])].slice(0, 40)
      addTimelineEvent(next, profileId, {
        at: todayIso(),
        type: "appointment",
        title: `Appointment confirmed: ${req.doctorName}`,
        summary: `${req.specialty} | ${req.hospital} | ${req.mode}`,
        severity: "low",
      })
      return next
    })

    if (toSend && canSendEmail()) {
      try {
        await sendAppointmentConfirmationEmail({
          toEmail: toSend.userEmail,
          adminEmail: getDashboardMail(),
          userName: toSend.userName,
          doctorName: toSend.doctorName,
          hospital: toSend.hospital,
          specialty: toSend.specialty,
          when: toSend.preferredAt,
          mode: toSend.mode,
        })
      } catch {
        /* keep local confirmation */
      }
    }
  }

  function handleAdminLogout() {
    setAdminAuthed(false)
    saveAdminAuthed(false)
  }

  function handleBackToHome() {
    saveAdminAuthed(false)
    setAdminAuthed(false)
    onBackToHome()
  }

  return (
    <div className="hsApp">
      <div className="hsShell hsShellAdmin">
        <header className="hsTopbar">
          <div className="hsBrand">
            <div className="hsLogo" aria-hidden="true">
              <IconHealthLogo size={22} />
            </div>
            <div className="hsBrandText">
              <h1 className="hsBrandHeadline">
                <span className="hsBrandHeadlineIcon" aria-hidden>
                  <IconAdminShield size={20} />
                </span>
                Medisphere AI — Admin
              </h1>
              <small>Staff console (separate from the patient dashboard)</small>
            </div>
          </div>
          <div className="hsTopActions">
            <button className="hsButton" type="button" onClick={handleBackToHome}>
              Back to sign-in
            </button>
          </div>
        </header>

        <main className="hsMain" style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 20px 40px" }}>
          {adminAuthed ? (
            <AdminPanel
              userCount={state.profiles.length}
              profiles={state.profiles}
              timeline={state.timeline}
              loginHistory={state.loginHistory}
              appointmentRequests={state.appointmentRequests}
              walletBalanceByProfile={state.walletBalanceByProfile}
              walletTransactions={state.walletTransactions}
              onConfirmRequest={confirmAppointmentRequest}
              onLogout={handleAdminLogout}
            />
          ) : (
            <AdminLoginView
              onLoginSuccess={() => {
                setAdminAuthed(true)
                saveAdminAuthed(true)
              }}
            />
          )}
        </main>
      </div>
    </div>
  )
}
