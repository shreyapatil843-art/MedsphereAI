import type { GuidancePack, TriPack } from "./symptomI18n"

function t(en: GuidancePack, kn: GuidancePack, hi: GuidancePack): TriPack {
  return { en, kn, hi }
}

/** Trilingual symptom packs (English / Kannada / Hindi) for AI symptom matcher */
export const TRI_TOPIC_PACKS: Record<string, TriPack> = {
  Fever: t(
    {
      solutions: [
        "Rest in a cool, ventilated room and track temperature every 4–6 hours if you have a thermometer.",
        "Drink water, oral rehydration solution (ORS), or clear soups to prevent dehydration.",
        "Use paracetamol (acetaminophen) only as per pack instructions or your doctor’s advice; avoid double-dosing with combination cold medicines.",
        "Alternate between rest and very light movement (short walks indoors) if you feel steady on your feet.",
      ],
      homeRemedies: [
        "Lukewarm sponging on forehead, neck, and armpits can improve comfort (avoid ice-cold baths).",
        "Light meals: rice, toast, banana, and dal — easy on the stomach.",
        "Turmeric milk (haldi doodh) or warm tulsi-ginger tea are traditional comfort drinks for many people (skip if they worsen reflux).",
        "Bel (wood apple) or diluted nimbu pani with salt and sugar can help replace salts when fever causes sweating.",
        "Wear light cotton clothes; avoid bundling too heavily so heat can escape naturally.",
      ],
      followUpCare: [
        "See a doctor urgently if fever is very high, lasts more than 3 days, you feel confused, have a stiff neck, rash with fever, or trouble breathing.",
      ],
    },
    {
      solutions: [
        "ತಂಪಾದ, ಗಾಳಿಯಾಟದ ಕೋಣೆಯಲ್ಲಿ ವಿಶ್ರಾಂತಿ; ಥರ್ಮೋಮೀಟರ್ ಇದ್ದರೆ ಪ್ರತಿ 4–6 ಗಂಟೆಗೆ ಜ್ವರವನ್ನು ದಾಖಲಿಸಿ.",
        "ನೀರು, ORS ಅಥವಾ ಸೂಪ್ ಕುಡಿಯುವುದರಿಂದ ನೀರಸ್ರವಣ ತಡೆಯಿರಿ.",
        "ಪ್ಯಾರಾಸಿಟಮಾಲ್ ಔಷಧಿ ಲೇಬಲ್/ವೈದ್ಯರ ಸಲಹೆ ಪ್ರಕಾರ ಮಾತ್ರ; ಕಾಂಬಿನೇಷನ್ ಕೋಲ್ಡ್ ಮೆಡಿಸಿನ್‌ನಲ್ಲಿ ಡಬಲ್ ಡೋಸ್ ತಪ್ಪಿಸಿ.",
        "ಸ್ಥಿರವಾಗಿದ್ದರೆ ಒಳಾಂಗಣದಲ್ಲಿ ತುಂಬಾ ಹल्कೆ ನಡಿಗೆ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಬದಲಾಯಿಸಿ.",
      ],
      homeRemedies: [
        "ಹಣೆ, ಕುತ್ತಿಗೆ, ಕಂಕುಳಿಗೆ ಬೆಚ್ಚಗಿನ ಸ್ಪಾಂಜ್ (ಅತಿಯಾದ ಐಸ್ ಸ್ನಾನ ಬೇಡ).",
        "ಸುಲಭ ಆಹಾರ: ಅನ್ನ, ಟೋಸ್ಟ್, ಬಾಳೆಹಣ್ಣು, ಬೇಳೆ ಪಾಕ.",
        "ಹಲ್ದಿ ಹಾಲು ಅಥವಾ ತುಳಸಿ-ಶುಂಠಿ ಚಹಾ ಸಾಂಪ್ರದಾಯಿಕ ಸಹಾಯ (ಅಮ್ಲತೆ ಹೆಚ್ಚಿದರೆ ಬೇಡ).",
        "ಬೆಲ್ ಅಥವಾ ನಿಂಬು ಪಾನಕದೊಂದಿಗೆ ಉಪ್ಪು-ಸಕ್ಕರೆ ಲವಣ ಪುನಃಸ್ಥಾಪನೆಗೆ.",
        "ತೆಳು ಹತ್ತಿ ಬಟ್ಟೆ; ಅತಿಯಾಗಿ ಮುಚ್ಚಿಕೊಳ್ಳಬೇಡಿ.",
      ],
      followUpCare: [
        "ಅತಿ ಹೆಚ್ಚು ಜ್ವರ, 3 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು, ಗೊಂದಲು, ಕಠಿನ ಕುತ್ತಿಗೆ, ಜ್ವರದೊಂದಿಗೆ ರ್ಯಾಶ್, ಉಸಿರಾಟ ತೊಂದರೆ ಇದ್ದರೆ ತಕ್ಷಣ ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "हवादार ठंडे कमरे में आराम करें; थर्मामीटर हो तो हर 4–6 घंटे बुखार नोट करें।",
        "पानी, ORS या हल्का सूप पिएँ — निर्जलीकरण से बचें।",
        "पैरासिटामोल केवल पैक/डॉक्टर के अनुसार; कोल्ड कॉम्बो दवाओं में डबल डोज न लें।",
        "स्थिर महसूस हो तो हल्की चहलकदमी और आराम बारी-बारी करें।",
      ],
      homeRemedies: [
        "माथे, गर्दन, बगल पर हल्का गुनगुना स्पंज (बर्फ़ीला नहाना नहीं)।",
        "हल्का खाना: चावल, टोस्ट, केला, दाल।",
        "हल्दी दूध या तुलसी-अदरक काढ़ा — पारंपरिक सुविधा (अम्लता बढ़े तो न करें)।",
        "नींबू पानी + नमक-चीनी से लवण बहाली।",
        "पतले कॉटन कपड़े; अत्यधिक ओढ़ना नहीं।",
      ],
      followUpCare: [
        "बहुत तेज़ बुखार, 3 दिन से अधिक, भ्रम, अकड़ी गर्दन, बुखार के साथ चकत्ते, साँस लेने में दिक्कत — तुरंत डॉक्टर/आपातकाल।",
      ],
    },
  ),

  Headache: t(
    {
      solutions: [
        "Reduce screen time; take breaks every 20 minutes if you work on a computer.",
        "Ensure regular sleep and meals — skipping meals often triggers headaches.",
        "Check blood pressure at home if you have a cuff, especially if headaches are new after age 50.",
      ],
      homeRemedies: [
        "Rest in a dark, quiet room; a cool cloth on the forehead or temples can help tension-type pain.",
        "Gentle neck stretches and shoulder rolls; check posture and hydration.",
        "Caffeine in small amounts sometimes helps early migraine for some people — avoid excess.",
        "Peppermint or eucalyptus oil dabbed on temples (diluted) helps some people — patch-test first on skin.",
      ],
      followUpCare: [
        "Seek emergency care for sudden worst-ever headache, headache with fever and stiff neck, weakness, slurred speech, or after head injury.",
      ],
    },
    {
      solutions: [
        "ಕಂಪ್ಯೂಟರ್ ಕೆಲಸದಲ್ಲಿ 20 ನಿಮಿಷಕ್ಕೊಮ್ಮೆ ವಿರಾಮ; ಸ್ಕ್ರೀನ್ ಸಮಯ ಕಡಿಮೆ ಮಾಡಿ.",
        "ನಿದ್ರೆ ಮತ್ತು ಆಹಾರ ನಿಯಮಿತ; ಊಟ ಬಿಟ್ಟರೆ ತಲೆನೋವು ಹೆಚ್ಚಾಗಬಹುದು.",
        "50 ವರ್ಷದ ನಂತರ ಹೊಸ ತಲೆನೋವಿದ್ದರೆ ಮನೆಯಲ್ಲಿ ರಕ್ತದೊತ್ತಡ ಪರೀಕ್ಷಿಸಿ.",
      ],
      homeRemedies: [
        "ಕತ್ತಲು, ಶಾಂತ ಕೋಣೆ; ಹಣೆ/ಕೆನ್ನೆಗಳ ಮೇಲೆ ತಂಪಾದ ಒರಸು.",
        "ಕುತ್ತಿಗೆ ವ್ಯಾಯಾಮ, ಹೆಗಲು ಚಲನೆ; ನೀರು ಮತ್ತು ಕುರ್ಚಿ ಭಂಗಿ.",
        "ಸಣ್ಣ ಪ್ರಮಾಣ ಕೆಫೀನ್ ಕೆಲವರಿಗೆ ಸಹಾಯ; ಅತಿಯಾಗಿ ಬೇಡ.",
        "ಪೆಪ್ಪರ್‌ಮಿಂಟ್/ಯೂಕಲಿಪ್ಟಸ್ ತೈಲ (ಕರಗಿಸಿ) — ಮೊದಲು ಚರ್ಮ ಪರೀಕ್ಷೆ.",
      ],
      followUpCare: [
        "ಅಕಸ್ಮಾತ್ ತೀವ್ರ ತಲೆನೋವು, ಜ್ವರ+ಕಠಿನ ಕುತ್ತಿಗೆ, ದುರ್ಬಲ್ಯ, ಅಸ್ಪಷ್ಟ ಭಾಷೆ, ತಲೆಗೆ ಪೆಟ್ಟು — ತುರ್ತು ಆರೈಕೆ.",
      ],
    },
    {
      solutions: [
        "स्क्रीन समय कम करें; हर 20 मिनट ब्रेक लें।",
        "नियमित नींद और भोजन; भूखे रहने से सिरदर्द बढ़ सकता है।",
        "50 वर्ष के बाद नया सिरदर्द हो तो घर पर बीपी जाँच करें।",
      ],
      homeRemedies: [
        "अँधेरा शांत कमरा; माथे/कनपटी पर ठंडा कपड़ा।",
        "गर्दन हलचल, कंधे घुमाव; पानी और बैठने की मुद्रा।",
        "थोड़ा कैफीन कुछ लोगों को राहत; अधिक नहीं।",
        "पेपरमिंट/यूकेलिप्टस तेल (पतला) — पहले पैच-टेस्ट।",
      ],
      followUpCare: [
        "अचानक सबसे बुरा सिरदर्द, बुखार+अकड़ी गर्दन, कमजोरी, अस्पष्ट बोली, चोट — तुरंत इमरजेंसी।",
      ],
    },
  ),

  Cough: t(
    {
      solutions: [
        "Use a humidifier or breathe steam from warm (not boiling) water to soothe airways.",
        "Honey (for adults and children over 1 year) may reduce cough frequency at night — 1 tsp plain or in warm water.",
      ],
      homeRemedies: [
        "Warm water with honey and lemon; ginger-tulsi decoction (kadha) is a common home comfort drink.",
        "Salt-water gargle if throat is irritated with cough.",
        "Sleep slightly propped up on an extra pillow to reduce post-nasal drip cough.",
      ],
      followUpCare: [
        "See a doctor if cough lasts more than 2–3 weeks, you cough up blood, have high fever, chest pain, or weight loss.",
      ],
    },
    {
      solutions: [
        "ಹ್ಯುಮಿಡಿಫೈಯರ್ ಅಥವಾ ಬೆಚ್ಚಗಿನ (ಕುದಿಯದ) ನೀರಿನ ಆವಿ ಉಸಿರಾಟ ಮಾರ್ಗಕ್ಕೆ ಸಹಾಯ.",
        "1 ವರ್ಷಕ್ಕಿಂತ ಮೇಲ್ಪಡುವವರಿಗೆ ರಾತ್ರಿ ತೇನೆ 1 ಚಮಚ — ಬೆಚ್ಚಗಿನ ನೀರಿನೊಂದಿಗೆ.",
      ],
      homeRemedies: [
        "ತೇನೆ-ನಿಂಬು ಬೆಚ್ಚಗಿನ ನೀರು; ಶುಂಠಿ-ತುಳಸಿ ಕಢಾ.",
        "ಉಪ್ಪು ನೀರಿನ ಗಾರ್ಗಲ್ ಗಂಟಲು ಚುಚ್ಚಿದರೆ.",
        "ಹೆಚ್ಚುವ ಪಿಲೋನಿಂದ ನಿದ್ರೆ — ಪೋಸ್ಟ್-ನಾಸಲ್ ಡ್ರಿಪ್ ಕಡಿಮೆ.",
      ],
      followUpCare: [
        "2–3 ವಾರಗಳಿಗಿಂತ ಹೆಚ್ಚು ಕೇಳುವಿಕೆ, ರಕ್ತ, ಹೆಚ್ಚು ಜ್ವರ, ಎದೆ ನೋವು, ತೂಕ ಕಳೆದರೆ ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "ह्यूमिडिफायर या गुनगुने (उबलते नहीं) पानी की भाप लें।",
        "1 वर्ष से ऊपर के लिए रात में शहद 1 चम्मच — गुनगुने पानी में।",
      ],
      homeRemedies: [
        "शहद-नींबू गर्म पानी; अदरक-तुलसी काढ़ा।",
        "नमक के गरारे अगर गला खरखराए।",
        "सिर को थोड़ा उठाकर सोएँ — पोस्ट-नैज़ल ड्रिप कम करने को।",
      ],
      followUpCare: [
        "2–3 सप्ताह से अधिक खाँसी, खून, तेज़ बुखार, छाती दर्द, वज़न घटे — डॉक्टर।",
      ],
    },
  ),

  "Sore throat": t(
    {
      solutions: [
        "Gargle warm salt water 3–4 times daily (½ tsp salt in a cup of warm water).",
        "Throat lozenges or sprays from pharmacy as directed; avoid smoking and second-hand smoke.",
      ],
      homeRemedies: [
        "Warm turmeric-salt gargle; honey-lemon warm water sips.",
        "Soft foods: khichdi, yogurt, mashed banana; avoid very spicy or acidic foods until better.",
      ],
      followUpCare: [
        "Doctor visit if severe pain, drooling, muffled voice, neck swelling, or fever beyond 48 hours.",
      ],
    },
    {
      solutions: [
        "ದಿನಕ್ಕೆ 3–4 ಬಾರಿ ಬೆಚ್ಚಗಿನ ಉಪ್ಪು ನೀರಿನ ಗಾರ್ಗಲ್ (ಕಪ್ಗೆ ಅರ್ಧ ಚಮಚ ಉಪ್ಪು).",
        "ಫಾರ್ಮಸಿಯಿಂದ ಲೋಜೆಂಜ್/ಸ್ಪ್ರೇ; ಧೂಮಪಾನ ತಪ್ಪಿಸಿ.",
      ],
      homeRemedies: [
        "ಹಲ್ದಿ-ಉಪ್ಪು ಗಾರ್ಗಲ್; ತೇನೆ-ನಿಂಬು ಬೆಚ್ಚಗಿನ ನೀರು.",
        "ಮೃದು ಆಹಾರ: ಖಿಚಡಿ, ಮೊಸರು, ಬಾಳೆಹಣ್ಣು; ತೀವ್ರ ಮಸಾಲೆ/ಅಮ್ಲ ತಪ್ಪಿಸಿ.",
      ],
      followUpCare: [
        "ತೀವ್ರ ನೋವು, ಲಾಲೆ, ಮಂದ ಧ್ವನಿ, ಕುತ್ತಿಗೆ ಸುಜ್ಜು, 48 ಗಂಟೆಗಿಂತ ಜ್ವರ — ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "दिन में 3–4 बार गुनगुना नमकीन गरारा (आधा चम्मच नमक प्रति कप)।",
        "फार्मेसी से लोज़ेंज/स्प्रे; धूम्रपान से बचें।",
      ],
      homeRemedies: [
        "हल्दी-नमक गरारा; शहद-नींबू गर्म पानी।",
        "नरम खाना: खिचड़ी, दही, केला; तीखा/खट्टा कम करें।",
      ],
      followUpCare: [
        "गंभीर दर्द, लार, धुंधली आवाज़, गर्दन सूजन, 48 घंटे से अधिक बुखार — डॉक्टर।",
      ],
    },
  ),

  "Cold / congestion": t(
    {
      solutions: [
        "Saline nasal rinse or spray can clear mucus; blow nose gently one nostril at a time.",
        "Rest and fluids; vitamin C–rich foods (citrus, amla) support general wellness.",
      ],
      homeRemedies: [
        "Steam inhalation with plain water or a drop of eucalyptus oil (if not allergic) for 5–10 minutes, 2–3 times a day.",
        "Warm chicken or vegetable soup; ginger-tulsi tea.",
        "Elevate head while sleeping to ease nasal blockage.",
      ],
      followUpCare: [
        "See a doctor if symptoms worsen after 5–7 days, you have ear pain, facial pain, or green foul discharge with high fever.",
      ],
    },
    {
      solutions: [
        "ಸಲೈನ್ ನಾಸಲ್ ರಿನ್ಸ್/ಸ್ಪ್ರೇ; ಒಂದೊಂದು ನಾಸಿಕೆಯಿಂದ ಮೃದುವಾಗಿ ಊದಿ.",
        "ವಿಶ್ರಾಂತಿ, ದ್ರವಗಳು; ಆಮ್ಲೆ, ಸಿಟ್ರಸ್ ಸೇವನೆ.",
      ],
      homeRemedies: [
        "ಆವಿ ಉಚ್ಛ್ವಾಸ (ಯೂಕಲಿಪ್ಟಸ್ ಒಂದು ಬಿಂದು ಅಲರ್ಜಿ ಇಲ್ಲದಿದ್ದರೆ) ದಿನಕ್ಕೆ 2–3 ಬಾರಿ.",
        "ಬೆಚ್ಚಗಿನ ಸೂಪ್; ಶುಂಠಿ-ತುಳಸಿ ಚಹಾ.",
        "ನಿದ್ರೆಯಲ್ಲಿ ತಲೆ ಎತ್ತರ — ಮೂಗು ತಡೆಗೆ.",
      ],
      followUpCare: [
        "5–7 ದಿನಗಳ ನಂತರ ಹೆಚ್ಚಾದರೆ, ಕಿವಿ/ಮುಖ ನೋವು, ಹಸಿರು ದುರ್ವಾಸನೆಯ ಸ್ರಾವ+ಜ್ವರ — ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "सलाइन नाक धोना/स्प्रे; एक-एक नथुने से हल्के फूँकें।",
        "आराम और तरल पदार्थ; आंवला, संतरे आदि।",
      ],
      homeRemedies: [
        "भाप लें (यूकेलिप्टस एक बूँद अगर एलर्जी न हो) दिन में 2–3 बार।",
        "गर्म सूप; अदरक-तुलसी चाय।",
        "सिर थोड़ा उठाकर सोएँ।",
      ],
      followUpCare: [
        "5–7 दिन बाद बिगड़े, कान/चेहरे दर्द, हरी बदबूदार निकासी+बुखार — डॉक्टर।",
      ],
    },
  ),

  "Body ache": t(
    {
      solutions: [
        "Light stretching, warm shower, and gentle movement — avoid heavy gym until acute pain settles.",
        "Paracetamol or ibuprofen only if suitable for you and as per label or doctor advice.",
      ],
      homeRemedies: [
        "Warm compress or heating pad on sore muscles for 15 minutes (not on broken skin).",
        "Turmeric in warm milk (anti-inflammatory tradition); magnesium-rich foods like nuts and greens.",
        "Epsom salt soak for feet or bath if you have no contraindications.",
      ],
      followUpCare: [
        "Medical review if pain is severe, one-sided, after injury, or with fever and rash.",
      ],
    },
    {
      solutions: [
        "ಸೌಮ್ಯ ತಂದನ, ಬೆಚ್ಚಗಿನ ಸ್ನಾನ; ತೀವ್ರ ನೋವು ಇಳಿಯುವವರೆಗೆ ಭಾರಿ ಜಿಮ್ ಬೇಡ.",
        "ಪ್ಯಾರಾಸಿಟಮಾಲ್/ಐಬುಪ್ರೋಫೆನ್ ಲೇಬಲ್/ವೈದ್ಯರ ಪ್ರಕಾರ ಮಾತ್ರ.",
      ],
      homeRemedies: [
        "ನೋವಿನ ಸ್ನಾಯುಗಳ ಮೇಲೆ 15 ನಿಮಿಷ ಬೆಚ್ಚಗಿನ ಒತ್ತಡ (ಹರಿದ ಚರ್ಮದ ಮೇಲೆ ಬೇಡ).",
        "ಬೆಚ್ಚಗಿನ ಹಾಲಿನಲ್ಲಿ ಹಲ್ದಿ; ಕಾಯಿ, ಎಲೆಗಳು.",
        "ಎಪ್ಸಮ್ ಲವಣ ಅಡಿಗೆ — ವಿರೋಧಾಭಾಸ ಇಲ್ಲದಿದ್ದರೆ.",
      ],
      followUpCare: [
        "ತೀವ್ರ, ಒಂದು ಬದಿ, ಗಾಯ, ಜ್ವರ+ರ್ಯಾಶ್ — ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "हल्का खिंचाव, गुनगुना नहाना; तेज़ दर्द रहते भारी जिम नहीं।",
        "पैरासिटामोल/इबुप्रोफेन केवल लेबल/डॉक्टर के अनुसार।",
      ],
      homeRemedies: [
        "दुखती मांसपेशियों पर 15 मिनट गर्म सिकाई (घाव पर नहीं)।",
        "गर्म दूध में हल्दी; मेवे, हरी सब्ज़ियाँ।",
        "एप्सम नमक पैरों के लिए — विरोध न हो तो।",
      ],
      followUpCare: [
        "गंभीर, एक तरफ़ा, चोट, बुखार+चकत्ते — चिकित्सक।",
      ],
    },
  ),

  Fatigue: t(
    {
      solutions: [
        "Prioritize 7–9 hours sleep; keep a regular wake time even on weekends.",
        "Balanced meals with iron and B12 sources (leafy greens, lentils, eggs if you eat them).",
      ],
      homeRemedies: [
        "Short daytime walks in daylight; limit caffeine after 2 p.m.",
        "Relaxation: deep breathing 5 minutes, 3 times daily.",
      ],
      followUpCare: [
        "Blood tests and doctor visit if fatigue is new, severe, or lasts weeks without clear cause.",
      ],
    },
    {
      solutions: [
        "7–9 ಗಂಟೆ ನಿದ್ರೆ; ವಾರಾಂತ್ಯದಲ್ಲೂ ಎಚ್ಚರ ಸಮಯ ನಿಯಮಿತ.",
        "ಲೋಹ, ಬಿ12 ಯುಕ್ತ ಆಹಾರ: ಎಲೆಗಳು, ಬೇಳೆ, ಮೊಟ್ಟೆ (ಆಹಾರ ಪದ್ಧತಿಗೆ ಅನುಗುಣ).",
      ],
      homeRemedies: [
        "ಹಗಲಿನ ಬೆಳಕಿನಲ್ಲಿ ಚಿಕ್ಕ ನಡಿಗೆಗಳು; ಮಧ್ಯಾಹ್ನ 2 ನಂತರ ಕೆಫೀನ್ ಕಡಿಮೆ.",
        "ಆಳವಾದ ಉಸಿರಾಟ 5 ನಿಮಿಷ, ದಿನಕ್ಕೆ 3 ಬಾರಿ.",
      ],
      followUpCare: [
        "ಹೊಸ, ತೀವ್ರ, ವಾರಗಳ ಕಾಲ ಅಸ್ಪಷ್ಟ ಕಾರಣ — ರಕ್ತ ಪರೀಕ್ಷೆ ಮತ್ತು ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "7–9 घंटे नींद; सप्ताहांत पर भी जागने का समय नियमित।",
        "आयरन और B12: हरी सब्ज़ियाँ, दाल, अंडा (यदि खाते हों)।",
      ],
      homeRemedies: [
        "दिन में धूप में छोटी सैर; दोपहर 2 बजे के बाद कैफीन कम।",
        "गहरी साँस 5 मिनट, दिन में 3 बार।",
      ],
      followUpCare: [
        "नया, गंभीर, हफ्तों तक बिना कारण थकान — रक्त जाँच और डॉक्टर।",
      ],
    },
  ),

  Nausea: t(
    {
      solutions: [
        "Take small sips of ORS, water, or clear soup every few minutes instead of large drinks.",
        "Eat bland foods (toast, rice, banana) once nausea eases slightly.",
      ],
      homeRemedies: [
        "Ginger tea, ginger candy, or dry crackers (many people find these soothing).",
        "Peppermint tea; wrist acupressure bands may help mild motion-related nausea.",
      ],
      followUpCare: [
        "Seek care if you cannot keep fluids down for 8–12 hours, see blood, or have severe abdominal pain.",
      ],
    },
    {
      solutions: [
        "ಪ್ರತಿ ಕೆಲವು ನಿಮಿಷಕ್ಕೆ ಸಣ್ಣ ಸಿಪ್ಪು ORS/ನೀರು/ಸೂಪ್; ದೊಡ್ಡ ಗ್ಲಾಸ್ ಬೇಡ.",
        "ವಾಕರಿಕೆ ಕಡಿಮೆಯಾದ ನಂತರ ಮೃದು ಆಹಾರ.",
      ],
      homeRemedies: [
        "ಶುಂಠಿ ಚಹಾ, ಶುಂಠಿ ಕ್ಯಾಂಡಿ, ಒಣ ಕ್ರ್ಯಾಕರ್‌ಗಳು.",
        "ಪೆಪ್ಪರ್‌ಮಿಂಟ್ ಚಹಾ; ಮೋಶನ್ ಅಸ್ವಸ್ಥತೆಗೆ ಕೈಪಟ್ಟಿ ಬ್ಯಾಂಡ್.",
      ],
      followUpCare: [
        "8–12 ಗಂಟೆ ದ್ರವ ನಿಲ್ಲಿಸಲಾಗದಿದ್ದರೆ, ರಕ್ತ, ತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು — ಆರೈಕೆ.",
      ],
    },
    {
      solutions: [
        "हर कुछ मिनट छोटे घूँट ORS/पानी/सूप; एक साथ बहुत न पिएँ।",
        "जी मिचलाने में कमी हो तो हल्का खाना।",
      ],
      homeRemedies: [
        "अदरक चाय, अदरक कैंडी, सूखे क्रैकर।",
        "पुदीना चाय; कलाई बैंड हल्के मोशन में मदद।",
      ],
      followUpCare: [
        "8–12 घंटे तक तरल न रुके, खून, तेज़ पेट दर्द — चिकित्सा।",
      ],
    },
  ),

  Vomiting: t(
    {
      solutions: [
        "Pause solid food for a few hours; restart with sips of ORS or diluted juice.",
        "Brush teeth and rinse mouth after vomiting to protect enamel (avoid brushing immediately).",
      ],
      homeRemedies: [
        "Ice chips or frozen ORS cubes to suck slowly.",
        "Once settled: rice water (ganji), banana, dry toast.",
      ],
      followUpCare: [
        "Urgent care if repeated vomiting with dehydration (very dry mouth, no urine 8+ hours), green bile, or head injury.",
      ],
    },
    {
      solutions: [
        "ಕೆಲವು ಗಂಟೆಗಳ ಕಠಿಣ ಆಹಾರ ನಿಲ್ಲಿಸಿ; ORS/ಜ್ಯೂಸ್ ಸಿಪ್ಪುಗಳಿಂದ ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.",
        "ವಾಂತಿಯ ನಂತರ ಬ್ರಶ್ ಮತ್ತು ಕುಡಿಕೆ ತೊಳೆತ — ತಕ್ಷಣ ಬ್ರಶ್ ಬೇಡ.",
      ],
      homeRemedies: [
        "ಐಸ್ ಚಿಪ್ಸ್ ಅಥವಾ ಫ್ರೋಜನ್ ORS ಗೋಳಿಗಳು.",
        "ಸ್ಥಿರವಾದ ನಂತರ ಅನ್ನದ ನೀರು, ಬಾಳೆಹಣ್ಣು, ಒಣ ಟೋಸ್ಟ್.",
      ],
      followUpCare: [
        "ನಿರ್ಜಲೀಕರಣ, 8+ ಗಂಟೆ ಮೂತ್ರವಿಲ್ಲ, ಹಸಿರು ಪಿತ್ತ, ತಲೆಗೆ ಪೆಟ್ಟು — ತುರ್ತು ಆರೈಕೆ.",
      ],
    },
    {
      solutions: [
        "कुछ घंटे ठोस खाना रोकें; ORS/पतले जूस से फिर शुरू करें।",
        "उल्टी के बाद कुल्ला; तुरंत ब्रश न करें।",
      ],
      homeRemedies: [
        "बर्फ़ के टुकड़े या जमे ORS क्यूब चूसें।",
        "स्थिर होने पर चावल का पानी, केला, टोस्ट।",
      ],
      followUpCare: [
        "निर्जलीकरण, 8+ घंटे पेशाब नहीं, हरी पित्त, सिर चोट — तुरंत देखभाल।",
      ],
    },
  ),

  Diarrhea: t(
    {
      solutions: [
        "ORS after each loose stool (WHO formula sachets or homemade: clean water + salt + sugar per reliable recipe).",
        "Continue light food as tolerated — BRAT-style (banana, rice, applesauce, toast).",
      ],
      homeRemedies: [
        "Curd (yogurt) with rice can help restore gut comfort for some people after acute diarrhea eases.",
        "Avoid dairy initially if it worsens cramps; avoid spicy and oily food until stools normalize.",
      ],
      followUpCare: [
        "Doctor if blood or mucus in stool, high fever, severe cramps, or diarrhea beyond 48–72 hours.",
      ],
    },
    {
      solutions: [
        "ಪ್ರತಿ ಸಡಿಲ ಮಲಕ್ಕೆ ORS; WHO ಚೀಲ ಅಥವಾ ವಿಶ್ವಾಸಾರ್ಹ ಮನೆಮದ್ದು ಉಪ್ಪು-ಸಕ್ಕರೆ ನೀರು.",
        "ಸಹಿಸುವ ಮಟ್ಟಿಗೆ ಹल्के ಆಹಾರ — BRAT ಶೈಲಿ.",
      ],
      homeRemedies: [
        "ತೀವ್ರ ಅತಿಸಾರ ಕಡಿಮೆಯಾದ ನಂತರ ಮೊಸರು-ಅನ್ನ ಸಹಾಯಕ.",
        "ಕ್ರ್ಯಾಂಪ್ ಹೆಚ್ಚಿಸಿದರೆ ಮೊದಲು ಹಾಲು ತಪ್ಪಿಸಿ; ಮಸಾಲೆ/ತೈಲ ತಪ್ಪಿಸಿ.",
      ],
      followUpCare: [
        "ರಕ್ತ/ಶ್ಲೇಷ್ಮ, ಜ್ವರ, ತೀವ್ರ ಕ್ರ್ಯಾಂಪ್, 48–72 ಗಂಟೆಗಿಂತ ಹೆಚ್ಚು — ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "हर दस्त के बाद ORS; WHO सैशे या साफ़ पानी+नमक+चीनी (विश्वसनीय विधि)।",
        "हल्का खाना जितना सहन हो — BRAT जैसा।",
      ],
      homeRemedies: [
        "तीव्र दस्त कम होने पर दही-चावल कुछ लोगों को राहत।",
        "क्रैंप बढ़े तो दूध शुरू में कम; मसालेदार/तेल कम।",
      ],
      followUpCare: [
        "खून/बलगम, बुखार, तेज़ ऐंठन, 48–72 घंटे से अधिक दस्त — डॉक्टर।",
      ],
    },
  ),

  Constipation: t(
    {
      solutions: [
        "Increase fluids and soluble fiber gradually (oats, psyllium husk as directed).",
        "Daily walk 20–30 minutes; toilet after breakfast using a footstool to mimic squat.",
      ],
      homeRemedies: [
        "Warm water on empty stomach; soaked raisins or figs overnight; papaya.",
        "Abdominal massage clockwise gently for 5 minutes.",
      ],
      followUpCare: [
        "See a doctor if constipation is new with weight loss, blood, or severe pain.",
      ],
    },
    {
      solutions: [
        "ದ್ರವ ಮತ್ತು ಘನೀಭವನ ಫೈಬರ್ ಕ್ರಮೇಣ ಹೆಚ್ಚಿಸಿ; ಓಟ್ಸ್, ಐಸಗೋಳ್ ಲೇಬಲ್ ಪ್ರಕಾರ.",
        "ದಿನಕ್ಕೆ 20–30 ನಿಮಿಷ ನಡಿಗೆ; ಉಪಾಹಾರದ ನಂತರ ಮಲ, ಪಾದಸ್ಟೂಲ್ ಬಳಸಿ.",
      ],
      homeRemedies: [
        "ಖಾಲಿ ಹೊಟ್ಟೆಗೆ ಬೆಚ್ಚಗಿನ ನೀರು; ರಾತ್ರಿ ನೆನೆಸಿದ ದ್ರಾಕ್ಷಿ/ಅಂಜೂರ; ಪಪಾಯಿ.",
        "ಹೊಟ್ಟೆಯ ಮೇಲೆ ಘಡಿಯಾರ ದಿಕ್ಕಿನಲ್ಲಿ 5 ನಿಮಿಷ ಮೃದು ಮಸಾಜ್.",
      ],
      followUpCare: [
        "ಹೊಸ, ತೂಕ ಕಳೆದು, ರಕ್ತ, ತೀವ್ರ ನೋವು — ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "तरल और घुलनशील रेशा धीरे-धीरे बढ़ाएँ; ओट्स, इसबगोल निर्देशानुसार।",
        "रोज़ 20–30 मिनट टहलना; नाश्ते के बाद शौच, स्क्वैट जैसे लिए फुटस्टूल।",
      ],
      homeRemedies: [
        "खाली पेट गुनगुना पानी; रात भिगोए किशमिश/अंजीर; पपीता।",
        "पेट पर घड़ी की दिशा में 5 मिनट हल्की मालिश।",
      ],
      followUpCare: [
        "नया कब्ज़, वज़न घटे, खून, गंभीर दर्द — डॉक्टर।",
      ],
    },
  ),

  "Stomach / digestion": t(
    {
      solutions: [
        "Small frequent meals; avoid lying flat for 2 hours after eating if reflux symptoms.",
        "Antacids from pharmacy may help short-term heartburn if you have no kidney disease — use as labeled.",
      ],
      homeRemedies: [
        "Jeera (cumin) water or saunf (fennel) water after meals for bloating (traditional home use).",
        "Warm compress on abdomen; peppermint tea for gas in some people.",
        "Avoid known triggers: excess tea/coffee, alcohol, very spicy or fried food.",
      ],
      followUpCare: [
        "Emergency if severe constant pain, rigid abdomen, vomiting blood, or black stools.",
      ],
    },
    {
      solutions: [
        "ಸಣ್ಣ ಸಣ್ಣ ಆಹಾರಗಳು; ರಿಫ್ಲಕ್ಸ್ ಇದ್ದರೆ ಊಟದ ನಂತರ 2 ಗಂಟೆ ಬೆಡ್ ಮೇಲೆ ಬೆಟ್ಟ ಮಲಗಬೇಡಿ.",
        "ಮೂತ್ರಪಿಂಡ ರೋಗವಿಲ್ಲದಿದ್ದರೆ ಫಾರ್ಮಸಿಯಿಂದ ಆಂಟಾಸಿಡ್ ಲೇಬಲ್ ಪ್ರಕಾರ.",
      ],
      homeRemedies: [
        "ಊಟದ ನಂತರ ಜೀರಿಗೆ/ಸೋಂಫ್ ನೀರು ಉಬ್ಬಸಕ್ಕೆ.",
        "ಹೊಟ್ಟೆಗೆ ಬೆಚ್ಚಗಿನ ಒತ್ತಡ; ಪೆಪ್ಪರ್‌ಮಿಂಟ್ ಚಹಾ ಅನಿಲಕ್ಕೆ.",
        "ಹೆಚ್ಚು ಚಹಾ/ಕಾಫಿ, ಮದ್ಯ, ತೀವ್ರ ಮಸಾಲೆ/ತಲೆ ತಪ್ಪಿಸಿ.",
      ],
      followUpCare: [
        "ನಿರಂತರ ತೀವ್ರ ನೋವು, ಕಠಿನ ಹೊಟ್ಟೆ, ರಕ್ತ ವಾಂತಿ, ಕಪ್ಪು ಮಲ — ತುರ್ತು.",
      ],
    },
    {
      solutions: [
        "छोटे-छोटे भोजन; रिफ्लक्स हो तो खाने के 2 घंटे तक सीधा न लेटें।",
        "गुर्दे की बीमारी न हो तो एंटासिड लेबल अनुसार।",
      ],
      homeRemedies: [
        "भोजन के बाद जीरा/सौंफ का पानी फूलने पर।",
        "पेट पर गर्म सिकाई; पुदीना चाय गैस में।",
      ],
      followUpCare: [
        "लगातार तेज़ दरद, सख्त पेट, खून की उल्टी, काली मल — आपात।",
      ],
    },
  ),

  Ear: t(
    {
      solutions: [
        "Do not insert cotton buds or objects into the ear canal.",
        "Chewing gum sometimes relieves pressure from blocked Eustachian tube during flights/colds.",
      ],
      homeRemedies: [
        "Warm (not hot) compress against the outer ear for 10 minutes.",
        "Keep head elevated while sleeping if congestion-related ear fullness.",
      ],
      followUpCare: [
        "ENT doctor if pain is severe, discharge from ear, hearing loss, or fever.",
      ],
    },
    {
      solutions: [
        "ಕಿವಿ ಕಾಲುವೆಯಲ್ಲಿ ಬಟ್ಟೆ/ವಸ್ತುಗಳನ್ನು ತಳ್ಳಬೇಡಿ.",
        "ವಿಮಾನ/ಶೀತದಲ್ಲಿ ಚೂಯಿಂಗ್ ಗಮ್ ಒತ್ತಡ ಕಡಿಮೆ ಮಾಡಬಹುದು.",
      ],
      homeRemedies: [
        "ಹೊರ ಕಿವಿಗೆ 10 ನಿಮಿಷ ಬೆಚ್ಚಗಿನ (ಬಿಸಿ ಅಲ್ಲ) ಒತ್ತಡ.",
        "ಮೂಗು ತುಂಬಿದರೆ ನಿದ್ರೆಯಲ್ಲಿ ತಲೆ ಎತ್ತರ.",
      ],
      followUpCare: [
        "ತೀವ್ರ ನೋವು, ಸ್ರಾವ, ಕೇಳುವಿಕೆ ಕಳೆದು, ಜ್ವರ — ENT ವೈದ್ಯರು.",
      ],
    },
    {
      solutions: [
        "कान की नली में कान की बत्ती या चीज़ न डालें।",
        "उड़ान/जुकाम में च्यूइंगम दबाव कम कर सकता है।",
      ],
      homeRemedies: [
        "बाहरी कान पर 10 मिनट गुनगुना सिकाई (गर्म नहीं)।",
        "नाक बंद हो तो सिर उठाकर सोएँ।",
      ],
      followUpCare: [
        "गंभीर दर्द, बहना, सुनाई कम, बुखार — ईएनटी।",
      ],
    },
  ),

  Sinus: t(
    {
      solutions: ["Saline nasal irrigation; steam inhalation; adequate hydration."],
      homeRemedies: ["Warm towel over cheeks and nose; spicy soup can temporarily open passages for some."],
      followUpCare: ["Doctor if symptoms >10 days, high fever, or swelling around eyes."],
    },
    {
      solutions: ["ಸಲೈನ್ ನಾಸಲ್ ಧೋಣೆ; ಆವಿ; ಸಾಕಷ್ಟು ದ್ರವಗಳು."],
      homeRemedies: ["ಕೆನ್ನೆ-ಮೂಗಿಗೆ ಬೆಚ್ಚಗಿನ ಟವಲ್; ಕೆಲವರಿಗೆ ಮಸಾಲೆ ಸೂಪ್ ತಾತ್ಕಾಲಿಕ ತೆರವು."],
      followUpCare: ["10 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು, ಜ್ವರ, ಕಣ್ಣು ಸುತ್ತ ಸುಜ್ಜು — ವೈದ್ಯರು."],
    },
    {
      solutions: ["सलाइन नाक धोना; भाप; पर्याप्त पानी।"],
      homeRemedies: ["गाल-नाक पर गर्म तौलिया; कुछ लोगों में मसालेदार सूप अस्थायी राहत।"],
      followUpCare: ["10 दिन से अधिक, बुखार, आँखों के आसपास सूजन — डॉक्टर।"],
    },
  ),

  "Skin / rash": t(
    {
      solutions: [
        "Identify and avoid new soaps, detergents, or foods that started with the rash.",
        "Use fragrance-free moisturizer after lukewarm (not hot) showers.",
      ],
      homeRemedies: [
        "Cool oatmeal bath or colloidal oatmeal lotion for itch.",
        "Cold compress on itchy areas; keep nails short to avoid breaking skin.",
      ],
      followUpCare: [
        "Emergency if lip/tongue swelling, trouble breathing, or rapidly spreading painful rash with fever.",
      ],
    },
    {
      solutions: [
        "ಹೊಸ ಸಾಬೂನು, ಡಿಟರ್ಜೆಂಟ್, ಆಹಾರ ಗುರುತಿಸಿ ತಪ್ಪಿಸಿ.",
        "ಬೆಚ್ಚಗಿನ ಸ್ನಾನದ ನಂತರ ಸುಗಂಧರಹಿತ ಮಾಯಿಶ್ಚರೈಸರ್.",
      ],
      homeRemedies: [
        "ತಂಪಾದ ಓಟ್‌ಮೀಲ್ ಸ್ನಾನ ಅಥವಾ ಲೋಶನ್ ನುಡಿಕೆಗೆ.",
        "ನುಡಿಕೆ ಸ್ಥಳಗಳಲ್ಲಿ ತಂಪಾದ ಒತ್ತಡ; ಉಗುರು ಚಿಕ್ಕದಾಗಿ ಇರಿಸಿ.",
      ],
      followUpCare: [
        "ಒಡಲೆ/ನಾಲಿಗೆ ಸುಜ್ಜು, ಉಸಿರಾಟ ತೊಂದರೆ, ವೇಗವಾಗಿ ಹರಡುವ ನೋವಿನ ರ್ಯಾಶ್+ಜ್ವರ — ತುರ್ತು.",
      ],
    },
    {
      solutions: [
        "नए साबुन, डिटर्जेंट, खाने पहचानकर बचें।",
        "गुनगुने नहाने के बाद बिना खुशबू मॉइस्चराइज़र।",
      ],
      homeRemedies: [
        "ठंडा ओटमील स्नान या लोशन खुजली के लिए।",
        "खुजली पर ठंडी सिकाई; नाखún छोटे रखें।",
      ],
      followUpCare: [
        "होंठ/जीभ सूजन, साँस फूलना, तेज़ फैलता दर्दनाक चकत्ता+बुखार — आपात।",
      ],
    },
  ),

  Dizziness: t(
    {
      solutions: [
        "Sit or lie down immediately when dizzy; rise slowly from bed (sit 1 minute before standing).",
        "Hydrate; check if blood pressure medicines need review with your doctor.",
      ],
      homeRemedies: [
        "Salt and fluids if dizziness is from dehydration (unless you are on a salt-restricted diet — then ask your doctor).",
        "Ginger may help mild nausea-linked dizziness for some people.",
      ],
      followUpCare: [
        "Urgent evaluation for new severe vertigo, fainting, chest pain, or neurological symptoms.",
      ],
    },
    {
      solutions: [
        "ತಲೆಸುತ್ತು ಬಂದ ತಕ್ಷಣ ಕುಳಿತುಕೊಳ್ಳಿ ಅಥವಾ ಮಲಗಿ; ಎದ್ದಾಗ ನಿಧಾನವಾಗಿ.",
        "ನೀರು; ರಕ್ತದೊತ್ತಡ ಔಷಧಿ ಪರಿಶೀಲನೆ ವೈದ್ಯರೊಂದಿಗೆ.",
      ],
      homeRemedies: [
        "ನಿರ್ಜಲೀಕರಣದಿಂದ ತಲೆಸುತ್ತು ಇದ್ದರೆ ಉಪ್ಪು-ದ್ರವ (ಉಪ್ಪು ನಿರ್ಬಂಧ ಇದ್ದರೆ ವೈದ್ಯರು).",
        "ಸಣ್ಣ ವಾಕರಿಕೆ ಜೊತೆ ತಲೆಸುತ್ತಿಗೆ ಶುಂಠಿ ಸಹಾಯಕ.",
      ],
      followUpCare: [
        "ಹೊಸ ತೀವ್ರ ಭ್ರಮಣ, ಮೂರ್ಛೆ, ಎದೆ ನೋವು, ನರ ಲಕ್ಷಣಗಳು — ತಕ್ಷಣ ಮೌಲ್ಯಮಾಪನ.",
      ],
    },
    {
      solutions: [
        "चक्कर आते ही बैठें या लेटें; उठते समय धीरे।",
        "पानी पिएँ; बीपी दवा डॉक्टर से जाँचें।",
      ],
      homeRemedies: [
        "निर्जलीकरण हो तो नमक-तरल (नमक प्रतिबंध हो तो डॉक्टर से)।",
        "हल्की मिचलाहट के साथ अदरक कुछ लोगों को मदद।",
      ],
      followUpCare: [
        "नया गंभीर चक्कर, बेहोशी, छाती दर्द, न्यूरो लक्षण — तुरंत मूल्यांकन।",
      ],
    },
  ),

  Sleep: t(
    {
      solutions: [
        "Fixed wake time; limit naps to 20 minutes before 3 p.m.",
        "No screens 1 hour before bed; keep bedroom cool and dark.",
      ],
      homeRemedies: [
        "Warm milk; chamomile tea; light reading instead of phone.",
        "4-7-8 breathing: inhale 4, hold 7, exhale 8 — repeat 4 cycles before sleep.",
      ],
      followUpCare: ["See a doctor if insomnia lasts over a month or affects daytime function."],
    },
    {
      solutions: [
        "ನಿಯಮಿತ ಎಚ್ಚರ ಸಮಯ; ಮಧ್ಯಾಹ್ನ 3 ಮೊದಲು 20 ನಿಮಿಷಕ್ಕಿಂತ ಹೆಚ್ಚು ನಿದ್ರೆ ಬೇಡ.",
        "ಮಲಗುವ ಮೊದಲು 1 ಗಂಟೆ ಸ್ಕ್ರೀನ್ ಬೇಡ; ಕೋಣೆ ತಂಪು ಮತ್ತು ಕತ್ತಲು.",
      ],
      homeRemedies: [
        "ಬೆಚ್ಚಗಿನ ಹಾಲು; ಕ್ಯಾಮೊಮೈಲ್ ಚಹಾ; ಫೋನ್ ಬದಲು ಹल्के ಓದುವಿಕೆ.",
        "4-7-8 ಉಸಿರಾಟ: ಉಚ್ಛ್ವಾಸ 4, ನಿಲ್ಲಿಸಿ 7, ನಿಶ್ವಾಸ 8 — 4 ಬಾರಿ.",
      ],
      followUpCare: ["ಒಂದು ತಿಂಗಳಿಗಿಂತ ಹೆಚ್ಚು ಅನಿದ್ರೆ ಅಥವಾ ಹಗಲು ಕೆಲಸಕ್ಕೆ ತೊಂದರೆ — ವೈದ್ಯರು."],
    },
    {
      solutions: [
        "नियमित जागने का समय; दोपहर 3 बजे से पहले 20 मिनट से ज़्यादा झपकी नहीं।",
        "सोने से 1 घंटे पहले स्क्रीन नहीं; कमरा ठंडा और अँधेरा।",
      ],
      homeRemedies: [
        "गुनगुना दूध; कैमोमाइल चाय; फ़ोन के बजाय हल्की पढ़ाई।",
        "4-7-8 साँस: 4 अंदर, 7 रोकें, 8 बाहर — 4 चक्र।",
      ],
      followUpCare: ["एक महीने से अधिक अनिद्रा या दिन में काम प्रभावित — डॉक्टर।"],
    },
  ),

  "Anxiety / stress": t(
    {
      solutions: [
        "Grounding: name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.",
        "Limit caffeine; talk to someone you trust; consider counseling apps or professional help.",
      ],
      homeRemedies: [
        "Daily 10-minute walk in nature; yoga or gentle stretching.",
        "Warm bath before bed; reduce news/social media triggers temporarily.",
      ],
      followUpCare: [
        "Seek urgent help if you have thoughts of self-harm or panic that does not improve with slow breathing in 20 minutes.",
      ],
    },
    {
      solutions: [
        "ಗ್ರೌಂಡಿಂಗ್: ನೋಡುವ 5, ಕೇಳುವ 4, ಮುಟ್ಟುವ 3, ವಾಸನೆ 2, ರುಚಿ 1 ಹೆಸರಿಸಿ.",
        "ಕೆಫೀನ್ ಕಡಿಮೆ; ನಂಬುವ ವ್ಯಕ್ತಿಯೊಂದಿಗೆ ಮಾತು; ಕೌನ್ಸೆಲಿಂಗ್/ಆ್ಯಪ್ ಪರಿಗಣಿಸಿ.",
      ],
      homeRemedies: [
        "ಪ್ರತಿದಿನ 10 ನಿಮಿಷ ಪ್ರಕೃತಿಯಲ್ಲಿ ನಡಿಗೆ; ಯೋಗ ಅಥವಾ ಮೃದು ವ್ಯಾಯಾಮ.",
        "ಮಲಗುವ ಮೊದಲು ಬೆಚ್ಚಗಿನ ಸ್ನಾನ; ಸುದ್ದಿ/ಸೋಶಲ್ ಮಾಧ್ಯಮ ತಾತ್ಕಾಲಿಕ ಕಡಿಮೆ.",
      ],
      followUpCare: [
        "ಆತ್ಮಹಾನಿಯ ಯೋಚನೆ ಅಥವಾ 20 ನಿಮಿಮ ನಿಧಾನ ಉಸಿರಾಟದ ನಂತರವೂ ಪ್ಯಾನಿಕ್ — ತಕ್ಷಣ ಸಹಾಯ.",
      ],
    },
    {
      solutions: [
        "ग्राउंडिंग: 5 देखें, 4 सुनें, 3 छुएँ, 2 सूँघें, 1 चखें।",
        "कैफीन कम; भरोसेमंद से बात; काउंसलिंग/ऐप सोचें।",
      ],
      homeRemedies: [
        "रोज़ 10 मिनट प्रकृति में टहलना; योग या हल्का खिंचाव।",
        "सोने से पहले गुनगुना नहाना; समाचार/सोशल कम।",
      ],
      followUpCare: [
        "आत्महानि के विचार या 20 मिनट धीमी साँसों के बाद भी घबराहट — तुरंत मदद।",
      ],
    },
  ),

  "Back pain": t(
    {
      solutions: ["Short walks; avoid heavy lifting; use chair with lumbar support."],
      homeRemedies: ["Warm pack on lower back 15 minutes; gentle cat-cow stretches if not painful."],
      followUpCare: ["Doctor if pain after injury, numbness in groin/legs, or loss of bladder control."],
    },
    {
      solutions: ["ಚಿಕ್ಕ ನಡಿಗೆಗಳು; ಭಾರಿ ಎತ್ತುವುದು ಬೇಡ; ಕುರ್ಚಿಯಲ್ಲಿ ಕುಮ್ಬರ್ ಬೆಂಬಲ."],
      homeRemedies: ["ಕೆಳ ಬೆನ್ನಿಗೆ 15 ನಿಮಿಷ ಬೆಚ್ಚಗಿನ ಒತ್ತಡ; ನೋವಿಲ್ಲದಿದ್ದರೆ ಮೃದು ವ್ಯಾಯಾಮ."],
      followUpCare: ["ಗಾಯದ ನಂತರ ನೋವು, ತೊಡೆ/ಕಾಲು ಸುಪ್ತಿ, ಮೂತ್ರ ನಿಯಂತ್ರಣ ಕಳೆದುಬಿಟ್ಟರೆ ವೈದ್ಯರು."],
    },
    {
      solutions: ["छोटी सैर; भारी उठाना नहीं; कमर सहारे वाली कुर्सी।"],
      homeRemedies: ["कमर पर 15 मिनट गर्म पैक; दर्द न हो तो हल्का खिंचाव।"],
      followUpCare: ["चोट के बाद दर्द, जांघ/पैर सुन्न, मूत्र नियंत्रण खोना — डॉक्टर।"],
    },
  ),

  "Joint pain": t(
    {
      solutions: ["Rest painful joint; ice for 15 minutes in first 48 hours of a flare if swollen and hot."],
      homeRemedies: ["Turmeric with black pepper in food (traditional); omega-3 rich fish or flax if diet allows."],
      followUpCare: ["Rheumatology or orthopedics if a joint is red, very swollen, or you have fever."],
    },
    {
      solutions: ["ನೋವಿನ ಸಂದು ವಿಶ್ರಾಂತಿ; ಸುಜ್ಜು+ಬಿಸಿ ಉರಿಯಾದ ಮೊದಲ 48 ಗಂಟೆಗಳಲ್ಲಿ 15 ನಿಮಿಮ ಐಸ್."],
      homeRemedies: ["ಆಹಾರದಲ್ಲಿ ಕರಿ ಮೆಣಸಿನೊಂದಿಗೆ ಹಲ್ದಿ; ಮೀನು/ಅಳೆ ಒಮೆಗಾ-3."],
      followUpCare: ["ಸಂದು ಕೆಂಪು, ತೀವ್ರ ಸುಜ್ಜು, ಜ್ವರ — ರುಮಟಾಲಜಿ/ಆರ್ಥೋಪೆಡಿಕ್ಸ್."],
    },
    {
      solutions: ["दर्द वाले जोड़े पर आराम; सूजन+गर्मी हो तो पहले 48 घंटे 15 मिनट बर्फ़।"],
      homeRemedies: ["खाने में काली मिर्च के साथ हल्दी; मछली/अलसी यदि खाना हो।"],
      followUpCare: ["जोड़ लाल, बहुत सूजन, बुखार — रुमेटोलॉजी/आर्थोपेडिक्स।"],
    },
  ),

  "UTI / urine symptoms": t(
    {
      solutions: [
        "Drink extra water to flush bacteria (unless your doctor restricts fluids).",
        "Avoid bladder irritants: caffeine, alcohol, very spicy food until evaluated.",
      ],
      homeRemedies: [
        "Cranberry products may help some people prevent recurrence — evidence is mixed; not a cure for active infection.",
      ],
      followUpCare: [
        "See a doctor for urine test and antibiotics if needed — UTIs should not be ignored, especially in pregnancy, diabetes, or fever/flank pain.",
      ],
    },
    {
      solutions: [
        "ಜೀವಾಣು ಫ್ಲಶ್ ಮಾಡಲು ಹೆಚ್ಚು ನೀರು (ವೈದ್ಯರು ದ್ರವ ನಿರ್ಬಂಧಿಸಿದರೆ ಬೇಡ).",
        "ಮೌಲ್ಯಮಾಪನದವರೆಗೆ ಕೆಫೀನ್, ಮದ್ಯ, ತೀವ್ರ ಮಸಾಲೆ ತಪ್ಪಿಸಿ.",
      ],
      homeRemedies: [
        "ಕ್ರ್ಯಾನ್‌ಬೆರಿ ಉತ್ಪನ್ನಗಳು ಕೆಲವರಿಗೆ ಪುನರಾವೃತ್ತಿ ತಡೆಯಲು ಸಹಾಯ — ಸಕ್ರಿಯ ಸೋಂಕಿಗೆ ಚಿಕಿತ್ಸೆ ಅಲ್ಲ.",
      ],
      followUpCare: [
        "ಮೂತ್ರ ಪರೀಕ್ಷೆ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಆಂಟಿಬಯೋಟಿಕ್ — ಗರ್ಭಧಾರಣೆ, ಮಧುಮೇಹ, ಜ್ವರ/ಬದು ನೋವಿನಲ್ಲಿ ವೈದ್ಯರು ಕಡ್ಡಾಯ.",
      ],
    },
    {
      solutions: [
        "बैक्टीरिया बहाने अतिरिक्त पानी (डॉक्टर तरल रोकें तो नहीं)।",
        "जाँच तक कैफीन, शराब, बहुत मसाला कम।",
      ],
      homeRemedies: [
        "क्रैनबेरी कुछ लोगों में दोबारा संक्रमण कम कर सकता है — सक्रिय संक्रमण का इलाज नहीं।",
      ],
      followUpCare: [
        "यूरिन टेस्ट और ज़रूरत हो तो एंटीबायोटिक — गर्भावस्था, मधुमेह, बुखार/पसली दर्द में अनदेखा न करें।",
      ],
    },
  ),

  Eyes: t(
    {
      solutions: [
        "20-20-20 rule for screens: every 20 minutes, look 20 feet away for 20 seconds.",
        "Preservative-free artificial tears for dryness; avoid rubbing eyes.",
      ],
      homeRemedies: ["Cool cucumber slices or clean cold compress on closed lids for 10 minutes."],
      followUpCare: ["Urgent ophthalmology if sudden vision loss, severe pain, halos around lights, or injury."],
    },
    {
      solutions: [
        "ಸ್ಕ್ರೀನ್‌ಗೆ 20-20-20 ನಿಯಮ: ಪ್ರತಿ 20 ನಿಮಿಮಕ್ಕೆ 20 ಅಡಿ ದೂರ 20 ಸೆಕೆಂಡು.",
        "ಒಣ ಕಣ್ಣಿಗೆ ರಕ್ಷಕರಹಿತ ಕೃತಕ ಕಣ್ಣೀರು; ಕಣ್ಣು ಉಜ್ಜುವುದು ಬೇಡ.",
      ],
      homeRemedies: ["ಮುಚ್ಚಿದ ಪಲಕಗಳ ಮೇಲೆ 10 ನಿಮಿಮ ತಂಪಾದ ಸೌತೆಕಾಯಿ ಅಥವಾ ಒತ್ತಡ."],
      followUpCare: ["ಅಕಸ್ಮಾತ್ ದೃಷ್ಟಿ ಕಳೆದು, ತೀವ್ರ ನೋವು, ಬೆಳಕಿನ ಹಾಲೋ, ಗಾಯ — ತಕ್ಷಣ ನೇತ್ರ ತಜ್ಞರು."],
    },
    {
      solutions: [
        "स्क्रीन के लिए 20-20-20 नियम: हर 20 मिनट 20 फीट 20 सेकंड।",
        "सूखी आँखों के लिए प्रिज़र्वेटिव-फ्री आर्टिफ़िशियल टियर्स; रगड़ें नहीं।",
      ],
      homeRemedies: ["बंद पलकों पर 10 मिनट ठंडा खीरा या सिकाई।"],
      followUpCare: ["अचानक दृष्टि ह्रास, तेज़ दर्द, प्रकाश के चकत्ते, चोट — तुरंत नेत्र रोग विशेषज्ञ।"],
    },
  ),
}

export function getTriPack(topic: string): TriPack | undefined {
  return TRI_TOPIC_PACKS[topic]
}
