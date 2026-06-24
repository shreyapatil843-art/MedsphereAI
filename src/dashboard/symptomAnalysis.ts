import type { Severity } from "./types"
import {
  emptyGuidancePack,
  emptyTriPack,
  langBlockFromPack,
  mergeGuidancePack,
  mergeTriPack,
  type GuidancePack,
  type SymptomAnalysis,
  type SymptomLangBlock,
  type TriPack,
} from "./symptomI18n"
import { getTriPack } from "./symptomTopicTriPacks"

export type { SymptomAnalysis, SymptomLangBlock, SymptomLanguage } from "./symptomI18n"

function has(s: string, words: string[]) {
  return words.some((w) => s.includes(w))
}

function splitSymptomPhrases(raw: string): string[] {
  const norm = raw.replace(/\s+/g, " ").trim()
  if (!norm) return []
  const parts = norm
    .split(/\s*(?:,|;|\/|\n|•|·|~|\||\b(?:and|with|plus|also)\b)\s*/i)
    .map((x) => x.trim())
    .filter((x) => x.length > 1)
  const seen = new Set<string>()
  const out: string[] = []
  for (const p of [norm, ...parts]) {
    const key = p.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(p)
    }
  }
  return out
}

export function collectMultiSymptomGuidance(raw: string): TriPack & { matchedTopics: string[] } {
  let merged = emptyTriPack()
  const topics = new Set<string>()

  const addTopic = (topicKey: string) => {
    const p = getTriPack(topicKey)
    if (!p) return
    topics.add(topicKey)
    merged = mergeTriPack(merged, p)
  }

  for (const phrase of splitSymptomPhrases(raw)) {
    const s = phrase.toLowerCase().trim()

    if (has(s, ["fever", "temperature", "feeling hot", "chills", "rigor"])) addTopic("Fever")
    if (has(s, ["headache", "migraine", "head pain", "throbbing head"])) addTopic("Headache")
    if (has(s, ["cough", "dry cough", "wet cough", "whooping", "barking cough"])) addTopic("Cough")
    if (has(s, ["sore throat", "throat pain", "painful swallow", "scratchy throat"])) addTopic("Sore throat")
    if (has(s, ["cold", "runny nose", "blocked nose", "congestion", "sneezing", "flu-like", "stuffy nose"])) addTopic("Cold / congestion")
    if (has(s, ["body pain", "muscle pain", "myalgia", "aches", "joint ache", "limb pain"])) addTopic("Body ache")
    if (has(s, ["fatigue", "tired", "exhausted", "no energy", "weakness"]) && !has(s, ["stroke", "one side", "paralysis", "slurred"]))
      addTopic("Fatigue")
    if (has(s, ["nausea", "queasy", "feel like vomiting"])) addTopic("Nausea")
    if (has(s, ["vomit", "vomiting", "threw up"])) addTopic("Vomiting")
    if (has(s, ["diarrhea", "loose stools", "loose motion", "watery stool"])) addTopic("Diarrhea")
    if (has(s, ["constipation", "hard stool", "cant pass stool", "can't pass stool"])) addTopic("Constipation")
    if (has(s, ["stomach pain", "abdominal pain", "belly pain", "cramps", "acidity", "heartburn", "gas", "bloating", "indigestion"]))
      addTopic("Stomach / digestion")
    if (has(s, ["ear pain", "ear ache", "blocked ear"])) addTopic("Ear")
    if (has(s, ["sinus", "sinusitis", "facial pressure", "post nasal"])) addTopic("Sinus")
    if (has(s, ["rash", "skin rash", "hives", "itching", "itchy", "dermatitis", "eczema"])) addTopic("Skin / rash")
    if (has(s, ["dizzy", "dizziness", "lightheaded", "vertigo"]) && !has(s, ["stroke", "slurred", "weakness one side"])) addTopic("Dizziness")
    if (has(s, ["cant sleep", "can't sleep", "insomnia", "sleepless"])) addTopic("Sleep")
    if (has(s, ["anxiety", "stressed", "stress", "panic", "worried", "nervous"]) && !has(s, ["chest pain", "cant breathe", "can't breathe"]))
      addTopic("Anxiety / stress")
    if (has(s, ["back pain", "lower back", "lumbago"])) addTopic("Back pain")
    if (has(s, ["joint pain", "arthritis", "knee pain", "swollen joint"])) addTopic("Joint pain")
    if (has(s, ["burning urine", "painful urination", "uti", "frequent urination", "urgency"])) addTopic("UTI / urine symptoms")
    if (has(s, ["eye pain", "red eye", "itchy eyes", "eye strain"])) addTopic("Eyes")
  }

  return {
    ...merged,
    matchedTopics: [...topics].sort((a, b) => a.localeCompare(b)),
  }
}

