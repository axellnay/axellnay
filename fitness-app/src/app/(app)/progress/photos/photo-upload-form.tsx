"use client";

import { useActionState } from "react";
import { uploadProgressPhoto } from "@/actions/photos";
import { Field, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";
import { PHOTO_ANGLE_LABELS } from "@/lib/labels";

export function PhotoUploadForm({ defaultDate }: { defaultDate: string }) {
  const [state, action] = useActionState(uploadProgressPhoto, undefined);

  return (
    <form action={action} className="space-y-4">
      <Field label="Photo" htmlFor="photo" errors={state?.errors?.photo}>
        <Input id="photo" name="photo" type="file" accept="image/*" required />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Date" htmlFor="date" errors={state?.errors?.date}>
          <Input id="date" name="date" type="date" required defaultValue={defaultDate} />
        </Field>
        <Field label="Angle" htmlFor="angle" errors={state?.errors?.angle}>
          <Select id="angle" name="angle" defaultValue="OTHER">
            {Object.entries(PHOTO_ANGLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Note (optionnel)" htmlFor="note" errors={state?.errors?.note}>
        <Input id="note" name="note" placeholder="ex: après 4 semaines de programme" />
      </Field>
      <SubmitButton pendingText="Envoi…">Ajouter la photo</SubmitButton>
    </form>
  );
}
