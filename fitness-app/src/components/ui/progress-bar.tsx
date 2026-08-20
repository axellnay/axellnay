export function ProgressBar({
  value,
  max,
  label,
  unit = "",
}: {
  value: number;
  max: number;
  label: string;
  unit?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const over = max > 0 && value > max;

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className={over ? "font-medium text-danger" : "font-medium text-foreground"}>
          {Math.round(value)}
          {unit} / {Math.round(max)}
          {unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-background">
        <div
          className={`h-full rounded-full ${over ? "bg-danger" : "bg-accent"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
