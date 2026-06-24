import type { ReportInsightTri, ReportItem } from "./types"

type AbnormalRow = ReportItem["abnormal"][number]

function norm(s: string) {
  return s.toLowerCase()
}

/** Guess report type from title + filename for tailored wording. */
export function detectReportCategory(title: string, fileName: string): string {
  const t = norm(`${title} ${fileName}`)
  if (t.includes("cbc") || t.includes("blood count") || t.includes("complete blood") || t.includes("hemogram"))
    return "cbc"
  if (t.includes("lft") || t.includes("liver function") || t.includes("sgpt") || t.includes("sgot") || t.includes("bilirubin"))
    return "lft"
  if (t.includes("lipid") || t.includes("cholesterol") || t.includes("ldl") || t.includes("hdl") || t.includes("triglyceride"))
    return "lipid"
  if (t.includes("thyroid") || t.includes("tsh") || t.includes("t3") || t.includes("t4"))
    return "thyroid"
  if (t.includes("hba1c") || t.includes("a1c") || t.includes("fasting glucose") || t.includes("pp sugar") || t.includes("sugar profile"))
    return "diabetes"
  if (t.includes("urine") || t.includes("urinalysis") || t.includes("culture"))
    return "urine"
  if (t.includes("x-ray") || t.includes("xray") || t.includes("ct ") || t.includes("mri") || t.includes("scan"))
    return "imaging"
  if (t.includes("ecg") || t.includes("ekg") || t.includes("echo"))
    return "cardiac"
  if (t.includes("vitamin") || t.includes("b12") || t.includes("vit d") || t.includes("vitamin d"))
    return "vitamins"
  return "general"
}

function joinHighlights(highlights: string[]) {
  return highlights.length ? highlights.join("; ") : "No short highlights were entered."
}

function joinAbnormal(abnormal: AbnormalRow[]) {
  if (!abnormal.length) return ""
  return abnormal.map((a) => `${a.label}: ${a.value} (${a.note})`).join(" | ")
}

