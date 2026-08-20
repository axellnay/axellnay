"use client";

import { useActionState } from "react";
import { addFoodLog } from "@/actions/food";
import { Field, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";
import { MEAL_TYPE_LABELS } from "@/lib/labels";

export function FoodLogForm({ date }: { date: string }) {
  const [state, action] = useActionState(addFoodLog, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="date" value={date} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Repas" htmlFor="mealType" errors={state?.errors?.mealType}>
          <Select id="mealType" name="mealType" required defaultValue="">
            <option value="" disabled>
              Choisir…
            </option>
            {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Aliment" htmlFor="description" errors={state?.errors?.description}>
          <Input id="description" name="description" required placeholder="ex: Poulet + riz" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Quantité (optionnel)" htmlFor="quantity" errors={state?.errors?.quantity}>
          <Input id="quantity" name="quantity" type="number" step="0.1" min={0} />
        </Field>
        <Field label="Unité" htmlFor="unit" errors={state?.errors?.unit}>
          <Input id="unit" name="unit" placeholder="g, ml, portion…" />
        </Field>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Field label="Kcal" htmlFor="kcal" errors={state?.errors?.kcal}>
          <Input id="kcal" name="kcal" type="number" min={0} required />
        </Field>
        <Field label="Prot. (g)" htmlFor="proteinG" errors={state?.errors?.proteinG}>
          <Input id="proteinG" name="proteinG" type="number" step="0.1" min={0} required />
        </Field>
        <Field label="Lip. (g)" htmlFor="fatG" errors={state?.errors?.fatG}>
          <Input id="fatG" name="fatG" type="number" step="0.1" min={0} required />
        </Field>
        <Field label="Gluc. (g)" htmlFor="carbG" errors={state?.errors?.carbG}>
          <Input id="carbG" name="carbG" type="number" step="0.1" min={0} required />
        </Field>
      </div>

      <SubmitButton pendingText="Ajout…">Ajouter</SubmitButton>
    </form>
  );
}
