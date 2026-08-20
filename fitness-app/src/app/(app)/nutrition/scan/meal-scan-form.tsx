"use client";

import { useActionState, useState } from "react";
import { scanMealPhoto, saveMealScanItems } from "@/actions/meal-scan";
import { Field, Input, Select } from "@/components/ui/field";
import { Button, SubmitButton } from "@/components/ui/button";
import { MEAL_TYPE_LABELS } from "@/lib/labels";
import { compressImageForUpload } from "@/lib/client/compress-image";

type EditableItem = { name: string; kcal: string; proteinG: string; fatG: string; carbG: string };

export function MealScanForm() {
  const [scanState, scanAction, isScanning] = useActionState(scanMealPhoto, undefined);
  const [saveState, saveAction] = useActionState(saveMealScanItems, undefined);
  const [items, setItems] = useState<EditableItem[] | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  // Manual dispatch so the photo can be compressed client-side first - see
  // photo-upload-form.tsx for why (serverless request size limits).
  async function handleScanSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const original = formData.get("photo");

    if (original instanceof File && original.size > 0) {
      setIsCompressing(true);
      const compressed = await compressImageForUpload(original);
      setIsCompressing(false);
      formData.set("photo", compressed);
    }

    scanAction(formData);
  }

  // Seed the editable list once a scan result comes back (render-time state
  // adjustment, not an effect - see onboarding-form.tsx for the same pattern).
  const [handledResult, setHandledResult] = useState(scanState?.result);
  if (scanState?.result !== handledResult) {
    setHandledResult(scanState?.result);
    if (scanState?.result) {
      setItems(
        scanState.result.items.map((i) => ({
          name: i.name,
          kcal: String(Math.round(i.kcal)),
          proteinG: String(Math.round(i.proteinG)),
          fatG: String(Math.round(i.fatG)),
          carbG: String(Math.round(i.carbG)),
        })),
      );
    }
  }

  function updateItem(index: number, field: keyof EditableItem, value: string) {
    setItems((prev) => prev!.map((it, idx) => (idx === index ? { ...it, [field]: value } : it)));
  }

  if (!items) {
    const busy = isCompressing || isScanning;
    return (
      <form onSubmit={handleScanSubmit} className="space-y-4">
        <Field label="Photo du repas" htmlFor="photo">
          <Input id="photo" name="photo" type="file" accept="image/*" required />
        </Field>
        {scanState?.error && <p className="text-sm text-danger">{scanState.error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {isCompressing ? "Compression…" : isScanning ? "Analyse en cours…" : "Analyser la photo"}
        </Button>
      </form>
    );
  }

  const itemsJson = JSON.stringify(
    items.map((i) => ({
      name: i.name,
      kcal: Number(i.kcal) || 0,
      proteinG: Number(i.proteinG) || 0,
      fatG: Number(i.fatG) || 0,
      carbG: Number(i.carbG) || 0,
    })),
  );

  return (
    <div className="space-y-4">
      {scanState?.result?.confidence === "low" && (
        <p className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
          Confiance faible sur cette estimation : vérifie et corrige les valeurs ci-dessous avant
          d&apos;enregistrer.
        </p>
      )}
      <form action={saveAction} className="space-y-4">
        <input type="hidden" name="itemsJson" value={itemsJson} readOnly />

        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" htmlFor="scanDate">
            <Input
              id="scanDate"
              name="date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
            />
          </Field>
          <Field label="Repas" htmlFor="scanMealType">
            <Select id="scanMealType" name="mealType" required defaultValue="LUNCH">
              {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="rounded-lg border border-card-border p-3">
              <Input
                value={item.name}
                onChange={(e) => updateItem(i, "name", e.target.value)}
                className="mb-2 font-medium"
                aria-label="Nom de l'aliment"
              />
              <div className="grid grid-cols-4 gap-2">
                <Input
                  type="number"
                  min={0}
                  value={item.kcal}
                  onChange={(e) => updateItem(i, "kcal", e.target.value)}
                  aria-label="Calories"
                  placeholder="Kcal"
                />
                <Input
                  type="number"
                  min={0}
                  step="0.1"
                  value={item.proteinG}
                  onChange={(e) => updateItem(i, "proteinG", e.target.value)}
                  aria-label="Protéines"
                  placeholder="Prot."
                />
                <Input
                  type="number"
                  min={0}
                  step="0.1"
                  value={item.fatG}
                  onChange={(e) => updateItem(i, "fatG", e.target.value)}
                  aria-label="Lipides"
                  placeholder="Lip."
                />
                <Input
                  type="number"
                  min={0}
                  step="0.1"
                  value={item.carbG}
                  onChange={(e) => updateItem(i, "carbG", e.target.value)}
                  aria-label="Glucides"
                  placeholder="Gluc."
                />
              </div>
            </div>
          ))}
        </div>

        {saveState?.error && <p className="text-sm text-danger">{saveState.error}</p>}

        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => setItems(null)}>
            Recommencer
          </Button>
          <SubmitButton pendingText="Enregistrement…" className="flex-1">
            Enregistrer ces aliments
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
