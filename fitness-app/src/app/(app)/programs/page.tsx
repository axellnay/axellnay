import { requireProfile } from "@/lib/dal";
import { getActiveNutritionProgram, getActiveWorkoutProgram } from "@/lib/queries/programs";
import { Card, CardTitle } from "@/components/ui/card";
import { SubmitButton, LinkButton } from "@/components/ui/button";
import { regenerateProgram } from "@/actions/programs";
import { GOAL_LABELS, MEAL_TYPE_LABELS, MUSCLE_GROUP_LABELS, SPLIT_TYPE_LABELS } from "@/lib/labels";
import type { MealSuggestion, MealType } from "@/generated/prisma/client";

export default async function ProgramsPage() {
  const { id: userId, profile } = await requireProfile();
  const [nutritionProgram, workoutProgram] = await Promise.all([
    getActiveNutritionProgram(userId),
    getActiveWorkoutProgram(userId),
  ]);

  const mealsByType = (nutritionProgram?.meals ?? []).reduce<Record<string, MealSuggestion[]>>(
    (acc, meal) => {
      (acc[meal.mealType] ??= []).push(meal);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Mon programme</h1>
        <p className="text-muted">Généré à partir de ton profil ({GOAL_LABELS[profile.goal]}).</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/onboarding" variant="secondary">
          Modifier mon profil
        </LinkButton>
        <form action={regenerateProgram}>
          <SubmitButton pendingText="Génération…" variant="secondary">
            Régénérer le programme
          </SubmitButton>
        </form>
      </div>

      {nutritionProgram ? (
        <Card>
          <CardTitle>Nutrition</CardTitle>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Maintenance" value={`${nutritionProgram.tdeeKcal} kcal`} />
            <Stat label="Objectif" value={`${nutritionProgram.targetKcal} kcal`} />
            <Stat label="Protéines" value={`${nutritionProgram.proteinG} g`} />
            <Stat label="Lipides" value={`${nutritionProgram.fatG} g`} />
          </div>
          <p className="mt-2 text-sm text-muted">Glucides : {nutritionProgram.carbG} g</p>

          <div className="mt-6 space-y-5">
            {(["BREAKFAST", "LUNCH", "DINNER", "SNACK"] satisfies MealType[]).map((type) => {
              const meals = mealsByType[type];
              if (!meals?.length) return null;
              return (
                <div key={type}>
                  <h3 className="text-sm font-semibold text-foreground">{MEAL_TYPE_LABELS[type]}</h3>
                  <div className="mt-2 space-y-2">
                    {meals.map((meal) => (
                      <div key={meal.id} className="rounded-lg border border-card-border p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-foreground">{meal.name}</p>
                          <p className="shrink-0 text-sm text-muted">{meal.approxKcal} kcal</p>
                        </div>
                        <p className="mt-1 text-xs text-muted">{meal.description}</p>
                        <p className="mt-1 text-xs text-muted">
                          P {meal.proteinG}g · L {meal.fatG}g · G {meal.carbG}g
                          {meal.batchFriendly ? " · adapté au batch cooking" : ""} · ~{meal.prepMinutes}{" "}
                          min
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {profile.allergiesOther && (
            <p className="mt-4 text-xs text-muted">
              Rappel : vérifie aussi manuellement — {profile.allergiesOther}
            </p>
          )}
        </Card>
      ) : (
        <Card>
          <p className="text-muted">Aucun programme nutrition généré pour le moment.</p>
        </Card>
      )}

      {workoutProgram ? (
        <Card>
          <CardTitle>Sport</CardTitle>
          <p className="mt-1 text-sm text-muted">
            Split {SPLIT_TYPE_LABELS[workoutProgram.splitType]} · {workoutProgram.sessionsPerWeek}{" "}
            séances/semaine
          </p>
          <div className="mt-4 space-y-4">
            {workoutProgram.days.map((day) => (
              <div key={day.id} className="rounded-lg border border-card-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground">{day.name}</p>
                  <p className="text-xs text-muted">
                    {day.focusAreas.map((g) => MUSCLE_GROUP_LABELS[g]).join(" · ")}
                  </p>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {day.exercises.map((ex) => (
                    <li key={ex.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-foreground">{ex.exercise.name}</span>
                      <span className="shrink-0 text-muted">
                        {ex.notes ?? `${ex.sets} x ${ex.repsMin}-${ex.repsMax} · repos ${ex.restSeconds}s`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-muted">Aucun programme sport généré pour le moment.</p>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}