type CriticalMessages = { en: string; kn: string; hi: string }

function criticalBlock(
  base: {
    severity: Severity
    possibleConditions: string[]
    specialty: string
    urgentCare: boolean
    messages: CriticalMessages
  },
  emergencyEn: string[],
  followEn: string[],
): SymptomAnalysis {
  const homeEn =
    "Do not rely on home remedies for these warning symptoms — emergency evaluation must come first. After you are medically cleared, your doctor can suggest safe recovery steps."
  const homeKn =
    "ಈ ತುರ್ತು ಲಕ್ಷಣಗಳಿಗೆ ಮೊದಲು ಮನೆಮದ್ದು ಅವಲಂಬಿಸಬೇಡಿ — ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನ ಅಗತ್ಯ. ಸ್ಥಿರತೆ ಬಂದ ನಂತರ ವೈದ್ಯರು ಸುರಕ್ಷಿತ ಚಿಕಿತ್ಸೆ ಸಲಹೆ ನೀಡುತ್ತಾರೆ."
  const homeHi =
    "इन आपात लक्षणों में पहले घरेलू उपचार पर निर्भर न रहें — तुरंत चिकित्सा मूल्यांकन ज़रूरी। स्थिर होने के बाद डॉक्टर सुरक्षित उपाय बताएँगे।"

  const emergency: TriPack = {
    en: { solutions: emergencyEn, homeRemedies: [homeEn], followUpCare: followEn },
    kn: {
      solutions: emergencyEn,
      homeRemedies: [homeKn],
      followUpCare: followEn,
    },
    hi: {
      solutions: emergencyEn,
      homeRemedies: [homeHi],
      followUpCare: followEn,
    },
  }

  return {
    severity: base.severity,
    possibleConditions: base.possibleConditions,
    specialty: base.specialty,
    urgentCare: base.urgentCare,
    matchedTopics: ["Emergency — seek immediate medical care"],
    byLang: {
      en: langBlockFromPack(base.messages.en, {
        solutions: emergency.en.solutions,
        homeRemedies: emergency.en.homeRemedies,
        followUpCare: emergency.en.followUpCare,
      }),
      kn: langBlockFromPack(base.messages.kn, {
        solutions: emergency.kn.solutions,
        homeRemedies: emergency.kn.homeRemedies,
        followUpCare: emergency.kn.followUpCare,
      }),
      hi: langBlockFromPack(base.messages.hi, {
        solutions: emergency.hi.solutions,
        homeRemedies: emergency.hi.homeRemedies,
        followUpCare: emergency.hi.followUpCare,
      }),
    },
  }
}

