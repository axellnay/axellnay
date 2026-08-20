import * as z from "zod";

export const WorkoutSetInput = z.object({
  reps: z.coerce.number().int().min(1, { error: "Au moins 1 répétition." }).max(999),
  weightKg: z.coerce.number().min(0, { error: "Poids invalide." }).max(1000),
});

export const WorkoutLogExerciseInput = z.object({
  exerciseId: z.string().min(1),
  sets: z.array(WorkoutSetInput).min(1, { error: "Ajoute au moins une série." }),
});

export const WorkoutLogSchema = z.object({
  date: z.string().min(1, { error: "Date requise." }),
  name: z.string().trim().min(1, { error: "Nom de séance requis." }).max(120),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => v || undefined),
  // The hidden input for this only renders when a program day is selected
  // (see workout-log-form.tsx), so formData.get() returns null rather than
  // undefined when it's absent - .nullable() covers that, .optional() alone
  // does not.
  programDayId: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v || undefined),
  exercises: z.array(WorkoutLogExerciseInput).min(1, { error: "Ajoute au moins un exercice." }),
});

export type WorkoutLogFormState = { error?: string } | undefined;
