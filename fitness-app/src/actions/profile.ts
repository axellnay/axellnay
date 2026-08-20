"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { regenerateProgramsForUser } from "@/lib/generator";
import { ProfileSchema, type ProfileFormState } from "@/lib/validation/profile";

export async function saveProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser();

  const validated = ProfileSchema.safeParse({
    age: formData.get("age"),
    sex: formData.get("sex"),
    heightCm: formData.get("heightCm"),
    currentWeightKg: formData.get("currentWeightKg"),
    goal: formData.get("goal"),
    priorityMuscleGroups: formData.getAll("priorityMuscleGroups"),
    sessionsPerWeek: formData.get("sessionsPerWeek"),
    sessionDurationMinutes: formData.get("sessionDurationMinutes"),
    equipmentAccess: formData.get("equipmentAccess"),
    experienceLevel: formData.get("experienceLevel"),
    dailyActivityLevel: formData.get("dailyActivityLevel"),
    allergies: formData.getAll("allergies"),
    allergiesOther: formData.get("allergiesOther"),
    dietaryPreference: formData.get("dietaryPreference"),
    dislikedFoods: formData.get("dislikedFoods"),
    preferredFoods: formData.get("preferredFoods"),
    batchCookingOk: formData.get("batchCookingOk"),
    cookingTimePerMealMin: formData.get("cookingTimePerMealMin"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors as NonNullable<ProfileFormState>["errors"] };
  }

  const data = validated.data;

  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: data,
    create: { ...data, userId: user.id },
  });

  await regenerateProgramsForUser(user.id, profile);

  redirect("/programs");
}
