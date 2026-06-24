import type { DietMealPlanRow } from "./dietAiApi"

/** User-selected protein pattern for the day (PDF + main card follow this). */
export type MealStyle = "vegetarian" | "nonveg" | "both"

export function mealStyleLabel(s: MealStyle): string {
  if (s === "vegetarian") return "Vegetarian"
  if (s === "nonveg") return "Non-vegetarian"
  return "Both (mixed options)"
}

/** Combine multiple condition templates into one day plan (one PDF). */
export function mergePlansForSingleDay(plans: DietMealPlanRow[]): DietMealPlanRow {
  if (!plans.length) {
    return {
      title: "General balanced day",
      breakfast: "Protein + fiber (sprouts/oats) + fruit",
      lunch: "Vegetables + dal + whole grain",
      dinner: "Light protein + vegetables + soup",
      snacks: "Fruit, nuts, buttermilk",
      avoid: "Frequent junk food and sugary drinks",
    }
  }
  if (plans.length === 1) return { ...plans[0] }

  const title = plans.map((p) => p.title).join(" · ")
  const avoidParts = plans.flatMap((p) =>
    p.avoid
      .split(/[.;]/)
      .map((x) => x.trim())
      .filter(Boolean),
  )
  const avoid = [...new Set(avoidParts)].join("; ")
  const snacks = [...new Set(plans.map((p) => p.snacks))].join(" | ")
  const first = plans[0]
  const joinAlt = (label: string, parts: string[]) =>
    parts.length <= 1
      ? parts[0] ?? ""
      : `${parts[0]}\n  • Alternate (${label}): ${parts.slice(1).join(" | ")}`

  return {
    title: `Combined day plan (${title})`,
    breakfast: joinAlt("breakfast", plans.map((p) => p.breakfast)),
    lunch: joinAlt("lunch", plans.map((p) => p.lunch)),
    dinner: joinAlt("dinner", plans.map((p) => p.dinner)),
    snacks,
    avoid: avoid || first.avoid,
  }
}

/** Vegetarian / non-veg / both — rewrites the merged plan for the chosen pattern. */
export function applyMealStyle(plan: DietMealPlanRow, style: MealStyle): DietMealPlanRow {
  let { title, breakfast, lunch, dinner, snacks, avoid } = { ...plan }

  if (style === "vegetarian") {
    title = `${title} — Vegetarian`
    breakfast = breakfast.replace(/\beggs?|egg\b/gi, "sprouts")
    lunch = lunch.replace(/\bchicken|fish|meat|mutton|prawns?\b/gi, "paneer/soya")
    dinner = dinner.replace(/\bchicken|fish|meat|mutton|grilled fish\b/gi, "paneer/tofu")
    snacks = snacks.replace(/\bboiled egg\b/gi, "sprouts")
    avoid = `${avoid} No meat or fish.`
  } else if (style === "nonveg") {
    title = `${title} — Non-vegetarian`
    if (!/\b(chicken|fish|meat|mutton|egg)\b/i.test(lunch)) {
      lunch = `${lunch} | Add palm-sized grilled chicken or fish (if medically suitable).`
    }
    if (!/\b(chicken|fish|meat|mutton|egg)\b/i.test(dinner)) {
      dinner = `${dinner} | Add palm-sized fish/chicken or 2 eggs if suitable.`
    }
    if (!/\begg\b/i.test(snacks)) snacks = `${snacks} | Optional: boiled egg (1) on active days.`
  } else {
    title = `${title} — Mixed (veg + optional non-veg)`
    lunch = `${lunch} | Flex: dal + sabzi (veg) OR replace one protein serving with palm-sized chicken/fish 2–3×/week if allowed.`
    dinner = `${dinner} | Flex: paneer/tofu OR small portion grilled fish with the same vegetables.`
    snacks = `${snacks} | Flex: sprouts + fruit, or egg on some days.`
  }

  return { title, breakfast, lunch, dinner, snacks, avoid }
}

/** Add structured detail under each meal (for UI + PDF). */
export function expandPlanWithDetailLines(plan: DietMealPlanRow, profileName: string): DietMealPlanRow {
  const common = (meal: string, slot: "breakfast" | "lunch" | "dinner") => {
    const timing =
      slot === "breakfast"
        ? "Timing: ideally within 60–90 minutes of waking."
        : slot === "lunch"
          ? "Timing: aim for a consistent midday window; avoid skipping if on glucose-lowering medicines (ask your clinician)."
          : "Timing: dinner 2–3 hours before sleep for comfort."

    const plate =
      "Portions (home scale): about 1 palm cooked protein, 1 fist whole grains or millets, 2 fists vegetables, 1 thumb fats (oils/nuts)."

    const cook = "Cooking: favour steaming, boiling, sautéing with less oil; limit deep-fried items."

    return [meal, `  • ${timing}`, `  • ${plate}`, `  • ${cook}`].join("\n")
  }

  const snackBlock = [
    plan.snacks,
    "  • Mid-morning / evening: split snacks to avoid long gaps; pair carbs with protein.",
    "  • Hydration: 1 glass water each waking hour unless your doctor restricts fluids.",
  ].join("\n")

  const avoidBlock = [
    plan.avoid,
    "  • Read labels for hidden sugar and sodium in sauces, bakery items, and packaged snacks.",
    "  • Alcohol and very spicy gravies may not suit all conditions — confirm with your clinician.",
  ].join("\n")

  const header = `Personalized for ${profileName} (general wellness guidance only — not a prescription).`

  return {
    title: `${plan.title}\n${header}`,
    breakfast: common(plan.breakfast, "breakfast"),
    lunch: common(plan.lunch, "lunch"),
    dinner: common(plan.dinner, "dinner"),
    snacks: snackBlock,
    avoid: avoidBlock,
  }
}
