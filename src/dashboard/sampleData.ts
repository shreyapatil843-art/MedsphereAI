import type {
  AppointmentItem,
  AppointmentRequestItem,
  DashboardState,
  EmergencyContactPair,
  ExpenseItem,
  LoginHistoryItem,
  MedicineItem,
  Profile,
  ReportItem,
  TimelineEvent,
  VitalsPoint,
  WalletTransactionItem,
} from "./types"
import { INITIAL_WALLET_BALANCE_RUPEES } from "./walletConstants"

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

function isoDaysAgo(days: number) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(9, 15, 0, 0)
  return d.toISOString()
}

export function seedState(): DashboardState {
  const profiles: Profile[] = [
    {
      id: "p_self",
      name: "You",
      relation: "self",
      age: 21,
      gender: "other",
      conditions: ["Seasonal allergy"],
    },
    {
      id: "p_father",
      name: "Father",
      relation: "father",
      age: 48,
      gender: "male",
      conditions: ["BP"],
    },
    {
      id: "p_mother",
      name: "Mother",
      relation: "mother",
      age: 43,
      gender: "female",
      conditions: ["Diabetes"],
    },
  ]

  const vitalsSelf: VitalsPoint[] = []

  const reportsSelf: ReportItem[] = [
    {
      id: id("r"),
      at: isoDaysAgo(10),
      title: "CBC (Complete Blood Count)",
      fileName: "cbc_report.pdf",
      summaryLang: "en",
      summaryText:
        "This looks like a complete blood count (CBC). It measures red blood cells, white blood cells, and platelets. Your report mentions hemoglobin slightly below the usual range and white blood cells in range — often your doctor will interpret this together with symptoms, diet, and iron studies. This is general information only; follow your clinician for diagnosis and treatment.",
      highlights: [],
      abnormal: [],
    },
    {
      id: id("r"),
      at: isoDaysAgo(22),
      title: "Thyroid Profile",
      fileName: "thyroid.png",
      summaryLang: "kn",
      summaryText:
        "ಇದು ಥೈರಾಯ್ಡ್ ಪ್ರೊಫೈಲ್ ವರದಿಯಂತೆ ಕಾಣುತ್ತದೆ (TSH ಮತ್ತು ಸಂಬಂಧಿತ ಪರೀಕ್ಷೆಗಳು). TSH ಸಾಮಾನ್ಯ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ. ಲಕ್ಷಣಗಳು, ಔಷಧಿಗಳು ಮತ್ತು ಗರ್ಭಾವಸ್ಥೆ ಇತ್ಯಾದಿಗಳು ಫಲಿತಾನಗಳ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರುತ್ತವೆ. ಇದು ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ; ಚಿಕಿತ್ಸೆಗಾಗಿ ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      highlights: [],
      abnormal: [],
    },
  ]

  const medsSelf: MedicineItem[] = [
    {
      id: id("m"),
      name: "Paracetamol 500mg",
      purpose: "Fever and pain relief",
      dosage: "1 tablet after food, if fever > 100°F (max 3/day)",
      precautions: ["Avoid alcohol", "Do not exceed dosage"],
      sideEffects: ["Nausea (rare)", "Liver risk if overdosed"],
      nextReminderAt: isoDaysAgo(0),
      expiry: new Date(new Date().getFullYear() + 1, 2, 1).toISOString(),
    },
  ]

  const apptSelf: AppointmentItem[] = [
    {
      id: id("a"),
      at: new Date(new Date().getTime() + 86400000 * 2).toISOString(),
      doctorName: "Dr. Ananya Rao",
      specialty: "General physician",
      mode: "video",
      hospital: "Medisphere AI Tele-OPD",
      token: "A-14",
      queueMins: 12,
    },
  ]

  const expSelf: ExpenseItem[] = [
    {
      id: id("e"),
      at: isoDaysAgo(4),
      amount: 850,
      category: "lab",
      note: "CBC + fasting glucose",
      claimPending: true,
    },
    {
      id: id("e"),
      at: isoDaysAgo(18),
      amount: 400,
      category: "consult",
      note: "GP follow-up",
      claimPending: false,
    },
  ]

  const timelineSelf: TimelineEvent[] = [
    {
      id: id("t"),
      at: isoDaysAgo(3),
      type: "symptom_check",
      title: "Symptom check",
      summary: "Headache + mild fever — suggested General Physician",
      severity: "medium",
    },
    {
      id: id("t"),
      at: isoDaysAgo(10),
      type: "report_upload",
      title: "Report uploaded",
      summary: "CBC (Hemoglobin low)",
      severity: "medium",
    },
    {
      id: id("t"),
      at: isoDaysAgo(12),
      type: "medicine_scan",
      title: "Medicine scanned",
      summary: "Paracetamol — dosage & precautions saved",
      severity: "low",
    },
  ]

  const emptyByProfile = () => ({
    p_self: [],
    p_father: [],
    p_mother: [],
  })

  const emptyAppt = (): Record<string, AppointmentItem[]> => ({
    p_self: [],
    p_father: [],
    p_mother: [],
  })

  const emptyApptReq = (): Record<string, AppointmentRequestItem[]> => ({
    p_self: [],
    p_father: [],
    p_mother: [],
  })

  const emptyExp = (): Record<string, ExpenseItem[]> => ({
    p_self: [],
    p_father: [],
    p_mother: [],
  })

  const loginHistory: Record<string, LoginHistoryItem[]> = {
    p_self: [
      { id: id("l"), at: isoDaysAgo(0), profileId: "p_self", method: "app_open", device: "web" },
      { id: id("l"), at: isoDaysAgo(1), profileId: "p_self", method: "app_open", device: "web" },
    ],
    p_father: [{ id: id("l"), at: isoDaysAgo(2), profileId: "p_father", method: "profile_switch", device: "web" }],
    p_mother: [{ id: id("l"), at: isoDaysAgo(3), profileId: "p_mother", method: "profile_switch", device: "web" }],
  }

  const emptyEmergencyPair = (): EmergencyContactPair => [
    { name: "", email: "" },
    { name: "", email: "" },
  ]

  const emergencyContacts: Record<string, EmergencyContactPair> = {
    p_self: emptyEmergencyPair(),
    p_father: emptyEmergencyPair(),
    p_mother: emptyEmergencyPair(),
  }

  const walletBalanceByProfile: Record<string, number> = {
    p_self: INITIAL_WALLET_BALANCE_RUPEES,
    p_father: INITIAL_WALLET_BALANCE_RUPEES,
    p_mother: INITIAL_WALLET_BALANCE_RUPEES,
  }

  const walletTransactions: Record<string, WalletTransactionItem[]> = {
    p_self: [],
    p_father: [],
    p_mother: [],
  }

  return {
    activeProfileId: "p_self",
    profiles,
    vitals: { ...emptyByProfile(), p_self: vitalsSelf },
    reports: { ...emptyByProfile(), p_self: reportsSelf },
    medicines: { ...emptyByProfile(), p_self: medsSelf },
    timeline: { ...emptyByProfile(), p_self: timelineSelf },
    appointments: { ...emptyAppt(), p_self: apptSelf },
    appointmentRequests: { ...emptyApptReq() },
    expenses: { ...emptyExp(), p_self: expSelf },
    loginHistory,
    emergencyContacts,
    walletBalanceByProfile,
    walletTransactions,
  }
}

