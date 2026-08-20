"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as z from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { estimateMealFromPhoto } from "@/lib/vision";
import { MealType } from "@/generated/prisma/client";
import type { MealScanResult } from "@/lib/validation/meal-scan";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const MAX_BYTES = 8 * 1024 * 1024;

export type ScanFormState = { result?: MealScanResult; error?: string } | undefined;

export async function scanMealPhoto(
  _prevState: ScanFormState,
  formData: FormData,
): Promise<ScanFormState> {
  await requireUser();

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choisis une photo." };
  }
  const mediaType = ALLOWED_TYPES.find((t) => t === file.type);
  if (!mediaType) {
    return { error: "Format non supporté (JPEG, PNG, WEBP ou GIF)." };
  }
  if (file.size > MAX_BYTES) {
    return { error: "Photo trop lourde (8 Mo maximum)." };
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const outcome = await estimateMealFromPhoto(base64, mediaType);

  if (!outcome.ok) return { error: outcome.error };
  return { result: outcome.result };
}

const SaveScanSchema = z.object({
  date: z.string().min(1, { error: "Date requise." }),
  mealType: z.enum(MealType, { error: "Repas requis." }),
  items: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        kcal: z.coerce.number().int().min(0).max(10000),
        proteinG: z.coerce.number().min(0).max(1000),
        fatG: z.coerce.number().min(0).max(1000),
        carbG: z.coerce.number().min(0).max(1000),
      }),
    )
    .min(1, { error: "Ajoute au moins un aliment." }),
});

export type SaveScanFormState = { error?: string } | undefined;

export async function saveMealScanItems(
  _prevState: SaveScanFormState,
  formData: FormData,
): Promise<SaveScanFormState> {
  const user = await requireUser();

  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("itemsJson") ?? "[]"));
  } catch {
    return { error: "Données invalides." };
  }

  const validated = SaveScanSchema.safeParse({
    date: formData.get("date"),
    mealType: formData.get("mealType"),
    items,
  });
  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Données invalides." };
  }

  const { date, mealType, items: parsedItems } = validated.data;

  await prisma.foodLog.createMany({
    data: parsedItems.map((item) => ({
      userId: user.id,
      date: new Date(date),
      mealType,
      description: item.name,
      kcal: item.kcal,
      proteinG: item.proteinG,
      fatG: item.fatG,
      carbG: item.carbG,
      source: "PHOTO_SCAN",
    })),
  });

  revalidatePath("/nutrition");
  revalidatePath("/dashboard");
  redirect("/nutrition");
}
