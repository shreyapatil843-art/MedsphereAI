export type Severity = "low" | "medium" | "critical"

export type TimelineEventType =
  | "symptom_check"
  | "medicine_scan"
  | "report_upload"
  | "vitals_update"
  | "diet_plan"
  | "fitness_update"
  | "appointment"
  | "emergency"
  | "risk_prediction"
  | "expense_logged"

export type TimelineEvent = {
  id: string
  at: string
  type: TimelineEventType
  title: string
  summary?: string
  severity?: Severity
}

export type Profile = {
  id: string
  name: string
  relation: "self" | "father" | "mother" | "spouse" | "child" | "grandparent" | "other"
  age: number
  gender: "male" | "female" | "other"
  conditions: string[]
}

export type VitalsPoint = {
  at: string
  systolic: number
  diastolic: number
  sugarMgDl: number
  steps: number
  sleepHours: number
  waterMl: number
}

/** Plain-language summary (legacy tri-lingual backfill only). */
export type ReportInsightTri = { en: string; kn: string; hi: string }

/** Language for AI-written report explanation. */
export type ReportSummaryLang = "en" | "kn" | "hi"

export type ReportItem = {
  id: string
  at: string
  title: string
  fileName: string
  /** AI explanation in the language the user chose when submitting. */
  summaryLang: ReportSummaryLang
  summaryText: string
  /** Legacy fields kept for migration / empty on new AI-only reports. */
  highlights: string[]
  abnormal: { label: string; value: string; note: string }[]
  insight?: ReportInsightTri
}

export type MedicineItem = {
  id: string
  name: string
  purpose: string
  dosage: string
  precautions: string[]
  sideEffects: string[]
  nextReminderAt?: string
  expiry?: string
}

export type AppointmentItem = {
  id: string
  at: string
  doctorName: string
  specialty: string
  mode: "in_person" | "video" | "chat"
  hospital: string
  token?: string
  queueMins?: number
  /** Confirmed visits only; omitted = scheduled (legacy rows). */
  status?: "scheduled" | "cancelled"
  cancelledAt?: string
  updatedAt?: string
}

export type AppointmentRequestStatus = "pending" | "confirmed" | "rejected" | "cancelled"

/** How the user chose to pay at booking time (both deduct the in-app wallet in this demo). */
export type AppointmentPaymentMethod = "wallet" | "upi"

export type AppointmentRequestItem = {
  id: string
  profileId: string
  createdAt: string
  preferredAt: string
  doctorName: string
  specialty: string
  hospital: string
  mode: AppointmentItem["mode"]
  userName: string
  userEmail: string
  userPhone: string
  notes?: string
  status: AppointmentRequestStatus
  confirmedAt?: string
  cancelledAt?: string
  updatedAt?: string
  /** Fee charged from wallet when the request was created (INR). */
  bookingFeeRupees?: number
  paymentMethod?: AppointmentPaymentMethod
}

export type WalletTransactionKind = "appointment_booking" | "appointment_refund"

/** One line in the in-app wallet ledger (all amounts in whole INR). */
export type WalletTransactionItem = {
  id: string
  at: string
  profileId: string
  deltaRupees: number
  balanceAfter: number
  kind: WalletTransactionKind
  description: string
  appointmentRequestId?: string
  paymentMethod: AppointmentPaymentMethod
}

export type ExpenseItem = {
  id: string
  at: string
  amount: number
  category: "medicine" | "lab" | "consult" | "hospital" | "insurance" | "other"
  note: string
  claimPending?: boolean
}

export type LoginHistoryItem = {
  id: string
  at: string
  profileId: string
  method: "app_open" | "profile_switch"
  device: string
}

/** One trusted person who can receive SOS email for a profile */
export type EmergencyContact = {
  name: string
  email: string
}

/** Exactly two contact slots per profile (name + email each) */
export type EmergencyContactPair = [EmergencyContact, EmergencyContact]

export type DashboardState = {
  activeProfileId: string
  profiles: Profile[]
  vitals: Record<string, VitalsPoint[]>
  reports: Record<string, ReportItem[]>
  medicines: Record<string, MedicineItem[]>
  timeline: Record<string, TimelineEvent[]>
  appointments: Record<string, AppointmentItem[]>
  appointmentRequests: Record<string, AppointmentRequestItem[]>
  expenses: Record<string, ExpenseItem[]>
  loginHistory: Record<string, LoginHistoryItem[]>
  emergencyContacts: Record<string, EmergencyContactPair>
  /** Current wallet balance per profile (INR). */
  walletBalanceByProfile: Record<string, number>
  /** Wallet ledger lines per profile (newest first in UI). */
  walletTransactions: Record<string, WalletTransactionItem[]>
}
