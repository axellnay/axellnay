import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  EquipmentAccess,
  Exercise,
  ExperienceLevel,
  Goal,
  MuscleGroup,
  SplitType,
} from "@/generated/prisma/client";

const EQUIPMENT_ORDER: EquipmentAccess[] = ["BODYWEIGHT_ONLY", "HOME_LIMITED", "FULL_GYM"];
const LEVEL_ORDER: ExperienceLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

function tiersUpTo(access: EquipmentAccess) {
  return EQUIPMENT_ORDER.slice(0, EQUIPMENT_ORDER.indexOf(access) + 1);
}

function levelsUpTo(level: ExperienceLevel) {
  return LEVEL_ORDER.slice(0, LEVEL_ORDER.indexOf(level) + 1);
}

function chooseSplitType(sessionsPerWeek: number): SplitType {
  if (sessionsPerWeek <= 3) return "FULL_BODY";
  if (sessionsPerWeek <= 5) return "UPPER_LOWER";
  return "PUSH_PULL_LEGS";
}

type DayTemplate = { name: string; groups: MuscleGroup[] };

function buildDayTemplates(splitType: SplitType, sessionsPerWeek: number): DayTemplate[] {
  if (splitType === "FULL_BODY") {
    return Array.from({ length: sessionsPerWeek }, (_, i) => ({
      name: `Full Body ${i + 1}`,
      groups: ["QUADS", "GLUTES", "BACK", "CHEST", "SHOULDERS", "HAMSTRINGS", "ABS"],
    }));
  }

  if (splitType === "UPPER_LOWER") {
    const upper: MuscleGroup[] = ["CHEST", "BACK", "SHOULDERS", "BICEPS", "TRICEPS", "ABS"];
    const lower: MuscleGroup[] = ["QUADS", "GLUTES", "HAMSTRINGS", "CALVES", "ABS"];
    return Array.from({ length: sessionsPerWeek }, (_, i) => {
      const isUpper = i % 2 === 0;
      const letter = String.fromCharCode(65 + Math.floor(i / 2));
      return { name: `${isUpper ? "Upper" : "Lower"} ${letter}`, groups: isUpper ? upper : lower };
    });
  }

  // PUSH_PULL_LEGS
  const cycle: { name: string; groups: MuscleGroup[] }[] = [
    { name: "Push", groups: ["CHEST", "SHOULDERS", "TRICEPS", "ABS"] },
    { name: "Pull", groups: ["BACK", "BICEPS", "ABS"] },
    { name: "Legs", groups: ["QUADS", "GLUTES", "HAMSTRINGS", "CALVES"] },
  ];
  return Array.from({ length: sessionsPerWeek }, (_, i) => {
    const letter = String.fromCharCode(65 + Math.floor(i / 3));
    const slot = cycle[i % 3];
    return { name: `${slot.name} ${letter}`, groups: slot.groups };
  });
}

function orderByPriority(groups: MuscleGroup[], priority: MuscleGroup[]) {
  return [...groups].sort((a, b) => {
    const ra = priority.includes(a) ? priority.indexOf(a) : Infinity;
    const rb = priority.includes(b) ? priority.indexOf(b) : Infinity;
    return ra - rb; // stable sort: ties keep template order
  });
}

function rotate<T>(arr: T[], offset: number): T[] {
  if (arr.length === 0) return arr;
  const o = offset % arr.length;
  return [...arr.slice(o), ...arr.slice(0, o)];
}

function pickExercisesForGroup(
  pool: Exercise[],
  group: MuscleGroup,
  count: number,
  offset: number,
): Exercise[] {
  const candidates = [...pool]
    .filter((e) => e.muscleGroups.includes(group))
    .sort((a, b) => Number(b.isCompound) - Number(a.isCompound));
  return rotate(candidates, offset).slice(0, count);
}

type SetScheme = { sets: number; repsMin: number; repsMax: number; restSeconds: number };

