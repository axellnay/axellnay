import * as z from "zod";

export const MealScanItemSchema = z.object({
  name: z.string().describe("Nom de l'aliment identifié, en français."),
  quantity: z.string().describe("Quantité estimée, ex: '150 g', '1 portion'."),
  kcal: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(500),
  fatG: z.number().min(0).max(500),
  carbG: z.number().min(0).max(500),
});

export const MealScanResultSchema = z.object({
  items: z
    .array(MealScanItemSchema)
    .max(8)
    .describe("Aliments distincts visibles sur la photo, au plus 8."),
  confidence: z
    .enum(["low", "medium", "high"])
    .describe("Confiance globale dans cette estimation."),
});

export type MealScanResult = z.infer<typeof MealScanResultSchema>;
