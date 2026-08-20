"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { logWorkout } from "@/actions/workouts";
import { Field, Input, Label, Select, Textarea } from "@/components/ui/field";
import { Button, SubmitButton } from "@/components/ui/button";

type ExerciseOption = { id: string; name: string };
type SetRow = { reps: string; weightKg: string };
type ExerciseEntry = { exerciseId: string; exerciseName: string; sets: SetRow[] };

export function WorkoutLogForm({
  exercises,
  defaultName,
  programDayId,
  initialEntries,
}: {
  exercises: ExerciseOption[];
  defaultName: string;
  programDayId?: string;
  initialEntries: ExerciseEntry[];
}) {
  const [state, action] = useActionState(logWorkout, undefined);
  const [entries, setEntries] = useState<ExerciseEntry[]>(initialEntries);
  const [pickerId, setPickerId] = useState(exercises[0]?.id ?? "");
  const today = new Date().toISOString().slice(0, 10);

  function addExercise() {
    const ex = exercises.find((e) => e.id === pickerId);
    if (!ex) return;
    setEntries((prev) => [
      ...prev,
      { exerciseId: ex.id, exerciseName: ex.name, sets: [{ reps: "10", weightKg: "" }] },
    ]);
  }

  function removeExercise(index: number) {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }

  function addSet(index: number) {
    setEntries((prev) =>
      prev.map((entry, i) => {
        if (i !== index) return entry;
        const last = entry.sets[entry.sets.length - 1];
        return { ...entry, sets: [...entry.sets, last ? { ...last } : { reps: "10", weightKg: "" }] };
      }),
    );
  }

  function removeSet(entryIndex: number, setIndex: number) {
    setEntries((prev) =>
      prev.map((entry, i) =>
        i === entryIndex ? { ...entry, sets: entry.sets.filter((_, si) => si !== setIndex) } : entry,
      ),
    );
  }

  function updateSet(entryIndex: number, setIndex: number, field: keyof SetRow, value: string) {
    setEntries((prev) =>
      prev.map((entry, i) =>
        i === entryIndex
          ? { ...entry, sets: entry.sets.map((s, si) => (si === setIndex ? { ...s, [field]: value } : s)) }
          : entry,
      ),
    );
  }

  const exercisesJson = JSON.stringify(
    entries.map((e) => ({
      exerciseId: e.exerciseId,
      sets: e.sets.map((s) => ({ reps: Number(s.reps) || 0, weightKg: Number(s.weightKg) || 0 })),
    })),
  );

  return (
    <form action={action} className="space-y-5">
      {programDayId && <input type="hidden" name="programDayId" value={programDayId} />}
      <input type="hidden" name="exercisesJson" value={exercisesJson} readOnly />

      <div className="grid grid-cols-2 gap-4">
        <Field label="Date" htmlFor="date">
          <Input id="date" name="date" type="date" required defaultValue={today} />
        </Field>
        <Field label="Nom de la séance" htmlFor="name">
          <Input id="name" name="name" required defaultValue={defaultName} />
        </Field>
      </div>

      <div className="space-y-4">
        {entries.map((entry, entryIndex) => (
          <div key={`${entry.exerciseId}-${entryIndex}`} className="rounded-lg border border-card-border p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">{entry.exerciseName}</p>
              <button
                type="button"
                onClick={() => removeExercise(entryIndex)}
                className="text-muted hover:text-danger"
                aria-label="Retirer l'exercice"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {entry.sets.map((set, setIndex) => (
                <div key={setIndex} className="flex items-center gap-2">
                  <span className="w-5 shrink-0 text-xs text-muted">#{setIndex + 1}</span>
                  <Input
                    type="number"
                    min={1}
                    placeholder="Reps"
                    aria-label="Répétitions"
                    value={set.reps}
                    onChange={(e) => updateSet(entryIndex, setIndex, "reps", e.target.value)}
                    className="max-w-24"
                  />
                  <Input
                    type="number"
                    step="0.5"
                    min={0}
                    placeholder="Charge (kg)"
                    aria-label="Charge en kg"
                    value={set.weightKg}
                    onChange={(e) => updateSet(entryIndex, setIndex, "weightKg", e.target.value)}
                    className="max-w-28"
                  />
                  <button
                    type="button"
                    onClick={() => removeSet(entryIndex, setIndex)}
                    className="text-muted hover:text-danger"
                    aria-label="Retirer la série"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              className="mt-2 !px-0 !py-1 text-xs"
              onClick={() => addSet(entryIndex)}
            >
              <Plus size={14} /> Ajouter une série
            </Button>
          </div>
        ))}
      </div>

      <div>
        <Label htmlFor="exercisePicker">Ajouter un exercice</Label>
        <div className="mt-1.5 flex gap-2">
          <Select
            id="exercisePicker"
            value={pickerId}
            onChange={(e) => setPickerId(e.target.value)}
            className="flex-1"
          >
            {exercises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
          <Button type="button" variant="secondary" onClick={addExercise}>
            <Plus size={16} /> Ajouter
          </Button>
        </div>
      </div>

      <Field label="Notes (optionnel)" htmlFor="notes">
        <Textarea id="notes" name="notes" placeholder="Sensations, douleurs, contexte…" />
      </Field>

      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      {entries.length === 0 && (
        <p className="text-sm text-muted">Ajoute au moins un exercice avant d&apos;enregistrer.</p>
      )}

      <SubmitButton pendingText="Enregistrement…" className="w-full">
        Enregistrer la séance
      </SubmitButton>
    </form>
  );
}
