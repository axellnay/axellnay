"use client";

import { useActionState, useState } from "react";
import { saveProfile } from "@/actions/profile";
import { Field, Input, Select, Textarea, Checkbox, Label, FieldError } from "@/components/ui/field";
import { SubmitButton, Button } from "@/components/ui/button";
import {
  ACTIVITY_LABELS,
  DIET_LABELS,
  EQUIPMENT_LABELS,
  EXPERIENCE_LABELS,
  GOAL_LABELS,
  MUSCLE_GROUP_LABELS,
  PRIORITY_MUSCLE_GROUPS,
  SEX_LABELS,
} from "@/lib/labels";
import { ALLERGEN_CODES, ALLERGEN_LABELS } from "@/lib/generator/meal-library";
import type { DailyActivityLevel, Goal, MuscleGroup, Sex } from "@/generated/prisma/client";

type ExistingProfile = {
  age: number;
  sex: Sex;
  heightCm: number;
  currentWeightKg: number;
  goal: Goal;
  priorityMuscleGroups: MuscleGroup[];
  sessionsPerWeek: number;
  sessionDurationMinutes: number;
  equipmentAccess: string;
  experienceLevel: string;
  dailyActivityLevel: DailyActivityLevel;
  allergies: string[];
  allergiesOther: string | null;
  dietaryPreference: string;
  dislikedFoods: string[];
  preferredFoods: string[];
  batchCookingOk: boolean;
  cookingTimePerMealMin: number;
} | null;

const STEPS = ["Toi", "Objectif", "Entraînement", "Alimentation"] as const;

const STEP_FIELDS: Record<number, string[]> = {
  0: ["age", "sex", "heightCm", "currentWeightKg"],
  1: ["goal", "priorityMuscleGroups"],
  2: [
    "sessionsPerWeek",
    "sessionDurationMinutes",
    "equipmentAccess",
    "experienceLevel",
    "dailyActivityLevel",
  ],
  3: [
    "dietaryPreference",
    "allergies",
    "allergiesOther",
    "dislikedFoods",
    "preferredFoods",
    "batchCookingOk",
    "cookingTimePerMealMin",
  ],
};

function findFirstErrorStep(errors: Record<string, string[] | undefined> | undefined) {
  if (!errors) return null;
  const erroredKeys = Object.keys(errors);
  const stepEntry = Object.entries(STEP_FIELDS).find(([, fields]) =>
    fields.some((f) => erroredKeys.includes(f)),
  );
  return stepEntry ? Number(stepEntry[0]) : null;
}

