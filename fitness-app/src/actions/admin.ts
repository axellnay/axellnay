"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { regenerateProgramsForUser } from "@/lib/generator";

/**
 * Admin-only actions. Deliberately limited to generated NutritionProgram /
 * WorkoutProgram data - never touches WorkoutLog, BodyWeightLog,
 * ProgressPhoto or FoodLog (see ARCHITECTURE.md "Multi-account privacy").
 */

export async function adminRegenerateProgram(userId: string) {
  await requireAdmin();
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) return;
  await regenerateProgramsForUser(userId, profile);
  revalidatePath("/admin");
}

const AdjustMacrosSchema = z.object({
  targetKcal: z.coerce.number().int().min(500).max(10000),
  proteinG: z.coerce.number().int().min(0).max(1000),
  fatG: z.coerce.number().int().min(0).max(1000),
  carbG: z.coerce.number().int().min(0).max(1000),
});

export async function adminAdjustMacros(nutritionProgramId: string, formData: FormData) {
  await requireAdmin();

  const validated = AdjustMacrosSchema.safeParse({
    targetKcal: formData.get("targetKcal"),
    proteinG: formData.get("proteinG"),
    fatG: formData.get("fatG"),
    carbG: formData.get("carbG"),
  });
  if (!validated.success) return;

  await prisma.nutritionProgram.update({
    where: { id: nutritionProgramId },
    data: validated.data,
  });
  revalidatePath("/admin");
}
