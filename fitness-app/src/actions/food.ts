"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { FoodLogSchema, type FoodLogFormState } from "@/lib/validation/food";

export async function addFoodLog(
  _prevState: FoodLogFormState,
  formData: FormData,
): Promise<FoodLogFormState> {
  const user = await requireUser();

  const validated = FoodLogSchema.safeParse({
    date: formData.get("date"),
    mealType: formData.get("mealType"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    unit: formData.get("unit"),
    kcal: formData.get("kcal"),
    proteinG: formData.get("proteinG"),
    fatG: formData.get("fatG"),
    carbG: formData.get("carbG"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors as NonNullable<FoodLogFormState>["errors"] };
  }

  const { date, quantity, unit, ...rest } = validated.data;

  await prisma.foodLog.create({
    data: {
      userId: user.id,
      date: new Date(date),
      quantity: quantity ?? null,
      unit: unit ?? null,
      source: "MANUAL",
      ...rest,
    },
  });

  revalidatePath("/nutrition");
  revalidatePath("/dashboard");
  return undefined;
}

export async function deleteFoodLog(id: string) {
  const user = await requireUser();
  await prisma.foodLog.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/nutrition");
  revalidatePath("/dashboard");
}