export function OnboardingForm({ existingProfile }: { existingProfile: ExistingProfile }) {
  const [state, action] = useActionState(saveProfile, undefined);
  const [step, setStep] = useState(0);

  // Jump to the step containing the first validation error whenever a new
  // submission result comes back. Adjusting state during render (rather than
  // in a useEffect) avoids an extra cascading render - see
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [handledErrors, setHandledErrors] = useState(state?.errors);
  if (state?.errors !== handledErrors) {
    setHandledErrors(state?.errors);
    const firstErrorStep = findFirstErrorStep(state?.errors);
    if (firstErrorStep !== null) setStep(firstErrorStep);
  }

  const isLastStep = step === STEPS.length - 1;

  return (
    <form action={action} className="mt-6">
      <ol className="mb-8 flex items-center gap-2 text-xs font-medium text-muted">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                i <= step ? "bg-accent text-accent-foreground" : "bg-card border border-card-border"
              }`}
            >
              {i + 1}
            </span>
            <span className={i === step ? "text-foreground" : ""}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-card-border" />}
          </li>
        ))}
      </ol>

      <div className={step === 0 ? "space-y-4" : "hidden"}>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Âge" htmlFor="age" errors={state?.errors?.age}>
            <Input
              id="age"
              name="age"
              type="number"
              min={13}
              max={100}
              required
              defaultValue={existingProfile?.age}
            />
          </Field>
          <Field label="Sexe" htmlFor="sex" errors={state?.errors?.sex}>
            <Select id="sex" name="sex" required defaultValue={existingProfile?.sex ?? ""}>
              <option value="" disabled>
                Choisir…
              </option>
              {Object.entries(SEX_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Taille (cm)" htmlFor="heightCm" errors={state?.errors?.heightCm}>
            <Input
              id="heightCm"
              name="heightCm"
              type="number"
              step="0.1"
              min={100}
              max={250}
              required
              defaultValue={existingProfile?.heightCm}
            />
          </Field>
          <Field label="Poids actuel (kg)" htmlFor="currentWeightKg" errors={state?.errors?.currentWeightKg}>
            <Input
              id="currentWeightKg"
              name="currentWeightKg"
              type="number"
              step="0.1"
              min={30}
              max={300}
              required
              defaultValue={existingProfile?.currentWeightKg}
            />
          </Field>
        </div>
      </div>

      <div className={step === 1 ? "space-y-5" : "hidden"}>
        <div>
          <Label htmlFor="goal">Objectif principal</Label>
          <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(GOAL_LABELS).map(([value, label]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-card-border bg-card px-3 py-2.5 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent/10"
              >
                <input
                  type="radio"
                  name="goal"
                  value={value}
                  required
                  defaultChecked={existingProfile?.goal === value}
                  className="accent-[var(--accent)]"
                />
                {label}
              </label>
            ))}
          </div>
          <FieldError messages={state?.errors?.goal} />
        </div>

        <div>
          <Label htmlFor="priorityMuscleGroups">Zones à travailler en priorité</Label>
          <p className="mb-1.5 text-xs text-muted">
            Ces zones seront placées en tête de tes séances.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRIORITY_MUSCLE_GROUPS.map((group) => (
              <Checkbox
                key={group}
                name="priorityMuscleGroups"
                value={group}
                label={MUSCLE_GROUP_LABELS[group]}
                defaultChecked={existingProfile?.priorityMuscleGroups.includes(group)}
              />
            ))}
          </div>
          <FieldError messages={state?.errors?.priorityMuscleGroups} />
        </div>
      </div>

      <div className={step === 2 ? "space-y-4" : "hidden"}>
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Séances par semaine"
            htmlFor="sessionsPerWeek"
            errors={state?.errors?.sessionsPerWeek}
          >
            <Input
              id="sessionsPerWeek"
              name="sessionsPerWeek"
              type="number"
              min={1}
              max={14}
              required
              defaultValue={existingProfile?.sessionsPerWeek ?? 3}
            />
          </Field>
          <Field
            label="Durée par séance (min)"
            htmlFor="sessionDurationMinutes"
            errors={state?.errors?.sessionDurationMinutes}
          >
            <Input
              id="sessionDurationMinutes"
              name="sessionDurationMinutes"
              type="number"
              min={15}
              max={180}
              step={5}
              required
              defaultValue={existingProfile?.sessionDurationMinutes ?? 45}
            />
          </Field>
        </div>
        <Field label="Accès matériel" htmlFor="equipmentAccess" errors={state?.errors?.equipmentAccess}>
          <Select
            id="equipmentAccess"
            name="equipmentAccess"
            required
            defaultValue={existingProfile?.equipmentAccess ?? ""}
          >
            <option value="" disabled>
              Choisir…
            </option>
            {Object.entries(EQUIPMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Niveau d'expérience" htmlFor="experienceLevel" errors={state?.errors?.experienceLevel}>
          <Select
            id="experienceLevel"
            name="experienceLevel"
            required
            defaultValue={existingProfile?.experienceLevel ?? ""}
          >
            <option value="" disabled>
              Choisir…
            </option>
            {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Niveau d'activité quotidien (hors sport)"
          htmlFor="dailyActivityLevel"
          errors={state?.errors?.dailyActivityLevel}
        >
          <Select
            id="dailyActivityLevel"
            name="dailyActivityLevel"
            required
            defaultValue={existingProfile?.dailyActivityLevel ?? "LIGHT"}
          >
            {Object.entries(ACTIVITY_LABELS).map(([value, { label, hint }]) => (
              <option key={value} value={value}>
                {label} — {hint}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className={step === 3 ? "space-y-5" : "hidden"}>
        <Field
          label="Préférence alimentaire"
          htmlFor="dietaryPreference"
          errors={state?.errors?.dietaryPreference}
        >
          <Select
            id="dietaryPreference"
            name="dietaryPreference"
            required
            defaultValue={existingProfile?.dietaryPreference ?? "OMNIVORE"}
          >
            {Object.entries(DIET_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>

        <div>
          <Label htmlFor="allergies">Allergies / intolérances</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ALLERGEN_CODES.map((code) => (
              <Checkbox
                key={code}
                name="allergies"
                value={code}
                label={ALLERGEN_LABELS[code]}
                defaultChecked={existingProfile?.allergies.includes(code)}
              />
            ))}
          </div>
        </div>

        <Field label="Autres allergies (champ libre)" htmlFor="allergiesOther">
          <Input
            id="allergiesOther"
            name="allergiesOther"
            placeholder="ex: sésame, kiwi…"
            defaultValue={existingProfile?.allergiesOther ?? ""}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Aliments à éviter" htmlFor="dislikedFoods" hint="Séparés par des virgules">
            <Textarea
              id="dislikedFoods"
              name="dislikedFoods"
              placeholder="ex: brocolis, poisson"
              defaultValue={existingProfile?.dislikedFoods.join(", ")}
            />
          </Field>
          <Field label="Aliments préférés" htmlFor="preferredFoods" hint="Séparés par des virgules">
            <Textarea
              id="preferredFoods"
              name="preferredFoods"
              placeholder="ex: poulet, riz, avocat"
              defaultValue={existingProfile?.preferredFoods.join(", ")}
            />
          </Field>
        </div>

        <Checkbox
          name="batchCookingOk"
          label="Je peux faire du batch cooking (préparer plusieurs repas à l'avance)"
          defaultChecked={existingProfile?.batchCookingOk}
        />

        <Field
          label="Temps de préparation par repas (min)"
          htmlFor="cookingTimePerMealMin"
          errors={state?.errors?.cookingTimePerMealMin}
        >
          <Input
            id="cookingTimePerMealMin"
            name="cookingTimePerMealMin"
            type="number"
            min={5}
            max={180}
            step={5}
            required
            defaultValue={existingProfile?.cookingTimePerMealMin ?? 30}
          />
        </Field>
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)}>
            Précédent
          </Button>
        )}
        {!isLastStep && (
          <Button type="button" className="flex-1" onClick={() => setStep((s) => s + 1)}>
            Suivant
          </Button>
        )}
        {isLastStep && (
          <div className="flex-1">
            <SubmitButton pendingText="Génération du programme…">
              Générer mon programme
            </SubmitButton>
          </div>
        )}
      </div>
    </form>
  );
}
