import { DailyActivityLevel, Goal, Sex } from "@/generated/prisma/client";

const ACTIVITY_MULTIPLIER: Record<DailyActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

// Extra bump on top of the daily-activity multiplier for planned training
// sessions themselves, capped so a very high session count doesn't run away.
const TRAINING_BUMP_PER_SESSION = 0.02;
const MAX_TRAINING_BUMP_SESSIONS = 6;

// Mifflin-St Jeor sex offset. The formula only defines MALE/FEMALE terms;
// OTHER uses the midpoint of the two as a neutral default.
const SEX_OFFSET: Record<Sex, number> = {
  MALE: 5,
  FEMALE: -161,
  OTHER: (5 + -161) / 2,
};

const GOAL_CALORIE_ADJUSTMENT: Record<Goal, number> = {
  WEIGHT_LOSS: -0.175, // ~15-20% deficit
  RECOMPOSITION: -0.08, // small deficit, high protein does the rest
  MUSCLE_GAIN: 0.1, // ~10% surplus
  MAINTENANCE: 0,
};

// g of protein per kg bodyweight - higher in a deficit to defend muscle mass.
const PROTEIN_G_PER_KG: Record<Goal, number> = {
  WEIGHT_LOSS: 2.0,
  RECOMPOSITION: 2.0,
  MUSCLE_GAIN: 1.8,
  MAINTENANCE: 1.8,
};

const FAT_PERCENT_OF_CALORIES = 0.275; // middle of the 25-30% range

const MIN_SAFE_KCAL = 1200;

export function calculateBMR(input: { sex: Sex; weightKg: number; heightCm: number; age: number }) {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return base + SEX_OFFSET[input.sex];
}

export function calculateTDEE(input: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  dailyActivityLevel: DailyActivityLevel;
  sessionsPerWeek: number;
}) {
  const bmr = calculateBMR(input);
  const trainingBump =
    Math.min(input.sessionsPerWeek, MAX_TRAINING_BUMP_SESSIONS) * TRAINING_BUMP_PER_SESSION;
  const multiplier = ACTIVITY_MULTIPLIER[input.dailyActivityLevel] + trainingBump;
  return Math.round(bmr * multiplier);
}

export function calculateTargetCalories(tdeeKcal: number, goal: Goal) {
  const target = tdeeKcal * (1 + GOAL_CALORIE_ADJUSTMENT[goal]);
  return Math.max(MIN_SAFE_KCAL, Math.round(target));
}

export function calculateMacros(input: { targetKcal: number; goal: Goal; weightKg: number }) {
  const proteinG = Math.round(PROTEIN_G_PER_KG[input.goal] * input.weightKg);
  const fatG = Math.round((input.targetKcal * FAT_PERCENT_OF_CALORIES) / 9);
  const carbG = Math.max(0, Math.round((input.targetKcal - proteinG * 4 - fatG * 9) / 4));
  return { proteinG, fatG, carbG };
}

export function generateNutritionTargets(input: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  dailyActivityLevel: DailyActivityLevel;
  sessionsPerWeek: number;
  goal: Goal;
}) {
  const tdeeKcal = calculateTDEE(input);
  const targetKcal = calculateTargetCalories(tdeeKcal, input.goal);
  const macros = calculateMacros({ targetKcal, goal: input.goal, weightKg: input.weightKg });
  return { tdeeKcal, targetKcal, ...macros };
}
