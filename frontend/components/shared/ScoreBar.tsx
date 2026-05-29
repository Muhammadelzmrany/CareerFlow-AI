import { cn } from "@/lib/utils";

export function ScoreBar({
  value,
  label,
  tone = "brand"
}: {
  value: number;
  label?: string;
  tone?: "brand" | "sky" | "accent" | "success" | "warning";
}) {
  const colorClass = {
    brand: "bg-brand",
    sky: "bg-sky",
    accent: "bg-accent",
    success: "bg-success",
    warning: "bg-warning"
  }[tone];

  return (
    <div>
      {label ? (
        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-slate-600">{label}</span>
          <span className="font-semibold text-ink">{value}%</span>
        </div>
      ) : null}
      <div className="h-2 rounded-full bg-slate-100">
        <div className={cn("h-2 rounded-full", colorClass)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}
