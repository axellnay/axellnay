import Link from "next/link";
import { requireProfile } from "@/lib/dal";
import { getExerciseProgressSeries, getRecentWorkoutLogs } from "@/lib/queries/tracking";
import { deleteWorkoutLog } from "@/actions/workouts";
import { Card, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { DeleteButton } from "@/components/delete-button";
import { ExerciseProgressChart } from "./exercise-progress-chart";

export default async function WorkoutsPage() {
  const { id: userId } = await requireProfile();
  const [series, logs] = await Promise.all([
    getExerciseProgressSeries(userId),
    getRecentWorkoutLogs(userId, 20),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Séances</h1>
        <LinkButton href="/workouts/new">Nouvelle séance</LinkButton>
      </div>

      <Card>
        <CardTitle>Progression de charge</CardTitle>
        <div className="mt-4">
          <ExerciseProgressChart series={series} />
        </div>
      </Card>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Historique</h2>
        {logs.length === 0 && (
          <p className="text-sm text-muted">Aucune séance enregistrée pour le moment.</p>
        )}
        {logs.map((log) => (
          <Card key={log.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link href={`/workouts/${log.id}`} className="font-medium text-foreground hover:underline">
                  {log.name}
                </Link>
                <p className="text-xs text-muted">
                  {new Date(log.date).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>
              <DeleteButton
                action={deleteWorkoutLog.bind(null, log.id)}
                confirmMessage="Supprimer cette séance ?"
                label="Supprimer la séance"
              />
            </div>
            <p className="mt-2 text-sm text-muted">{log.exercises.map((e) => e.exercise.name).join(" · ")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
