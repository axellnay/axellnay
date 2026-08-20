import * as z from "zod";
import { MealType } from "@/generated/prisma/client";

function optionalNumber(max: number) {
  return z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.coerce.number().min(0).max(max).optional(),
  );
}

export const FoodLogSchema = z.object({
  date: z.string().min(1, { error: "Date requise." }),
  mealType: z.enum(MealType, { error: "Repas requis." }),
  description: z
    .string()
    .trim()
    .min(1, { error: "Description requise." })
    .max(200, { error: "200 caractères maximum." }),
  quantity: optionalNumber(100000),
  unit: z
    .string()
    .trim()
    .max(30, { error: "30 caractères maximum." })
    .optional()
    .transform((v) => v || undefined),
  kcal: z.coerce.number({ error: "Calories requises." }).int().min(0).max(10000),
  proteinG: z.coerce.number({ error: "Protéines requises." }).min(0).max(1000),
  fatG: z.coerce.number({ error: "Lipides requis." }).min(0).max(1000),
  carbG: z.coerce.number({ error: "Glucides requis." }).min(0).max(1000),
});

export type FoodLogFormState =
  | {
      errors?: Partial<Record<keyof z.infer<typeof FoodLogSchema>, string[]>>;
    }
  | undefined;
