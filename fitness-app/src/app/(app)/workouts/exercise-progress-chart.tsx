"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Select } from "@/components/ui/field";
import type { ExerciseProgressSeries } from "@/lib/queries/tracking";

export function ExerciseProgressChart({ series }: { series: ExerciseProgressSeries[] }) {
  const [exerciseId, setExerciseId] = useState(series[0]?.exerciseId ?? "");
  const current = series.find((s) => s.exerciseId === exerciseId);

  if (series.length === 0) {
    return <p className="text-sm text-muted">Logue quelques séances pour voir ta progression ici.</p>;
  }

  return (
    <div>
      <Select
        value={exerciseId}
        onChange={(e) => setExerciseId(e.target.value)}
        className="mb-4 max-w-xs"
        aria-label="Choisir un exercice"
      >
        {series.map((s) => (
          <option key={s.exerciseId} value={s.exerciseId}>
            {s.exerciseName}
          </option>
        ))}
      </Select>

      {current && current.points.length > 1 ? (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={current.points}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) =>
                  new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })
                }
                stroke="var(--muted)"
                fontSize={12}
              />
              <YAxis stroke="var(--muted)" fontSize={12} width={40} />
              <Tooltip
                labelFormatter={(d) => (d ? new Date(String(d)).toLocaleDateString("fr-FR") : "")}
                formatter={(value) => [`${value} kg`, "Charge max"]}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--card-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="maxWeightKg" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="text-sm text-muted">Pas encore assez de données pour cet exercice.</p>
      )}
    </div>
  );
}
