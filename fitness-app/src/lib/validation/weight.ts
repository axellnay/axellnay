import * as z from "zod";

export const WeighInSchema = z.object({
  date: z.string().min(1, { error: "Date requise." }),
  weightKg: z.coerce
    .number({ error: "Poids requis." })
    .min(20, { error: "Merci de vérifier le poids." })
    .max(400, { error: "Merci de vérifier le poids." }),
  note: z
    .string()
    .trim()
    .max(300, { error: "300 caractères maximum." })
    .optional()
    .transform((v) => v || undefined),
});

export type WeighInFormState =
  | { errors?: Partial<Record<"date" | "weightKg" | "note", string[]>> }
  | undefined;
