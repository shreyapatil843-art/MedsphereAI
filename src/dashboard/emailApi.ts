/**
 * Email from the browser (no backend):
 *
 * Dashboard / staff inbox: VITE_DASHBOARD_MAIL (defaults to medisphereh@gmail.com).
 * Appointments: EmailJS — VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY
 *   → first send goes to the user’s personal `to_email`; second copy uses `admin_email` (= dashboard mail).
 *
 * Emergency “Connect”:
 * - Main coordinator (immediate): Web3Forms VITE_WEB3FORMS_ACCESS_KEY (recommended), OR
 *   FormSubmit to VITE_EMERGENCY_HUB_EMAIL, or if unset, to the dashboard mail above
 * - Emergency contact inbox: EmailJS VITE_EMAILJS_EMERGENCY_TEMPLATE_ID (same service + public key)
 */

function isValidEmailAddr(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())
}

const DEFAULT_DASHBOARD_MAIL = "medisphereh@gmail.com"

/** Staff dashboard inbox — appointment admin copy & FormSubmit SOS fallback */
export function getDashboardMail(): string {
  const e = import.meta.env.VITE_DASHBOARD_MAIL?.trim()
  if (e && isValidEmailAddr(e)) return e.toLowerCase()
  return DEFAULT_DASHBOARD_MAIL
}

export type AppointmentEmailPayload = {
  toEmail: string
  adminEmail: string
  userName: string
  doctorName: string
  hospital: string
  specialty: string
  when: string
  mode: string
}

function cfg() {
  return {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() ?? "",
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() ?? "",
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() ?? "",
  }
}

export function canSendEmail() {
  const c = cfg()
  return Boolean(c.serviceId && c.templateId && c.publicKey)
}

export async function sendAppointmentConfirmationEmail(payload: AppointmentEmailPayload): Promise<boolean> {
  const c = cfg()
  if (!c.serviceId || !c.templateId || !c.publicKey) return false

  const template_params = {
    to_email: payload.toEmail,
    admin_email: payload.adminEmail,
    user_name: payload.userName,
    doctor_name: payload.doctorName,
    hospital_name: payload.hospital,
    specialty: payload.specialty,
    appointment_at: new Date(payload.when).toLocaleString(),
    mode: payload.mode,
  }

  // First to user
  const bodyUser = {
    service_id: c.serviceId,
    template_id: c.templateId,
    user_id: c.publicKey,
    template_params,
  }
  const userRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bodyUser),
  })
  if (!userRes.ok) return false

  // Then to admin using same template, but recipient changed
  const bodyAdmin = {
    ...bodyUser,
    template_params: {
      ...template_params,
      to_email: payload.adminEmail,
    },
  }
  const adminRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bodyAdmin),
  })
  return adminRes.ok
}

/** Payload for a dedicated EmailJS “emergency / SOS” template (separate from appointment). */
export type EmergencyAlertEmailPayload = {
  toEmail: string
  contactName: string
  patientName: string
  patientSummary: string
  note: string
  accountEmail: string
}

function cfgEmergency() {
  return {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() ?? "",
    /** Create a second EmailJS template with these variables: to_email, subject, message, patient_name, patient_summary, account_email, contact_name, emergency_note */
    templateId: import.meta.env.VITE_EMAILJS_EMERGENCY_TEMPLATE_ID?.trim() ?? "",
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() ?? "",
  }
}

export function canSendEmergencyEmail() {
  const c = cfgEmergency()
  return Boolean(c.serviceId && c.templateId && c.publicKey)
}

/** Sends one email to the emergency contact via EmailJS. Requires VITE_EMAILJS_EMERGENCY_TEMPLATE_ID. */
export async function sendEmergencyAlertEmail(payload: EmergencyAlertEmailPayload): Promise<boolean> {
  const c = cfgEmergency()
  if (!c.serviceId || !c.templateId || !c.publicKey) return false

  const subject = `Urgent: ${payload.patientName} may need help (Medisphere AI alert)`
  const message = [
    `Hello ${payload.contactName || "there"},`,
    "",
    `${payload.patientName} (${payload.patientSummary}) has tapped Connect on an emergency contact in Medisphere AI.`,
    "",
    `Signed-in account: ${payload.accountEmail}`,
    "",
    "Their emergency note:",
    payload.note || "(no note)",
    "",
    `Time (UTC): ${new Date().toISOString()}`,
    "",
    "Please try to reach them as soon as you can.",
    "",
    "This is an automated message from a health app demo; it is not a medical diagnosis.",
  ].join("\n")

  const template_params = {
    to_email: payload.toEmail,
    subject,
    message,
    patient_name: payload.patientName,
    patient_summary: payload.patientSummary,
    account_email: payload.accountEmail,
    contact_name: payload.contactName,
    emergency_note: payload.note,
  }

  const body = {
    service_id: c.serviceId,
    template_id: c.templateId,
    user_id: c.publicKey,
    template_params,
  }

  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  return res.ok
}

// ---- Emergency hub (main coordinator) — works without EmailJS emergency template ----

/** https://web3forms.com — free access key; email goes to the inbox you registered there */
export function canSendEmergencyHubWeb3() {
  return Boolean(import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim())
}

export async function sendEmergencyHubAlertWeb3(opts: {
  subject: string
  message: string
  replyEmail: string
  patientName: string
}): Promise<boolean> {
  const access_key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
  if (!access_key) return false
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key,
        subject: opts.subject,
        name: `Medisphere SOS — ${opts.patientName}`,
        email: opts.replyEmail,
        message: opts.message,
      }),
    })
    const data = (await res.json().catch(() => ({}))) as { success?: boolean }
    return res.ok && data.success === true
  } catch {
    return false
  }
}

/** https://formsubmit.co — uses VITE_EMERGENCY_HUB_EMAIL, or dashboard mail if unset */
export function canSendEmergencyHubFormSubmit() {
  const hub = import.meta.env.VITE_EMERGENCY_HUB_EMAIL?.trim() || getDashboardMail()
  return isValidEmailAddr(hub)
}

export async function sendEmergencyHubAlertFormSubmit(opts: {
  hubEmail: string
  subject: string
  message: string
  replyEmail: string
}): Promise<boolean> {
  if (!isValidEmailAddr(opts.hubEmail)) return false
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(opts.hubEmail.trim())}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: opts.subject,
        _replyto: opts.replyEmail,
        name: "Medisphere AI Emergency",
        email: opts.replyEmail,
        message: opts.message,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

/** True if any automatic “main inbox” path is configured */
export function canSendEmergencyHubAlert() {
  return canSendEmergencyHubWeb3() || canSendEmergencyHubFormSubmit()
}

/** Notify main coordinator immediately (Web3Forms first, then FormSubmit to VITE_EMERGENCY_HUB_EMAIL) */
export async function sendEmergencyHubAlert(opts: {
  subject: string
  message: string
  replyEmail: string
  patientName: string
}): Promise<boolean> {
  if (await sendEmergencyHubAlertWeb3(opts)) return true
  const hub = import.meta.env.VITE_EMERGENCY_HUB_EMAIL?.trim() || getDashboardMail()
  if (isValidEmailAddr(hub)) {
    return sendEmergencyHubAlertFormSubmit({
      hubEmail: hub,
      subject: opts.subject,
      message: opts.message,
      replyEmail: opts.replyEmail,
    })
  }
  return false
}

