import * as z from "zod";
import {
  DailyActivityLevel,
  DietaryPreference,
  EquipmentAccess,
  ExperienceLevel,
  Goal,
  MuscleGroup,
  Sex,
} from "@/generated/prisma/client";
import { ALLERGEN_CODES } from "@/lib/generator/meal-library";

/** Turns a comma-separated free-text field into a trimmed, deduped string array. */
function listField() {
  return z
    .string()
    .optional()
    .transform((value) =>
      (value ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .filter((item, index, arr) => arr.indexOf(item) === index),
    );
}

export const ProfileSchema = z.object({
  age: z.coerce.number({ error: "Âge requis." }).int().min(13, { error: "13 ans minimum." }).max(100, {
    error: "Merci de vérifier l'âge saisi.",
  }),
  sex: z.enum(Sex, { error: "Sexe requis." }),
  heightCm: z.coerce
    .number({ error: "Taille requise." })
    .min(100, { error: "Merci de vérifier la taille." })
    .max(250, { error: "Merci de vérifier la taille." }),
  currentWeightKg: z.coerce
    .number({ error: "Poids requis." })
    .min(30, { error: "Merci de vérifier le poids." })
    .max(300, { error: "Merci de vérifier le poids." }),

  goal: z.enum(Goal, { error: "Objectif requis." }),
  priorityMuscleGroups: z.array(z.enum(MuscleGroup)).max(10).default([]),

  sessionsPerWeek: z.coerce
    .number({ error: "Nombre de séances requis." })
    .int()
    .min(1, { error: "Au moins 1 séance par semaine." })
    .max(14, { error: "Maximum 14 séances par semaine." }),
  sessionDurationMinutes: z.coerce
    .number({ error: "Durée requise." })
    .int()
    .min(15, { error: "15 minutes minimum." })
    .max(180, { error: "Maximum 180 minutes." }),
  equipmentAccess: z.enum(EquipmentAccess, { error: "Accès matériel requis." }),
  experienceLevel: z.enum(ExperienceLevel, { error: "Niveau requis." }),
  dailyActivityLevel: z.enum(DailyActivityLevel, { error: "Niveau d'activité requis." }),

  allergies: z.array(z.enum(ALLERGEN_CODES)).default([]),
  allergiesOther: z
    .string()
    .trim()
    .max(300, { error: "300 caractères maximum." })
    .optional()
    .transform((v) => (v ? v : null)),
  dietaryPreference: z.enum(DietaryPreference, { error: "Préférence alimentaire requise." }),
  dislikedFoods: listField(),
  preferredFoods: listField(),

  batchCookingOk: z.coerce.boolean().default(false),
  cookingTimePerMealMin: z.coerce
    .number({ error: "Temps de préparation requis." })
    .int()
    .min(5, { error: "5 minutes minimum." })
    .max(180, { error: "Maximum 180 minutes." }),
});

export type ProfileFormState =
  | {
      errors?: Partial<Record<keyof z.infer<typeof ProfileSchema>, string[]>>;
    }
  | undefined;
