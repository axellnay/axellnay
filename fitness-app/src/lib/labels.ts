import {
  DailyActivityLevel,
  DietaryPreference,
  EquipmentAccess,
  ExperienceLevel,
  Goal,
  MuscleGroup,
  PhotoAngle,
  Sex,
} from "@/generated/prisma/client";

export const GOAL_LABELS: Record<Goal, string> = {
  WEIGHT_LOSS: "Perte de poids",
  MUSCLE_GAIN: "Prise de muscle",
  RECOMPOSITION: "Recomposition (perte de gras + muscle)",
  MAINTENANCE: "Entretien",
};

export const SEX_LABELS: Record<Sex, string> = {
  MALE: "Homme",
  FEMALE: "Femme",
  OTHER: "Autre",
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  BEGINNER: "Débutant",
  INTERMEDIATE: "Intermédiaire",
  ADVANCED: "Avancé",
};

export const EQUIPMENT_LABELS: Record<EquipmentAccess, string> = {
  FULL_GYM: "Salle complète",
  HOME_LIMITED: "Matériel maison limité",
  BODYWEIGHT_ONLY: "Poids du corps uniquement",
};

export const ACTIVITY_LABELS: Record<DailyActivityLevel, { label: string; hint: string }> = {
  SEDENTARY: { label: "Sédentaire", hint: "Travail de bureau, peu de marche" },
  LIGHT: { label: "Légèrement actif", hint: "Marche occasionnelle dans la journée" },
  MODERATE: { label: "Modérément actif", hint: "Debout / en mouvement une bonne partie de la journée" },
  ACTIVE: { label: "Actif", hint: "Métier physique ou beaucoup de marche" },
  VERY_ACTIVE: { label: "Très actif", hint: "Métier très physique, gros volume d'activité" },
};

export const DIET_LABELS: Record<DietaryPreference, string> = {
  OMNIVORE: "Omnivore",
  VEGETARIAN: "Végétarien",
  VEGAN: "Végan",
};

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  CHEST: "Pectoraux / buste",
  BACK: "Dos",
  SHOULDERS: "Épaules",
  BICEPS: "Biceps",
  TRICEPS: "Triceps",
  ABS: "Abdos",
  GLUTES: "Fessiers",
  QUADS: "Quadriceps",
  HAMSTRINGS: "Ischio-jambiers",
  CALVES: "Mollets",
  FULL_BODY: "Corps entier",
  CARDIO: "Cardio",
};

// Subset offered as "priority zones" in onboarding - FULL_BODY/CARDIO aren't
// meaningful "zones" to prioritize.
export const PRIORITY_MUSCLE_GROUPS: MuscleGroup[] = [
  "GLUTES",
  "ABS",
  "CHEST",
  "BACK",
  "SHOULDERS",
  "BICEPS",
  "TRICEPS",
  "QUADS",
  "HAMSTRINGS",
  "CALVES",
];

export const PHOTO_ANGLE_LABELS: Record<PhotoAngle, string> = {
  FRONT: "Face",
  SIDE: "Profil",
  BACK: "Dos",
  OTHER: "Autre",
};

export const SPLIT_TYPE_LABELS: Record<string, string> = {
  FULL_BODY: "Full Body",
  UPPER_LOWER: "Upper / Lower",
  PUSH_PULL_LEGS: "Push / Pull / Legs",
};

export const MEAL_TYPE_LABELS: Record<string, string> = {
  BREAKFAST: "Petit-déjeuner",
  LUNCH: "Déjeuner",
  DINNER: "Dîner",
  SNACK: "Collation",
};
