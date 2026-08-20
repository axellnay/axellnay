import Link from "next/link";
import { requireProfile } from "@/lib/dal";
import { getActiveNutritionProgram, getActiveWorkoutProgram } from "@/lib/queries/programs";
import { getFoodTotalsForDay, getLatestWeighIn } from "@/lib/queries/tracking";
import { Card, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { GOAL_LABELS, SPLIT_TYPE_LABELS } from "@/lib/labels";

export default async function DashboardPage() {
  const { id: userId, name, profile } = await requireProfile();

  const [nutritionProgram, workoutProgram, latestWeighIn, { totals }] = await Promise.all([
    getActiveNutritionProgram(userId),
    getActiveWorkoutProgram(userId),
    getLatestWeighIn(userId),
    getFoodTotalsForDay(userId, new Date()),
  ]);

  const firstName = name.split(" ")[0];
  const nextDay = workoutProgram?.days[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Salut {firstName}</h1>
        <p className="text-muted">Objectif : {GOAL_LABELS[profile.goal]}</p>
      </div>

      {nutritionProgram && (
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Alimentation du jour</CardTitle>
            <Link href="/nutrition" className="text-sm font-medium text-accent hover:underline">
              Voir tout
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            <ProgressBar label="Calories" value={totals.kcal} max={nutritionProgram.targetKcal} unit=" kcal" />
            <ProgressBar label="Protéines" value={totals.proteinG} max={nutritionProgram.proteinG} unit="g" />
            <ProgressBar label="Lipides" value={totals.fatG} max={nutritionProgram.fatG} unit="g" />
            <ProgressBar label="Glucides" value={totals.carbG} max={nutritionProgram.carbG} unit="g" />
          </div>
        </Card>
      )}

      {workoutProgram && (
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Programme sport</CardTitle>
            <Link href="/programs" className="text-sm font-medium text-accent hover:underline">
              Voir le programme
            </Link>
          </div>
          <p className="mt-1 text-sm text-muted">
            Split {SPLIT_TYPE_LABELS[workoutProgram.splitType]} · {workoutProgram.sessionsPerWeek}{" "}
            séances/semaine
          </p>
          {nextDay && (
            <div className="mt-4 rounded-lg border border-card-border p-3">
              <p className="text-sm font-medium text-foreground">{nextDay.name}</p>
              <p className="mt-1 text-sm text-muted">
                {nextDay.exercises.map((e) => e.exercise.name).join(" · ")}
              </p>
              <LinkButton href="/workouts/new" className="mt-3" variant="primary">
                Démarrer cette séance
              </LinkButton>
            </div>
          )}
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Poids</CardTitle>
          <Link href="/progress/weight" className="text-sm font-medium text-accent hover:underline">
            Voir l&apos;historique
          </Link>
        </div>
        <p className="mt-2 text-2xl font-bold text-foreground">
          {latestWeighIn ? `${latestWeighIn.weightKg} kg` : "Pas encore de pesée"}
        </p>
        {latestWeighIn && (
          <p className="text-sm text-muted">
            Dernière pesée le {new Date(latestWeighIn.date).toLocaleDateString("fr-FR")}
          </p>
        )}
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <LinkButton href="/workouts/new" variant="secondary" className="flex-col py-4">
          Logger une séance
        </LinkButton>
        <LinkButton href="/progress/weight" variant="secondary" className="flex-col py-4">
          Se peser
        </LinkButton>
        <LinkButton href="/nutrition" variant="secondary" className="flex-col py-4">
          Ajouter un repas
        </LinkButton>
      </div>
    </div>
  );
}
