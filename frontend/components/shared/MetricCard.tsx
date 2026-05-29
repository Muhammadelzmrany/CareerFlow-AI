import type { ReactNode } from "react";

export function MetricCard({
  label,
  value,
  detail,
  icon,
  tone = "brand"
}: {
  label: string;
  value: string;
  detail: string;
  icon?: ReactNode;
  tone?: "brand" | "sky" | "accent" | "moss";
}) {
  const toneClass = {
    brand: "bg-brand/10 text-brand",
    sky: "bg-sky/10 text-sky",
    accent: "bg-accent/10 text-accent",
    moss: "bg-moss/10 text-moss"
  }[tone];

  return (
    <div className="rounded-md border border-line bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-[0px] text-ink">{value}</p>
        </div>
        {icon ? <div className={`grid h-10 w-10 place-items-center rounded-md ${toneClass}`}>{icon}</div> : null}
      </div>
      <p className="mt-3 text-sm text-slate-500">{detail}</p>
    </div>
  );
}
