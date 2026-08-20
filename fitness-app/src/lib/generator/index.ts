import "server-only";
import { prisma } from "@/lib/prisma";
import type { Profile } from "@/generated/prisma/client";
import { generateNutritionTargets } from "./tdee";
import { generateMealPlan } from "./meal-plan";
import { generateWorkoutPlan } from "./workout-plan";

export { generateNutritionTargets } from "./tdee";
export { generateMealPlan } from "./meal-plan";
export { generateWorkoutPlan } from "./workout-plan";

/**
 * Runs both generators from a profile and persists the result as a new,
 * active NutritionProgram + WorkoutProgram pair. Any previously active
 * programs are flipped to isActive: false rather than deleted, so past
 * targets stay in history (see ARCHITECTURE.md).
 */
export async function regenerateProgramsForUser(userId: string, profile: Profile) {
  const nutritionTargets = generateNutritionTargets({
    sex: profile.sex,
    weightKg: profile.currentWeightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    dailyActivityLevel: profile.dailyActivityLevel,
    sessionsPerWeek: profile.sessionsPerWeek,
    goal: profile.goal,
  });

  const meals = generateMealPlan(
    {
      dietaryPreference: profile.dietaryPreference,
      allergies: profile.allergies,
      cookingTimePerMealMin: profile.cookingTimePerMealMin,
      batchCookingOk: profile.batchCookingOk,
    },
    { targetKcal: nutritionTargets.targetKcal },
  );

  const workoutPlan = await generateWorkoutPlan({
    sessionsPerWeek: profile.sessionsPerWeek,
    sessionDurationMinutes: profile.sessionDurationMinutes,
    equipmentAccess: profile.equipmentAccess,
    experienceLevel: profile.experienceLevel,
    priorityMuscleGroups: profile.priorityMuscleGroups,
    goal: profile.goal,
  });

  await prisma.$transaction(async (tx) => {
    await tx.nutritionProgram.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });
    await tx.workoutProgram.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    await tx.nutritionProgram.create({
      data: {
        userId,
        tdeeKcal: nutritionTargets.tdeeKcal,
        targetKcal: nutritionTargets.targetKcal,
        proteinG: nutritionTargets.proteinG,
        fatG: nutritionTargets.fatG,
        carbG: nutritionTargets.carbG,
        meals: { create: meals },
      },
    });

    await tx.workoutProgram.create({
      data: {
        userId,
        splitType: workoutPlan.splitType,
        sessionsPerWeek: workoutPlan.sessionsPerWeek,
        days: {
          create: workoutPlan.days.map((day) => ({
            order: day.order,
            name: day.name,
            focusAreas: day.focusAreas,
            exercises: { create: day.exercises },
          })),
        },
      },
    });
  });
}
