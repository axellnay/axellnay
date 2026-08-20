import { EquipmentAccess, ExperienceLevel, MuscleGroup } from "@/generated/prisma/client";

export type ExerciseSeed = {
  name: string;
  muscleGroups: MuscleGroup[];
  equipment: EquipmentAccess;
  minLevel: ExperienceLevel;
  isCompound: boolean;
  description?: string;
};

// Seed source of truth for the shared `Exercise` catalog table (see
// prisma/seed.ts). The workout generator (workout-plan.ts) reads exercises
// from the database, not from this array directly, so this file only needs
// to be re-run through the seed script after edits.
export const EXERCISE_CATALOG: ExerciseSeed[] = [
  // --- Glutes ---
  {
    name: "Hip thrust barre",
    muscleGroups: ["GLUTES", "HAMSTRINGS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: true,
    description: "Épaules calées sur un banc, barre sur les hanches, pousser le bassin vers le haut.",
  },
  {
    name: "Hip thrust au sol",
    muscleGroups: ["GLUTES"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Squat bulgare haltères",
    muscleGroups: ["GLUTES", "QUADS"],
    equipment: "HOME_LIMITED",
    minLevel: "INTERMEDIATE",
    isCompound: true,
    description: "Pied arrière surélevé sur un banc, fente sur la jambe avant.",
  },
  {
    name: "Fentes marchées",
    muscleGroups: ["GLUTES", "QUADS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Soulevé de terre roumain barre",
    muscleGroups: ["GLUTES", "HAMSTRINGS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Soulevé de terre roumain haltères",
    muscleGroups: ["GLUTES", "HAMSTRINGS"],
    equipment: "HOME_LIMITED",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Kickback fessier à la poulie",
    muscleGroups: ["GLUTES"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Pont fessier avec élastique",
    muscleGroups: ["GLUTES"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Quads ---
  {
    name: "Squat barre",
    muscleGroups: ["QUADS", "GLUTES"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Presse à cuisses",
    muscleGroups: ["QUADS", "GLUTES"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Squat gobelet haltère",
    muscleGroups: ["QUADS", "GLUTES"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Squat au poids de corps",
    muscleGroups: ["QUADS", "GLUTES"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Leg extension",
    muscleGroups: ["QUADS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Chaise (gainage statique)",
    muscleGroups: ["QUADS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Hamstrings ---
  {
    name: "Leg curl allongé",
    muscleGroups: ["HAMSTRINGS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Good morning barre",
    muscleGroups: ["HAMSTRINGS", "GLUTES"],
    equipment: "FULL_GYM",
    minLevel: "ADVANCED",
    isCompound: true,
  },
  {
    name: "Curl ischios nordique assisté",
    muscleGroups: ["HAMSTRINGS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "ADVANCED",
    isCompound: false,
  },

  // --- Back ---
  {
    name: "Tractions pronation",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Tirage vertical poulie",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Rowing barre buste penché",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Rowing haltère unilatéral",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Tirage horizontal poulie basse",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Rowing élastique",
    muscleGroups: ["BACK", "BICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Superman (gainage lombaires)",
    muscleGroups: ["BACK"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Chest ---
  {
    name: "Développé couché barre",
    muscleGroups: ["CHEST", "TRICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Développé couché haltères",
    muscleGroups: ["CHEST", "TRICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Pompes",
    muscleGroups: ["CHEST", "TRICEPS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Écarté couché haltères",
    muscleGroups: ["CHEST"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Développé incliné barre",
    muscleGroups: ["CHEST", "SHOULDERS", "TRICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Dips pectoraux",
    muscleGroups: ["CHEST", "TRICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Pompes surélevées",
    muscleGroups: ["CHEST", "TRICEPS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: true,
  },

  // --- Shoulders ---
  {
    name: "Développé militaire barre",
    muscleGroups: ["SHOULDERS", "TRICEPS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Développé épaules haltères",
    muscleGroups: ["SHOULDERS", "TRICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Élévations latérales haltères",
    muscleGroups: ["SHOULDERS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Pike push-up",
    muscleGroups: ["SHOULDERS", "TRICEPS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Oiseau (élévations buste penché)",
    muscleGroups: ["SHOULDERS", "BACK"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Biceps ---
  {
    name: "Curl biceps barre",
    muscleGroups: ["BICEPS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Curl biceps haltères",
    muscleGroups: ["BICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Curl marteau haltères",
    muscleGroups: ["BICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Curl biceps élastique",
    muscleGroups: ["BICEPS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Triceps ---
  {
    name: "Extension triceps poulie haute",
    muscleGroups: ["TRICEPS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Extension triceps haltère nuque",
    muscleGroups: ["TRICEPS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Dips sur banc",
    muscleGroups: ["TRICEPS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: true,
  },
  {
    name: "Pompes serrées",
    muscleGroups: ["TRICEPS", "CHEST"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },

  // --- Abs ---
  {
    name: "Gainage planche",
    muscleGroups: ["ABS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Crunch",
    muscleGroups: ["ABS"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Relevé de jambes suspendu",
    muscleGroups: ["ABS"],
    equipment: "FULL_GYM",
    minLevel: "INTERMEDIATE",
    isCompound: false,
  },
  {
    name: "Crunch à la poulie haute",
    muscleGroups: ["ABS"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Russian twist haltère",
    muscleGroups: ["ABS"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Mountain climbers",
    muscleGroups: ["ABS", "CARDIO"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Calves ---
  {
    name: "Mollets debout à la machine",
    muscleGroups: ["CALVES"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Mollets debout haltères",
    muscleGroups: ["CALVES"],
    equipment: "HOME_LIMITED",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Montées sur pointes",
    muscleGroups: ["CALVES"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },

  // --- Full body ---
  {
    name: "Burpees",
    muscleGroups: ["FULL_BODY", "CARDIO"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Kettlebell swing",
    muscleGroups: ["FULL_BODY", "GLUTES"],
    equipment: "HOME_LIMITED",
    minLevel: "INTERMEDIATE",
    isCompound: true,
  },
  {
    name: "Clean & press",
    muscleGroups: ["FULL_BODY", "SHOULDERS"],
    equipment: "FULL_GYM",
    minLevel: "ADVANCED",
    isCompound: true,
  },

  // --- Cardio ---
  {
    name: "Marche inclinée (tapis)",
    muscleGroups: ["CARDIO"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
    description: "Tapis en pente (8-15%), allure marche, 30-45 min à intensité modérée.",
  },
  {
    name: "Vélo elliptique",
    muscleGroups: ["CARDIO"],
    equipment: "FULL_GYM",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Corde à sauter",
    muscleGroups: ["CARDIO"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },
  {
    name: "Marche rapide / course à pied",
    muscleGroups: ["CARDIO"],
    equipment: "BODYWEIGHT_ONLY",
    minLevel: "BEGINNER",
    isCompound: false,
  },
];