/** Plain-language tri-lingual explanation (rule-based; not a diagnosis). */
export function buildTrilingualReportInsight(input: {
  title: string
  fileName: string
  highlights: string[]
  abnormal: AbnormalRow[]
}): ReportInsightTri {
  const title = input.title.trim() || "Medical report"
  const file = input.fileName.trim() || "uploaded file"
  const cat = detectReportCategory(title, file)
  const hl = joinHighlights(input.highlights)
  const ab = joinAbnormal(input.abnormal)
  const hasAb = input.abnormal.length > 0

  const enIntro: Record<string, string> = {
    cbc: "A CBC (complete blood count) checks red cells, white cells, and platelets. It helps screen for anemia, infection, and some blood disorders.",
    lft: "Liver function tests reflect how your liver is handling proteins, bile, and toxins. Results move with diet, medicines, alcohol, and illness.",
    lipid: "A lipid panel looks at cholesterol and triglycerides — important for heart and blood vessel risk when viewed over time with your clinician.",
    thyroid: "Thyroid tests (often TSH with T3/T4) relate to energy, weight, mood, and metabolism. Interpretation depends on symptoms and medicines.",
    diabetes: "Blood sugar and HbA1c reports show glucose control over days to months. They guide diet, activity, and medication adjustments with your doctor.",
    urine: "Urine tests can show infection, kidney stress, sugar spillover, or other issues. Many findings need confirmation with symptoms and repeat testing.",
    imaging: "Imaging reports describe structures inside the body. The radiologist’s impression is key; your doctor ties it to symptoms and examination.",
    cardiac: "ECG/Echo reports describe heart rhythm and structure. Some findings are benign variants; others need cardiology follow-up.",
    vitamins: "Vitamin levels (e.g., B12, D) help explain fatigue, bone health, or neuropathy risks. Supplements should be guided by deficiency and monitoring.",
    general:
      "This document appears to be a medical lab or imaging report. Use the highlights below as a quick map, then review every value with your treating doctor.",
  }

  const enBody = [
    `Report name: "${title}" (file: ${file}).`,
    `What you entered as key points: ${hl}`,
    hasAb
      ? `Values flagged for attention: ${ab}. Ask your doctor what these mean for you, whether to repeat tests, or change diet/medicines.`
      : "No abnormal line items were entered in the summary. Still confirm all numbers on the original report with your clinician.",
    "This explanation is educational only — it is not a diagnosis or treatment plan.",
  ].join(" ")

  const knIntro: Record<string, string> = {
    cbc: "CBC ರಕ್ತದ ಕೆಂಪು ಕಣಗಳು, ಬಿಳಿ ಕಣಗಳು ಮತ್ತು ಪ್ಲೇಟ್‌ಲೆಟ್‌ಗಳನ್ನು ಪರೀಕ್ಷಿಸುತ್ತದೆ. ರಕ್ತಹೀನತೆ, ಸೋಂಕು ಮತ್ತು ಕೆಲವು ರಕ್ತದ ಸಮಸ್ಯೆಗಳ ತಪಾಸಣೆಗೆ ಸಹಾಯಕ.",
    lft: "ಕಲೇಬರದ ಕಾರ್ಯ ಪರೀಕ್ಷೆಗಳು ಪ್ರೋಟೀನ್, ಪಿತ್ತ ಮತ್ತು ವಿಷಕಾರಿ ಪದಾರ್ಥಗಳ ನಿರ್ವಹಣೆಯನ್ನು ತೋರಿಸುತ್ತವೆ. ಆಹಾರ, ಔಷಧಿ, ಮದ್ಯ ಮತ್ತು ಅನಾರೋಗ್ಯದಿಂದ ಫಲಿತಾನಗಳು ಬದಲಾಗಬಹುದು.",
    lipid: "ಲಿಪಿಡ್ ಪ್ಯಾನೆಲ್ ಕೊಲೆಸ್ಟೆರಾಲ್ ಮತ್ತು ಟ್ರೈಗ್ಲಿಸರೈಡ್‌ಗಳನ್ನು ನೋಡುತ್ತದೆ — ವೈದ್ಯರೊಂದಿಗೆ ಕಾಲಾನುಕಾಲದಲ್ಲಿ ಹೃದಯ ಮತ್ತು ರಕ್ತನಾಳಗಳ ಅಪಾಯಕ್ಕೆ ಮುಖ್ಯ.",
    thyroid: "ಥೈರಾಯ್ಡ್ ಪರೀಕ್ಷೆಗಳು (ಸಾಮಾನ್ಯವಾಗಿ TSH, T3/T4) ಉರ್ಜೆ, ತೂಕ, ಮನೋಭಾವ ಮತ್ತು ಮೆಟಾಬಾಲಿಸಮ್‌ಗೆ ಸಂಬಂಧಿಸಿವೆ. ಲಕ್ಷಣಗಳು ಮತ್ತು ಔಷಧಿಗಳೊಂದಿಗೆ ವ್ಯಾಖ್ಯಾನ.",
    diabetes: "ರಕ್ತದ ಸಕ್ಕರೆ ಮತ್ತು HbA1c ವರದಿಗಳು ದಿನಗಳಿಂದ ತಿಂಗಳವರೆಗೆ ಗ್ಲೂಕೋಸ್ ನಿಯಂತ್ರಣವನ್ನು ತೋರಿಸುತ್ತವೆ. ವೈದ್ಯರೊಂದಿಗೆ ಆಹಾರ, ಚಟುವಟಿಕೆ ಮತ್ತು ಔಷಧಿ ಹೊಂದಾಣಿಕೆ.",
    urine: "ಮೂತ್ರ ಪರೀಕ್ಷೆಗಳು ಸೋಂಕು, ಮೂತ್ರಪಿಂಡದ ಒತ್ತಡ, ಸಕ್ಕರೆ ಚೆಲ್ಲಾಟ ಅಥವಾ ಇತರ ಸಮಸ್ಯೆಗಳನ್ನು ತೋರಿಸಬಹುದು. ಅನೇಕ ಫಲಿತಾನಗಳಿಗೆ ಲಕ್ಷಣಗಳು ಮತ್ತು ಪುನರಾವೃತ್ತ ಪರೀಕ್ಷೆ ಬೇಕು.",
    imaging: "ಚಿತ್ರಣ ವರದಿಗಳು ದೇಹದ ಒಳರಚನೆಯನ್ನು ವಿವರಿಸುತ್ತವೆ. ರೇಡಿಯಾಲಜಿಸ್ಟ್ ಅಭಿಪ್ರಾಯ ಮುಖ್ಯ; ವೈದ್ಯರು ಲಕ್ಷಣಗಳೊಂದಿಗೆ ಜೋಡಿಸುತ್ತಾರೆ.",
    cardiac: "ECG/Echo ವರದಿಗಳು ಹೃದಯ ಲಯ ಮತ್ತು ರಚನೆಯನ್ನು ವಿವರಿಸುತ್ತವೆ. ಕೆಲವು ಶುದ್ಧ ರೂಪಾಂತರಗಳು; ಇತರೆ ಕಾರ್ಡಿಯಾಲಜಿ ಫಾಲೋ-ಅಪ್ ಬೇಕು.",
    vitamins: "ವಿಟಮಿನ್ ಮಟ್ಟಗಳು (ಉದಾ. B12, D) ದಣಿವು, ಎಲುಬಿನ ಆರೋಗ್ಯ ಅಥವಾ ನರದ ಅಪಾಯಗಳನ್ನು ವಿವರಿಸಲು ಸಹಾಯ. ಕೊರತೆ ಮತ್ತು ಮೇಲ್ವಿಚಾರಣೆಯೊಂದಿಗೆ ಪೂರಕಗಳು.",
    general:
      "ಈ ದಾಖಲೆ ವೈದ್ಯಕೀಯ ಪ್ರಯೋಗಾಲಯ ಅಥವಾ ಚಿತ್ರಣ ವರದಿಯಂತೆ ಕಾಣುತ್ತದೆ. ಕೆಳಗಿನ ಮುಖ್ಯಾಂಶಗಳನ್ನು ನಕ್ಷೆಯಂತೆ ಬಳಸಿ, ನಂತರ ಮೂಲ ವರದಿಯ ಪ್ರತಿ ಮೌಲ್ಯವನ್ನು ನಿಮ್ಮ ವೈದ್ಯರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.",
  }

  const knBody = [
    `ವರದಿಯ ಹೆಸರು: "${title}" (ಕಡತ: ${file}).`,
    `ನೀವು ನಮೂದಿಸಿದ ಮುಖ್ಯಾಂಶಗಳು: ${hl}`,
    hasAb
      ? `ಗಮನಕ್ಕೆ ತರಲಾದ ಮೌಲ್ಯಗಳು: ${ab}. ಇವು ನಿಮಗೆ ಏನು ಅರ್ಥ, ಪರೀಕ್ಷೆ ಪುನರಾವೃತ್ತಿ ಅಥವಾ ಆಹಾರ/ಔಷಧಿ ಬದಲಾವಣೆ ಬೇಕೇ ಎಂದು ವೈದ್ಯರನ್ನು ಕೇಳಿ.`
      : "ಸಾರಾಂಶದಲ್ಲಿ ಅಸಾಮಾನ್ಯ ಸಾಲುಗಳು ನಮೂದಾಗಿಲ್ಲ. ಮೂಲ ವರದಿಯ ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳನ್ನು ವೈದ್ಯರೊಂದಿಗೆ ದೃಢೀಕರಿಸಿ.",
    "ಈ ವಿವರಣೆ ಕೇವಲ ಶೈಕ್ಷಣಿಕ — ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸಾ ಯೋಜನೆ ಅಲ್ಲ.",
  ].join(" ")

  const hiIntro: Record<string, string> = {
    cbc: "CBC (पूर्ण रक्त गणना) लाल कोशिकाएँ, सफेद कोशिकाएँ और प्लेटलेट्स जाँचता है। एनीमिया, संक्रमण और कुछ रक्त विकारों की जाँच में मदद करता है।",
    lft: "यकृत कार्य परीक्षण प्रोटीन, पित्त और विषाक्त पदार्थों के प्रबंधन को दर्शाते हैं। भोजन, दवाएँ, शराब और बीमारी से परिणाम बदल सकते हैं।",
    lipid: "लिपिड पैनल कोलेस्टेरॉल और ट्राइग्लिसराइड देखता है — समय के साथ चिकित्सक के साथ दिल और नसों के जोखिम के लिए महत्वपूर्ण।",
    thyroid: "थायरॉइड टेस्ट (अक्सर TSH, T3/T4) ऊर्जा, वजन, मनोदशा और मेटाबॉलिज़म से जुड़े हैं। व्याख्या लक्षणों और दवाओं पर निर्भर करती है।",
    diabetes: "रक्त शर्करा और HbA1c रिपोर्ट दिनों से महीनों तक ग्लूकोज नियंत्रण दिखाती हैं। चिकित्सक के साथ आहार, गतिविधि और दवा समायोजन।",
    urine: "मूत्र परीक्षण संक्रमण, गुर्दे पर दबाव, शर्करा बहना या अन्य समस्याएँ दिखा सकती हैं। कई निष्कर्षों की लक्षणों और दोहराई जाँच से पुष्टि चाहिए।",
    imaging: "इमेजिंग रिपोर्ट शरीर की संरचनाओं का वर्णन करती हैं। रेडियोलॉजिस्ट की राय मुख्य है; चिकित्सक लक्षणों से जोड़ते हैं।",
    cardiac: "ECG/Echo रिपोर्ट हृदय लय और संरचना बताती हैं। कुछ सामान्य भिन्नता; अन्य के लिए कार्डियोलॉजी फॉलो-अप।",
    vitamins: "विटामिन स्तर (जैसे B12, D) थकान, हड्डी स्वास्थ्य या नस संबंधी जोखिम समझने में मदद। कमी और निगरानी से सप्लीमेंट।",
    general:
      "यह दस्तावेज़ चिकित्सा प्रयोगशाला या इमेजिंग रिपोर्ट जैसा लगता है। नीचे दिए मुख्य बिंदुओं का उपयोग मानचित्र के रूप में करें, फिर मूल रिपोर्ट की हर संख्या चिकित्सक से जाँचें।",
  }

  const hiBody = [
    `रिपोर्ट का नाम: "${title}" (फ़ाइल: ${file}).`,
    `आपके दर्ज किए मुख्य बिंदु: ${hl}`,
    hasAb
      ? `ध्यान देने योग्य मान: ${ab}. पूछें कि ये आपके लिए क्या मतलब हैं, जाँच दोहरानी है या आहार/दवा बदलनी है।`
      : "सारांश में असामान्य पंक्तियाँ दर्ज नहीं हैं। फिर भी मूल रिपोर्ट की सभी संख्याएँ चिकित्सक से पुष्टि करें।",
    "यह व्याख्या केवल शैक्षिक है — निदान या उपचार योजना नहीं है।",
  ].join(" ")

  return {
    en: `${enIntro[cat]} ${enBody}`,
    kn: `${knIntro[cat]} ${knBody}`,
    hi: `${hiIntro[cat]} ${hiBody}`,
  }
}
