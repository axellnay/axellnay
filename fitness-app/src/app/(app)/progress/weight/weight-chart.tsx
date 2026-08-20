"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function WeightChart({ points }: { points: { date: string; weightKg: number }[] }) {
  if (points.length < 2) {
    return (
      <p className="text-sm text-muted">
        Ajoute au moins deux pesées pour voir ta courbe d&apos;évolution.
      </p>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
          <XAxis
            dataKey="date"
            tickFormatter={(d) =>
              new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })
            }
            stroke="var(--muted)"
            fontSize={12}
          />
          <YAxis stroke="var(--muted)" fontSize={12} width={45} domain={["auto", "auto"]} />
          <Tooltip
            labelFormatter={(d) => (d ? new Date(String(d)).toLocaleDateString("fr-FR") : "")}
            formatter={(value) => [`${value} kg`, "Poids"]}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--card-border)",
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Line type="monotone" dataKey="weightKg" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
