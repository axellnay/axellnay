import { requireProfile } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { getAllExercises } from "@/lib/queries/tracking";
import { WorkoutLogForm } from "../workout-log-form";

export default async function NewWorkoutPage({ searchParams }: PageProps<"/workouts/new">) {
  const { id: userId } = await requireProfile();
  const params = await searchParams;
  const dayId = typeof params.day === "string" ? params.day : undefined;

  const [exercises, day] = await Promise.all([
    getAllExercises(),
    dayId
      ? prisma.workoutProgramDay.findFirst({
          where: { id: dayId, program: { userId } },
          include: { exercises: { orderBy: { order: "asc" }, include: { exercise: true } } },
        })
      : null,
  ]);

  const initialEntries = (day?.exercises ?? []).map((e) => ({
    exerciseId: e.exercise.id,
    exerciseName: e.exercise.name,
    sets: Array.from({ length: e.sets }, () => ({ reps: String(e.repsMin), weightKg: "" })),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nouvelle séance</h1>
        <p className="text-muted">{day ? `Basée sur « ${day.name} »` : "Séance libre"}</p>
      </div>
      <WorkoutLogForm
        exercises={exercises.map((e) => ({ id: e.id, name: e.name }))}
        defaultName={day?.name ?? "Séance libre"}
        programDayId={day?.id}
        initialEntries={initialEntries}
      />
    </div>
  );
}
