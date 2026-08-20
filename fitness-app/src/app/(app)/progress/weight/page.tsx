import { differenceInCalendarDays } from "date-fns";
import { requireProfile } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { deleteWeighIn } from "@/actions/weight";
import { Card, CardTitle } from "@/components/ui/card";
import { DeleteButton } from "@/components/delete-button";
import { WeightChart } from "./weight-chart";
import { WeighInForm } from "./weigh-in-form";

export default async function WeightPage() {
  const { id: userId } = await requireProfile();
  const logs = await prisma.bodyWeightLog.findMany({ where: { userId }, orderBy: { date: "desc" } });

  const today = new Date().toISOString().slice(0, 10);
  const daysSinceLast = logs[0] ? differenceInCalendarDays(new Date(), logs[0].date) : null;
  const showReminder = daysSinceLast !== null && daysSinceLast < 3;

  const points = [...logs]
    .reverse()
    .map((l) => ({ date: l.date.toISOString().slice(0, 10), weightKg: l.weightKg }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Poids</h1>

      <Card>
        <CardTitle>Évolution</CardTitle>
        <div className="mt-4">
          <WeightChart points={points} />
        </div>
      </Card>

      <Card>
        <CardTitle>Ajouter une pesée</CardTitle>
        {showReminder && (
          <p className="mt-2 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
            Tu t&apos;es déjà pesé il y a {daysSinceLast} jour{(daysSinceLast ?? 0) > 1 ? "s" : ""}. Pour
            limiter le bruit des fluctuations quotidiennes, 1 à 2 pesées par semaine suffisent.
          </p>
        )}
        <WeighInForm defaultDate={today} />
      </Card>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-foreground">Historique</h2>
        {logs.length === 0 && <p className="text-sm text-muted">Aucune pesée enregistrée.</p>}
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between rounded-lg border border-card-border bg-card px-3 py-2.5"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{log.weightKg} kg</p>
              <p className="text-xs text-muted">
                {new Date(log.date).toLocaleDateString("fr-FR")}
                {log.note ? ` · ${log.note}` : ""}
              </p>
            </div>
            <DeleteButton
              action={deleteWeighIn.bind(null, log.id)}
              confirmMessage="Supprimer cette pesée ?"
              label="Supprimer la pesée"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
