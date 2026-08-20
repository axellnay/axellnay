"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { WorkoutLogSchema, type WorkoutLogFormState } from "@/lib/validation/workout";

export async function logWorkout(
  _prevState: WorkoutLogFormState,
  formData: FormData,
): Promise<WorkoutLogFormState> {
  const user = await requireUser();

  let exercises: unknown = [];
  try {
    exercises = JSON.parse(String(formData.get("exercisesJson") ?? "[]"));
  } catch {
    return { error: "Données de séance invalides." };
  }

  const validated = WorkoutLogSchema.safeParse({
    date: formData.get("date"),
    name: formData.get("name"),
    notes: formData.get("notes"),
    programDayId: formData.get("programDayId"),
    exercises,
  });

  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? "Données invalides." };
  }

  const data = validated.data;

  if (data.programDayId) {
    const day = await prisma.workoutProgramDay.findFirst({
      where: { id: data.programDayId, program: { userId: user.id } },
      select: { id: true },
    });
    if (!day) return { error: "Séance du programme introuvable." };
  }

  const exerciseIds = data.exercises.map((e) => e.exerciseId);
  const validCount = await prisma.exercise.count({ where: { id: { in: exerciseIds } } });
  if (validCount !== new Set(exerciseIds).size) {
    return { error: "Un des exercices sélectionnés est introuvable." };
  }

  await prisma.workoutLog.create({
    data: {
      userId: user.id,
      date: new Date(data.date),
      name: data.name,
      notes: data.notes ?? null,
      programDayId: data.programDayId ?? null,
      exercises: {
        create: data.exercises.map((ex, order) => ({
          exerciseId: ex.exerciseId,
          order,
          sets: {
            create: ex.sets.map((s, i) => ({
              setNumber: i + 1,
              reps: s.reps,
              weightKg: s.weightKg,
            })),
          },
        })),
      },
    },
  });

  revalidatePath("/workouts");
  revalidatePath("/dashboard");
  redirect("/workouts");
}

export async function deleteWorkoutLog(id: string) {
  const user = await requireUser();
  // Scoping the delete by userId (rather than looking up then deleting by id
  // alone) means a log id that isn't this user's is a silent no-op, not a leak.
  await prisma.workoutLog.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/workouts");
}
