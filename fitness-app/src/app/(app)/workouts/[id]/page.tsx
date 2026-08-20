import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Card, CardTitle } from "@/components/ui/card";

export default async function WorkoutDetailPage({ params }: PageProps<"/workouts/[id]">) {
  const { id: userId } = await requireProfile();
  const { id } = await params;

  const log = await prisma.workoutLog.findFirst({
    where: { id, userId },
    include: {
      exercises: {
        orderBy: { order: "asc" },
        include: { exercise: true, sets: { orderBy: { setNumber: "asc" } } },
      },
    },
  });

  if (!log) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{log.name}</h1>
        <p className="text-muted">
          {new Date(log.date).toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {log.notes && (
        <Card>
          <p className="text-sm text-muted">{log.notes}</p>
        </Card>
      )}

      <div className="space-y-4">
        {log.exercises.map((ex) => (
          <Card key={ex.id}>
            <CardTitle>{ex.exercise.name}</CardTitle>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="pb-1 font-normal">Série</th>
                  <th className="pb-1 font-normal">Répétitions</th>
                  <th className="pb-1 font-normal">Charge</th>
                </tr>
              </thead>
              <tbody>
                {ex.sets.map((s) => (
                  <tr key={s.id} className="border-t border-card-border">
                    <td className="py-1.5 text-muted">#{s.setNumber}</td>
                    <td className="py-1.5 text-foreground">{s.reps}</td>
                    <td className="py-1.5 text-foreground">{s.weightKg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>
    </div>
  );
}