const GOAL_SCHEME: Record<Goal, (isCompound: boolean) => SetScheme> = {
  MUSCLE_GAIN: (isCompound) =>
    isCompound
      ? { sets: 4, repsMin: 6, repsMax: 10, restSeconds: 120 }
      : { sets: 3, repsMin: 8, repsMax: 12, restSeconds: 75 },
  WEIGHT_LOSS: () => ({ sets: 3, repsMin: 12, repsMax: 15, restSeconds: 45 }),
  RECOMPOSITION: (isCompound) =>
    isCompound
      ? { sets: 4, repsMin: 8, repsMax: 12, restSeconds: 90 }
      : { sets: 3, repsMin: 10, repsMax: 14, restSeconds: 60 },
  MAINTENANCE: () => ({ sets: 3, repsMin: 10, repsMax: 12, restSeconds: 75 }),
};

function setsRepsRest(goal: Goal, level: ExperienceLevel, isCompound: boolean): SetScheme {
  const base = GOAL_SCHEME[goal](isCompound);
  if (level === "BEGINNER") return { ...base, sets: Math.max(2, base.sets - 1) };
  return base;
}

function maxExercisesForDuration(minutes: number) {
  if (minutes <= 30) return 4;
  if (minutes <= 45) return 6;
  if (minutes <= 60) return 8;
  return 9;
}

const CARDIO_FOCUSED_GOALS: Goal[] = ["WEIGHT_LOSS", "RECOMPOSITION"];

export async function generateWorkoutPlan(profile: {
  sessionsPerWeek: number;
  sessionDurationMinutes: number;
  equipmentAccess: EquipmentAccess;
  experienceLevel: ExperienceLevel;
  priorityMuscleGroups: MuscleGroup[];
  goal: Goal;
}) {
  const splitType = chooseSplitType(profile.sessionsPerWeek);

  const exercises = await prisma.exercise.findMany({
    where: {
      equipment: { in: tiersUpTo(profile.equipmentAccess) },
      minLevel: { in: levelsUpTo(profile.experienceLevel) },
    },
  });

  const dayTemplates = buildDayTemplates(splitType, profile.sessionsPerWeek);
  const maxExercises = maxExercisesForDuration(profile.sessionDurationMinutes);

  const days = dayTemplates.map((template, dayIndex) => {
    const orderedGroups = orderByPriority(template.groups, profile.priorityMuscleGroups);
    const usedIds = new Set<string>();
    const picked: { exercise: Exercise; isCardioFinisher?: boolean }[] = [];

    for (const group of orderedGroups) {
      const isPriority = profile.priorityMuscleGroups.includes(group);
      const pool = exercises.filter((e) => !usedIds.has(e.id));
      const picks = pickExercisesForGroup(pool, group, isPriority ? 2 : 1, dayIndex);
      for (const exercise of picks) {
        usedIds.add(exercise.id);
        picked.push({ exercise });
      }
    }

    if (CARDIO_FOCUSED_GOALS.includes(profile.goal)) {
      const cardioPool = exercises.filter(
        (e) => e.muscleGroups.includes("CARDIO") && !usedIds.has(e.id),
      );
      const [cardioPick] = rotate(cardioPool, dayIndex);
      if (cardioPick) {
        usedIds.add(cardioPick.id);
        picked.push({ exercise: cardioPick, isCardioFinisher: true });
      }
    }

    const trimmed = picked.slice(0, maxExercises);

    return {
      name: template.name,
      order: dayIndex,
      focusAreas: Array.from(new Set(orderedGroups)),
      exercises: trimmed.map(({ exercise, isCardioFinisher }, order) => ({
        exerciseId: exercise.id,
        order,
        ...(isCardioFinisher
          ? {
              sets: 1,
              repsMin: 1,
              repsMax: 1,
              restSeconds: 0,
              notes: "20-30 min à intensité modérée, en fin de séance.",
            }
          : setsRepsRest(profile.goal, profile.experienceLevel, exercise.isCompound)),
      })),
    };
  });

  return { splitType, sessionsPerWeek: profile.sessionsPerWeek, days };
}
