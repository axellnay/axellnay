"use client";

import { useActionState } from "react";
import { addWeighIn } from "@/actions/weight";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";

export function WeighInForm({ defaultDate }: { defaultDate: string }) {
  const [state, action] = useActionState(addWeighIn, undefined);

  return (
    <form action={action} className="mt-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Date" htmlFor="date" errors={state?.errors?.date}>
          <Input id="date" name="date" type="date" required defaultValue={defaultDate} />
        </Field>
        <Field label="Poids (kg)" htmlFor="weightKg" errors={state?.errors?.weightKg}>
          <Input id="weightKg" name="weightKg" type="number" step="0.1" min={20} max={400} required />
        </Field>
      </div>
      <Field label="Note (optionnel)" htmlFor="note" errors={state?.errors?.note}>
        <Textarea id="note" name="note" placeholder="Contexte, ressenti…" />
      </Field>
      <SubmitButton pendingText="Enregistrement…">Enregistrer la pesée</SubmitButton>
    </form>
  );
}