export function analyzeSymptoms(raw: string): SymptomAnalysis {
  const s = raw.toLowerCase().trim()
  const hasW = (words: string[]) => has(s, words)
  const collected = collectMultiSymptomGuidance(raw)
  const collectedTri: TriPack = { en: collected.en, kn: collected.kn, hi: collected.hi }

  function mergeNonCritical(partial: {
    severity: Severity
    possibleConditions: string[]
    specialty: string
    urgentCare: boolean
    messageEn: string
    messageKn: string
    messageHi: string
    branchEn?: GuidancePack
  }): SymptomAnalysis {
    const enPack = mergeGuidancePack(partial.branchEn ?? emptyGuidancePack(), collectedTri.en)
    return {
      severity: partial.severity,
      possibleConditions: partial.possibleConditions,
      specialty: partial.specialty,
      urgentCare: partial.urgentCare,
      matchedTopics: collected.matchedTopics.length ? collected.matchedTopics : ["General"],
      byLang: {
        en: langBlockFromPack(partial.messageEn, enPack),
        kn: langBlockFromPack(partial.messageKn, collectedTri.kn),
        hi: langBlockFromPack(partial.messageHi, collectedTri.hi),
      },
    }
  }

  if (hasW(["chest pain", "chest tight", "crushing chest"]) && hasW(["sweat", "sweating", "cold sweat"])) {
    return criticalBlock(
      {
        severity: "critical",
        possibleConditions: ["Acute coronary syndrome (possible)", "Angina (possible)"],
        specialty: "Cardiologist",
        urgentCare: true,
        messages: {
          en: "Possible heart-related emergency. Seek a cardiologist or emergency department immediately. If symptoms are severe, call ambulance (112 / local EMS).",
          kn: "ಹೃದಯ ಸಂಬಂಧಿತ ತುರ್ತು ಸಾಧ್ಯ. ತಕ್ಷಣ ಕಾರ್ಡಿಯಾಲಜಿಸ್ಟ್ ಅಥವಾ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ. ತೀವ್ರವಾದರೆ ಆಂಬ್ಯುಲೆನ್ಸ್ ಕರೆಯಿರಿ.",
          hi: "संभावित हृदय आपात। तुरंत कार्डियोलॉजिस्ट या आपातकालीन विभाग जाएँ। गंभीर लक्षण हों तो एम्बुलेंस (112 / स्थानीय EMS) कॉल करें।",
        },
      },
      [
        "Call emergency services (112 / local EMS) if pain is severe, spreading, or you feel faint.",
        "Stop activity; sit or lie with head elevated; loosen tight clothing.",
        "If prescribed by your doctor for known angina, you may use nitroglycerin as directed while awaiting help — otherwise do not self-medicate.",
        "Do not drive yourself to hospital; use ambulance when in doubt.",
      ],
      ["After stabilization, follow cardiologist advice on medicines, diet, and cardiac rehab."],
    )
  }

  if (hasW(["chest pain", "left arm pain", "jaw pain"]) || hasW(["shortness of breath", "breathless", "cant breathe", "can't breathe"])) {
    return criticalBlock(
      {
        severity: "critical",
        possibleConditions: ["Cardiac event (rule-out)", "Pulmonary embolism (rare)"],
        specialty: "Cardiologist",
        urgentCare: true,
        messages: {
          en: "Serious symptoms — visit emergency care now. A cardiologist or ER evaluation is recommended.",
          kn: "ಗಂಭೀರ ಲಕ್ಷಣಗಳು — ತಕ್ಷಣ ತುರ್ತು ಚಿಕಿತ್ಸೆ ಪಡೆಯಿರಿ. ಕಾರ್ಡಿಯಾಲಜಿಸ್ಟ್ ಅಥವಾ ER ಮೌಲ್ಯಮಾಪನ ಅಗತ್ಯ.",
          hi: "गंभीर लक्षण — अभी आपात चिकित्सा लें। कार्डियोलॉजिस्ट या ईआर मूल्यांकन अनुशंसित।",
        },
      },
      [
        "Seek emergency department or call EMS immediately for ongoing chest pain, breathing difficulty, or pain radiating to arm/jaw.",
        "Stay calm; avoid eating or drinking if you may need urgent procedures.",
        "Note time symptoms started and all medicines you took today for the medical team.",
      ],
      ["Even if symptoms ease, same-day medical assessment is advised when these features occurred."],
    )
  }

  if (hasW(["stroke", "face droop", "slurred speech", "weakness one side", "paralysis"])) {
    return criticalBlock(
      {
        severity: "critical",
        possibleConditions: ["Stroke (possible)"],
        specialty: "Neurologist / Emergency",
        urgentCare: true,
        messages: {
          en: "Possible stroke — call emergency services immediately. Time-critical care is essential.",
          kn: "ಸ್ಟ್ರೋಕ್ ಸಾಧ್ಯ — ತಕ್ಷಣ ತುರ್ತು ಸೇವೆಗಳನ್ನು ಕರೆಯಿರಿ. ಸಮಯ ಪ್ರಮುಖ.",
          hi: "संभावित स्ट्रोक — तुरंत आपात सेवाएँ कॉल करें। समय अत्यंत महत्वपूर्ण है।",
        },
      },
      [
        "Remember FAST: Face droop, Arm weakness, Speech trouble — Time to call emergency.",
        "Do not give food, drink, or aspirin unless instructed by emergency services.",
        "Lay person semi-reclined if drowsy; do not leave alone until help arrives.",
      ],
      ["Stroke units can offer clot-busting or procedures only within narrow time windows — minutes matter."],
    )
  }

  if (hasW(["severe bleeding", "blood loss", "unconscious", "fainted", "fainting"])) {
    return criticalBlock(
      {
        severity: "critical",
        possibleConditions: ["Hemorrhage / shock risk", "Syncope"],
        specialty: "Emergency",
        urgentCare: true,
        messages: {
          en: "Life-threatening possible — seek emergency care and ambulance if ongoing.",
          kn: "ಜೀವಕ್ಕೆ ಅಪಾಯ ಸಾಧ್ಯ — ತುರ್ತು ಆರೈಕೆ ಮತ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್ ಪರಿಗಣಿಸಿ.",
          hi: "जीवन के लिए खतरा संभव — आपात देखभाल और एम्बुलेंस लें।",
        },
      },
      [
        "Call EMS for heavy bleeding, confusion, pale/clammy skin, or loss of consciousness.",
        "For visible external bleeding, apply firm pressure with clean cloth; keep person lying down with legs slightly raised if no spinal injury suspected.",
        "If unconscious but breathing, recovery position after training; if not breathing, start CPR if trained.",
      ],
      ["After any syncope with injury, chest pain, or first-ever episode in older adults, full medical evaluation is needed."],
    )
  }

  if (hasW(["ear pain", "ear ache", "hearing loss", "sinus"])) {
    return mergeNonCritical({
      severity: "medium",
      possibleConditions: ["Otitis media / externa (possible)", "Sinusitis (possible)"],
      specialty: "ENT specialist",
      messageEn: "Ear or sinus symptoms — an ENT specialist can examine and treat. See a doctor if fever or severe pain.",
      messageKn: "ಕಿವಿ ಅಥವಾ ಸೈನಸ್ ಲಕ್ಷಣಗಳು — ENT ತಜ್ಞರು ಪರೀಕ್ಷಿಸಬಹುದು. ಜ್ವರ ಅಥವಾ ತೀವ್ರ ನೋವಿದ್ದರೆ ವೈದ್ಯರನ್ನು ಕಾಣಿ.",
      messageHi: "कान या साइनस लक्षण — ईएनटी विशेषज्ञ जाँच कर सकते हैं। बुखार या गंभीर दर्द पर डॉक्टर देखें।",
      urgentCare: false,
      branchEn: {
        solutions: ["Avoid water in ear if tympanic membrane may be perforated; do not use ear drops unless prescribed."],
        homeRemedies: [],
        followUpCare: [],
      },
    })
  }

  if (hasW(["skin rash", "itching", "hives", "acne flare", "dermatitis"])) {
    return mergeNonCritical({
      severity: "medium",
      possibleConditions: ["Allergic rash", "Eczema / dermatitis", "Infection (if spreading)"],
      specialty: "Dermatologist",
      messageEn: "Skin symptoms — a dermatologist is ideal if rash is widespread, painful, or not improving.",
      messageKn: "ಚರ್ಮದ ಲಕ್ಷಣಗಳು — ರ್ಯಾಶ್ ವ್ಯಾಪಕವಾಗಿದ್ದರೆ ಚರ್ಮರोग ತಜ್ಞರು ಉತ್ತಮ.",
      messageHi: "त्वचा लक्षण — चकत्ता व्यापक, दर्दनाक या ठीक न हो तो त्वचा विशेषज्ञ उचित।",
      urgentCare: false,
      branchEn: {
        solutions: ["Photograph rash daily to show progression to your doctor."],
        homeRemedies: [],
        followUpCare: [],
      },
    })
  }

  if (
    hasW(["fever", "temperature", "chills", "feeling hot"]) ||
    hasW(["cough", "dry cough", "wet cough"]) ||
    hasW(["cold", "runny nose", "blocked nose", "congestion", "stuffy nose", "sneezing", "flu"]) ||
    hasW(["sore throat", "scratchy throat", "throat pain"]) ||
    (hasW(["body pain", "muscle pain", "aches", "myalgia"]) && (hasW(["fever", "cough", "cold"]) || hasW(["sore throat"])))
  ) {
    return mergeNonCritical({
      severity: "medium",
      possibleConditions: ["Viral upper respiratory infection (possible)", "Influenza-like illness (possible)"],
      specialty: "General physician",
      messageEn:
        "Your text suggests a common cold/flu-type picture when fever, cough, congestion, or throat irritation are present. Rest, fluids, and home measures below are tailored to the symptoms you typed. See a doctor if symptoms worsen or last beyond a few days.",
      messageKn:
        "ನಿಮ್ಮ ಲಕ್ಷಣಗಳು ಸಾಮಾನ್ಯ ಶೀತ/ಜ್ವರದಂತೆ ಕಾಣುತ್ತವೆ. ವಿಶ್ರಾಂತಿ, ನೀರು ಮತ್ತು ಕೆಳಗಿನ ಮನೆಮದ್ದುಗಳು ಸಹಾಯಕ. ಲಕ್ಷಣಗಳು ಹೆಚ್ಚಿದರೆ ವೈದ್ಯರನ್ನು ಕಾಣಿ.",
      messageHi:
        "आपके लक्षण सामान्य सर्दी/फ्लू जैसे लगते हैं। आराम, तरल पदार्थ और नीचे दिए घरेलू उपाय मदद कर सकते हैं। लक्षण बिगड़ें या कई दिन रहें तो डॉक्टर देखें।",
      urgentCare: false,
      branchEn: {
        solutions: [
          "Isolate or mask around vulnerable people if you have fever with cough or sore throat.",
          "Wash hands often; use tissues and bin them; ventilate rooms.",
          "Track temperature, fluid intake, and urine output daily until you feel better.",
        ],
        homeRemedies: [],
        followUpCare: [],
      },
    })
  }

  if (hasW(["nausea", "vomit", "diarrhea", "stomach pain", "abdomen"])) {
    return mergeNonCritical({
      severity: "medium",
      possibleConditions: ["Gastroenteritis", "Gastritis", "Food intolerance"],
      specialty: "General physician / Gastroenterologist if chronic",
      messageEn: "Digestive symptoms — hydrate; see a doctor if severe pain, blood in stool/vomit, or dehydration signs.",
      messageKn: "ಜೀರ್ಣಕ್ರಿಯೆ ಲಕ್ಷಣಗಳು — ನೀರು ಕುಡಿಯಿರಿ. ತೀವ್ರ ನೋವು ಅಥವಾ ರಕ್ತ ಕಂಡರೆ ವೈದ್ಯರನ್ನು ಕಾಣಿ.",
      messageHi: "पाचन लक्षण — पानी पिएँ; गंभीर दर्द, मल/उल्टी में खून या निर्जलीकरण पर डॉक्टर देखें।",
      urgentCare: false,
      branchEn: {
        solutions: ["Wash hands often to prevent spread if infection is the cause."],
        homeRemedies: [],
        followUpCare: [],
      },
    })
  }

  if (s.length < 2) {
    const enPack: SymptomLangBlock = {
      message: "Describe your symptoms in more detail for a better guide (duration, severity, other symptoms).",
      solutions: ["List when symptoms started, what makes them better/worse, medicines you take, and any allergies."],
      homeRemedies: [],
      followUpCare: ["Once you add more detail, run Analyze again for tailored steps and home care ideas."],
    }
    const knPack: SymptomLangBlock = {
      message: "ಉತ್ತಮ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ನಿಮ್ಮ ಲಕ್ಷಣಗಳನ್ನು ವಿವರವಾಗಿ ಬರೆಯಿರಿ.",
      solutions: collectedTri.kn.solutions.length ? collectedTri.kn.solutions : enPack.solutions,
      homeRemedies: collectedTri.kn.homeRemedies,
      followUpCare: collectedTri.kn.followUpCare.length ? collectedTri.kn.followUpCare : enPack.followUpCare,
    }
    const hiPack: SymptomLangBlock = {
      message: "बेहतर मार्गदर्शन के लिए लक्षण विस्तार से लिखें (अवधि, गंभीरता, अन्य लक्षण)।",
      solutions: collectedTri.hi.solutions.length ? collectedTri.hi.solutions : enPack.solutions,
      homeRemedies: collectedTri.hi.homeRemedies,
      followUpCare: collectedTri.hi.followUpCare.length ? collectedTri.hi.followUpCare : enPack.followUpCare,
    }
    return {
      severity: "low",
      possibleConditions: [],
      specialty: "General physician",
      urgentCare: false,
      matchedTopics: collected.matchedTopics,
      byLang: { en: enPack, kn: knPack, hi: hiPack },
    }
  }

  return mergeNonCritical({
    severity: "low",
    possibleConditions: ["Non-specific; monitor"],
    specialty: "General physician",
    messageEn: "Symptoms are non-specific — monitor at home. Seek care if anything becomes severe or sudden.",
    messageKn: "ಲಕ್ಷಣಗಳು ಸ್ಪಷ್ಟವಲ್ಲ — ಮನೆಯಲ್ಲಿ ಗಮನಿಸಿ. ತೀವ್ರವಾದರೆ ಚಿಕಿತ್ಸೆ ಪಡೆಯಿರಿ.",
    messageHi: "लक्षण अस्पष्ट हैं — घर पर निगरानी रखें। गंभीर या अचानक बदलाव पर चिकित्सा लें।",
    urgentCare: false,
    branchEn: {
      solutions: ["Keep a simple symptom diary (time, severity 1–10, triggers) for your next clinic visit."],
      homeRemedies: [],
      followUpCare: [],
    },
  })
}
