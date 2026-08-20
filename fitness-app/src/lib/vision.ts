import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { MealScanResultSchema, type MealScanResult } from "@/lib/validation/meal-scan";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5";

const PROMPT =
  "Identifie les aliments visibles sur cette photo de repas. Pour chacun, estime une " +
  "quantité réaliste et les calories/macronutriments (protéines, lipides, glucides en " +
  "grammes) qu'elle représente. Regroupe les composants d'un même plat de façon sensée " +
  "plutôt que de lister chaque ingrédient séparément. Indique un niveau de confiance " +
  "global sur l'estimation.";

export type MealScanOutcome = { ok: true; result: MealScanResult } | { ok: false; error: string };

/**
 * Isolated so the rest of the app degrades gracefully when no API key is
 * configured (Functionality 6 "bonus" feature - see ARCHITECTURE.md).
 */
export async function estimateMealFromPhoto(
  base64: string,
  mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif",
): Promise<MealScanOutcome> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      ok: false,
      error: "Le scan photo n'est pas configuré sur ce serveur (ANTHROPIC_API_KEY manquante).",
    };
  }

  const client = new Anthropic();

  try {
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: PROMPT },
          ],
        },
      ],
      output_config: { format: zodOutputFormat(MealScanResultSchema) },
    });

    if (!response.parsed_output) {
      return { ok: false, error: "Impossible d'analyser cette photo. Réessaie ou remplis manuellement." };
    }
    return { ok: true, result: response.parsed_output };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return { ok: false, error: "Clé API invalide pour le scan photo." };
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, error: "Trop de demandes de scan pour le moment, réessaie dans un instant." };
    }
    if (error instanceof Anthropic.APIError) {
      return { ok: false, error: "Le service de scan photo est momentanément indisponible." };
    }
    throw error;
  }
}
