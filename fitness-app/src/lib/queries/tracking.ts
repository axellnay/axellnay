import "server-only";
import { endOfDay, startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";

export function getLatestWeighIn(userId: string) {
  return prisma.bodyWeightLog.findFirst({ where: { userId }, orderBy: { date: "desc" } });
}

export function getRecentWorkoutLogs(userId: string, limit = 5) {
  return prisma.workoutLog.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: limit,
    include: { exercises: { orderBy: { order: "asc" }, include: { exercise: true, sets: true } } },
  });
}

export function getAllExercises() {
  return prisma.exercise.findMany({ orderBy: { name: "asc" } });
}

export type ExerciseProgressSeries = {
  exerciseId: string;
  exerciseName: string;
  points: { date: string; maxWeightKg: number }[];
};

/** Best (heaviest) set per exercise per day, across every logged session - the raw data for progression charts. */
export async function getExerciseProgressSeries(userId: string): Promise<ExerciseProgressSeries[]> {
  const sets = await prisma.workoutSet.findMany({
    where: { workoutLogExercise: { workoutLog: { userId } } },
    select: {
      weightKg: true,
      workoutLogExercise: {
        select: {
          exercise: { select: { id: true, name: true } },
          workoutLog: { select: { date: true } },
        },
      },
    },
  });

  const byExercise = new Map<string, { exerciseName: string; byDate: Map<string, number> }>();

  for (const set of sets) {
    const { id: exerciseId, name: exerciseName } = set.workoutLogExercise.exercise;
    const dateKey = set.workoutLogExercise.workoutLog.date.toISOString().slice(0, 10);

    if (!byExercise.has(exerciseId)) byExercise.set(exerciseId, { exerciseName, byDate: new Map() });
    const entry = byExercise.get(exerciseId)!;
    entry.byDate.set(dateKey, Math.max(entry.byDate.get(dateKey) ?? 0, set.weightKg));
  }

  return Array.from(byExercise.entries())
    .map(([exerciseId, { exerciseName, byDate }]) => ({
      exerciseId,
      exerciseName,
      points: Array.from(byDate.entries())
        .map(([date, maxWeightKg]) => ({ date, maxWeightKg }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    }))
    .sort((a, b) => a.exerciseName.localeCompare(b.exerciseName));
}

export async function getFoodTotalsForDay(userId: string, day: Date) {
  const logs = await prisma.foodLog.findMany({
    where: { userId, date: { gte: startOfDay(day), lte: endOfDay(day) } },
    orderBy: { createdAt: "asc" },
  });
  const totals = logs.reduce(
    (acc, log) => ({
      kcal: acc.kcal + log.kcal,
      proteinG: acc.proteinG + log.proteinG,
      fatG: acc.fatG + log.fatG,
      carbG: acc.carbG + log.carbG,
    }),
    { kcal: 0, proteinG: 0, fatG: 0, carbG: 0 },
  );
  return { logs, totals };
}
