"use client";

import { useActionState, useState } from "react";
import { uploadProgressPhoto } from "@/actions/photos";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PHOTO_ANGLE_LABELS } from "@/lib/labels";
import { compressImageForUpload } from "@/lib/client/compress-image";

export function PhotoUploadForm({ defaultDate }: { defaultDate: string }) {
  const [state, action, isPending] = useActionState(uploadProgressPhoto, undefined);
  const [isCompressing, setIsCompressing] = useState(false);

  // Manual dispatch (rather than <form action={action}>) so the file can be
  // compressed client-side first - phone photos routinely exceed serverless
  // platforms' request size limits (e.g. Vercel's 4.5MB). useActionState's
  // own `isPending` is used for the busy state below since useFormStatus()
  // only tracks the native <form action> pathway, not a manual dispatch.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const original = formData.get("photo");

    if (original instanceof File && original.size > 0) {
      setIsCompressing(true);
      const compressed = await compressImageForUpload(original);
      setIsCompressing(false);
      formData.set("photo", compressed);
    }

    action(formData);
  }

  const busy = isCompressing || isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
      <Button type="submit" disabled={busy} className="w-full">
        {isCompressing ? "Compression…" : isPending ? "Envoi…" : "Ajouter la photo"}
      </Button>
    </form>
  );
}
