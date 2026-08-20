import Link from "next/link";
import { addDays, format, parseISO, subDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireProfile } from "@/lib/dal";
import { getActiveNutritionProgram } from "@/lib/queries/programs";
import { getFoodTotalsForDay } from "@/lib/queries/tracking";
import { deleteFoodLog } from "@/actions/food";
import { Card, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { DeleteButton } from "@/components/delete-button";
import { MEAL_TYPE_LABELS } from "@/lib/labels";
import { FoodLogForm } from "./food-log-form";
import type { FoodLog, MealType } from "@/generated/prisma/client";

export default async function NutritionPage({ searchParams }: PageProps<"/nutrition">) {
  const { id: userId } = await requireProfile();
  const params = await searchParams;
  const dateParam = typeof params.date === "string" ? params.date : undefined;
  const day = dateParam ? parseISO(dateParam) : new Date();
  const dayKey = format(day, "yyyy-MM-dd");

  const [nutritionProgram, { logs, totals }] = await Promise.all([
    getActiveNutritionProgram(userId),
    getFoodTotalsForDay(userId, day),
  ]);

  const byMealType = logs.reduce<Record<string, FoodLog[]>>((acc, log) => {
    (acc[log.mealType] ??= []).push(log);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Alimentation</h1>
        <div className="flex items-center gap-1">
          <Link
            href={`/nutrition?date=${format(subDays(day, 1), "yyyy-MM-dd")}`}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
            aria-label="Jour précédent"
          >
            <ChevronLeft size={18} />
          </Link>
          <span className="min-w-32 text-center text-sm font-medium capitalize text-foreground">
            {format(day, "EEEE d MMM")}
          </span>
          <Link
            href={`/nutrition?date=${format(addDays(day, 1), "yyyy-MM-dd")}`}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
            aria-label="Jour suivant"
          >
            <ChevronRight size={18} />
          </Link>
        </div>
      </div>

      {nutritionProgram ? (
        <Card>
          <CardTitle>Total du jour</CardTitle>
          <div className="mt-3 space-y-3">
            <ProgressBar label="Calories" value={totals.kcal} max={nutritionProgram.targetKcal} unit=" kcal" />
            <ProgressBar label="Protéines" value={totals.proteinG} max={nutritionProgram.proteinG} unit="g" />
            <ProgressBar label="Lipides" value={totals.fatG} max={nutritionProgram.fatG} unit="g" />
            <ProgressBar label="Glucides" value={totals.carbG} max={nutritionProgram.carbG} unit="g" />
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-muted">
            Aucun programme nutrition actif.{" "}
            <Link href="/onboarding" className="font-medium text-accent hover:underline">
              Complète ton profil
            </Link>{" "}
            pour obtenir des objectifs.
          </p>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Ajouter un aliment</CardTitle>
          <Link href="/nutrition/scan" className="text-sm font-medium text-accent hover:underline">
            Scanner une photo
          </Link>
        </div>
        <div className="mt-4">
          <FoodLogForm date={dayKey} />
        </div>
      </Card>

      <div className="space-y-4">
        {(["BREAKFAST", "LUNCH", "DINNER", "SNACK"] satisfies MealType[]).map((type) => {
          const items = byMealType[type];
          if (!items?.length) return null;
          return (
            <div key={type}>
              <h3 className="mb-2 text-sm font-semibold text-foreground">{MEAL_TYPE_LABELS[type]}</h3>
              <div className="space-y-2">
                {items.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-lg border border-card-border bg-card px-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{log.description}</p>
                      <p className="text-xs text-muted">
                        {log.kcal} kcal · P {log.proteinG}g · L {log.fatG}g · G {log.carbG}g
                        {log.quantity ? ` · ${log.quantity}${log.unit ?? ""}` : ""}
                      </p>
                    </div>
                    <DeleteButton
                      action={deleteFoodLog.bind(null, log.id)}
                      confirmMessage="Supprimer cet aliment ?"
                      label="Supprimer l'aliment"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {logs.length === 0 && <p className="text-sm text-muted">Aucun aliment enregistré ce jour-là.</p>}
      </div>
    </div>
  );
}
