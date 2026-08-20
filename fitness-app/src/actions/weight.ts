"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { WeighInSchema, type WeighInFormState } from "@/lib/validation/weight";

export async function addWeighIn(
  _prevState: WeighInFormState,
  formData: FormData,
): Promise<WeighInFormState> {
  const user = await requireUser();

  const validated = WeighInSchema.safeParse({
    date: formData.get("date"),
    weightKg: formData.get("weightKg"),
    note: formData.get("note"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors as NonNullable<WeighInFormState>["errors"] };
  }

  const { date, weightKg, note } = validated.data;

  await prisma.bodyWeightLog.create({
    data: { userId: user.id, date: new Date(date), weightKg, note: note ?? null },
  });

  revalidatePath("/progress/weight");
  revalidatePath("/dashboard");
  return undefined;
}

export async function deleteWeighIn(id: string) {
  const user = await requireUser();
  await prisma.bodyWeightLog.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/progress/weight");
  revalidatePath("/dashboard");
}
