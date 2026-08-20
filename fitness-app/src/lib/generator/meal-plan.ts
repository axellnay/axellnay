import { DietaryPreference, MealType } from "@/generated/prisma/client";
import { ALLERGEN_CODES, MEAL_LIBRARY, mealMatchesProfile, type AllergenCode } from "./meal-library";

const SLOT_SHARE: Record<MealType, number> = {
  BREAKFAST: 0.25,
  LUNCH: 0.35,
  DINNER: 0.3,
  SNACK: 0.1,
};

const SUGGESTIONS_PER_SLOT: Record<MealType, number> = {
  BREAKFAST: 2,
  LUNCH: 2,
  DINNER: 2,
  SNACK: 1,
};

export type MealSuggestionInput = {
  mealType: MealType;
  name: string;
  description: string;
  approxKcal: number;
  proteinG: number;
  fatG: number;
  carbG: number;
  batchFriendly: boolean;
  prepMinutes: number;
};

export function generateMealPlan(
  profile: {
    dietaryPreference: DietaryPreference;
    allergies: string[];
    cookingTimePerMealMin: number;
    batchCookingOk: boolean;
  },
  targets: { targetKcal: number },
): MealSuggestionInput[] {
  const allergens = profile.allergies.filter((a): a is AllergenCode =>
    (ALLERGEN_CODES as readonly string[]).includes(a),
  );

  const suggestions: MealSuggestionInput[] = [];

  for (const mealType of Object.keys(SLOT_SHARE) as MealType[]) {
    const slotKcalTarget = targets.targetKcal * SLOT_SHARE[mealType];

    const candidates = MEAL_LIBRARY.filter((meal) => meal.mealTypes.includes(mealType)).filter(
      (meal) =>
        mealMatchesProfile(meal, {
          dietaryPreference: profile.dietaryPreference,
          allergens,
          maxPrepMinutes: profile.cookingTimePerMealMin,
          batchCookingOk: profile.batchCookingOk,
        }),
    );

    const ranked = candidates.sort((a, b) => {
      if (profile.batchCookingOk && a.batchFriendly !== b.batchFriendly) {
        return a.batchFriendly ? -1 : 1;
      }
      return Math.abs(a.baseKcal - slotKcalTarget) - Math.abs(b.baseKcal - slotKcalTarget);
    });

    for (const meal of ranked.slice(0, SUGGESTIONS_PER_SLOT[mealType])) {
      const scale = slotKcalTarget / meal.baseKcal;
      suggestions.push({
        mealType,
        name: meal.name,
        description: meal.description,
        approxKcal: Math.round(meal.baseKcal * scale),
        proteinG: Math.round(meal.baseProteinG * scale),
        fatG: Math.round(meal.baseFatG * scale),
        carbG: Math.round(meal.baseCarbG * scale),
        batchFriendly: meal.batchFriendly,
        prepMinutes: meal.prepMinutes,
      });
    }
  }

  return suggestions;
}
