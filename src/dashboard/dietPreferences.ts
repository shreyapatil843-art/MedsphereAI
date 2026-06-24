import type { DietMealPlanRow } from "./dietAiApi"

export type DietPrefs = {
  vegetarian: boolean
  vegan: boolean
  highProtein: boolean
  lowCarb: boolean
  lowSodium: boolean
  glutenFree: boolean
  weightLoss: boolean
  southIndian: boolean
  northIndian: boolean
}

/** Read common diet words from free-text goal (includes chip phrases). */
export function extractDietPreferences(text: string): DietPrefs {
  const s = text.toLowerCase()
  const has = (...phrases: string[]) => phrases.some((p) => s.includes(p))
  const wantsMeat = /\b(chicken|fish|mutton|meat|prawns|seafood|beef|pork)\b/.test(s)

  const vegan = has("vegan", "no dairy", "dairy-free", "dairy free", "plant only", "vegan diet strictly")
  const vegetarian =
    vegan ||
    (!wantsMeat &&
      has(
        "vegetarian",
        "vegetarian meals",
        "veg diet",
        "pure veg",
        "no meat",
        "without meat",
        "plant-based",
        "plant based",
        "eggless",
        "shakahari",
        "vegetarian meals preference",
      ))

  const highProtein = has("high protein", "more protein", "muscle", "protein rich", "gym", "muscle support")
  const lowCarb = has("low carb", "keto", "fewer carbs", "cut carbs")
  const lowSodium = has("low sodium", "low salt", "less salt", "no salt", "bp diet", "blood pressure diet", "low salt cooking")
  const glutenFree = has("gluten free", "gluten-free", "no gluten", "celiac", "wheat free", "wheat free")
  const weightLoss = has(
    "weight loss",
    "lose weight",
    "fat loss",
    "slimming",
    "calorie deficit",
    "fewer calories",
    "low calorie",
    "smaller portions",
  )
  const southIndian = has("south indian", "tamil", "kerala", "karnataka", "andhra", "idli", "dosa", "sambar", "rasam")
  const northIndian = has("north indian", "punjabi", "roti", "paratha", "rajma", "chole")

  return {
    vegetarian,
    vegan,
    highProtein,
    lowCarb,
    lowSodium,
    glutenFree,
    weightLoss,
    southIndian,
    northIndian,
  }
}

function appendAvoid(avoid: string, line: string) {
  if (!line) return avoid
  if (avoid.toLowerCase().includes(line.toLowerCase().slice(0, 18))) return avoid
  return `${avoid} ${line}`.trim()
}

/** Adjust generated template strings to honour detected preferences. */
export function adaptMealPlansForPreferences(plans: DietMealPlanRow[], prefs: DietPrefs): DietMealPlanRow[] {
  if (!plans.length) return plans

  return plans.map((p) => {
    let { title, breakfast, lunch, dinner, snacks, avoid } = p
    const suffix: string[] = []

    if (prefs.vegan) {
      title = `${title} (vegan-friendly)`
      breakfast = breakfast
        .replace(/paneer\/tofu/gi, "tofu")
        .replace(/\bcurd|dahi|yogurt|buttermilk|lassi/gi, "unsweetened soy/peanut curd")
        .replace(/\beggs?|egg\b/gi, "sprouts")
      lunch = lunch
        .replace(/paneer\/tofu|paneer|chicken|fish|meat|mutton/gi, "tofu/soya chunks")
        .replace(/\bcurd|dahi|yogurt/gi, "plant yogurt")
      dinner = dinner
        .replace(/paneer\/tofu|paneer|chicken|fish|meat|mutton|grilled fish/gi, "tofu/tempeh")
        .replace(/\bcurd|dahi|yogurt/gi, "plant yogurt")
      snacks = snacks.replace(/\blow-fat yogurt\b/gi, "coconut yogurt")
      avoid = appendAvoid(avoid, "Dairy, honey, meat, fish, and eggs (vegan).")
    } else if (prefs.vegetarian) {
      title = `${title} (vegetarian)`
      lunch = lunch.replace(/\bchicken|fish|meat|mutton|prawns?\b/gi, "paneer/soya")
      dinner = dinner.replace(/\bchicken|fish|meat|mutton|grilled fish\b/gi, "paneer/tofu")
      snacks = snacks.replace(/\bboiled egg\b/gi, "sprouts")
      avoid = appendAvoid(avoid, "Meat and fish.")
    }

    if (prefs.glutenFree) {
      breakfast = breakfast.replace(/\broti|phulka|chapati|wheat|atta\b/gi, "millet roti or rice dosa")
      lunch = lunch.replace(/\broti|phulka|chapati|wheat|quinoa\/roti\b/gi, "millet roti or rice + dal")
      dinner = dinner.replace(/\broti|phulka|chapati|wheat\b/gi, "millet roti or rice")
      avoid = appendAvoid(avoid, "Wheat, barley, rye; check packaged foods.")
    }

    if (prefs.lowSodium) {
      avoid = appendAvoid(avoid, "Extra salt, pickles, instant noodles, and salty packaged masalas.")
      suffix.push("Cook with lemon, herbs, and minimal added salt.")
    }

    if (prefs.weightLoss) {
      title = `${title} — weight-friendly portions`
      suffix.push("Smaller carb portions, more vegetables for fullness.")
    }

    if (prefs.highProtein) {
      breakfast = `${breakfast} (+ extra sprouts or thick curd where suitable.)`
      lunch = `${lunch} (+ extra dal or paneer/soya where suitable.)`
      dinner = `${dinner} (lean protein + vegetables within your diet type.)`
    }

    if (prefs.lowCarb) {
      avoid = appendAvoid(avoid, "Large rice/roti portions; favour vegetables + protein.")
    }

    if (prefs.southIndian && !prefs.northIndian) {
      snacks = `${snacks} South Indian add-ons: sundal, idli (millet), light rasam.`
    }
    if (prefs.northIndian && !prefs.southIndian) {
      snacks = `${snacks} North Indian add-ons: roasted makhana, chaas, seasonal sabzi.`
    }

    if (suffix.length) avoid = appendAvoid(avoid, suffix.join(" "))

    return { title, breakfast, lunch, dinner, snacks, avoid }
  })
}
