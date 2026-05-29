import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const styles = {
  saved: "border-slate-200 bg-slate-50 text-slate-700",
  applied: "border-sky/20 bg-sky/10 text-sky",
  interview: "border-brand/20 bg-brand/10 text-brand",
  assessment: "border-warning/20 bg-warning/10 text-warning",
  offer: "border-success/20 bg-success/10 text-success",
  rejected: "border-danger/20 bg-danger/10 text-danger",
  accepted: "border-success/20 bg-success/10 text-success",
  archived: "border-slate-200 bg-slate-100 text-slate-600",
  connected: "border-success/20 bg-success/10 text-success",
  ready: "border-success/20 bg-success/10 text-success",
  missing: "border-warning/20 bg-warning/10 text-warning",
  error: "border-danger/20 bg-danger/10 text-danger",
  deferred: "border-slate-200 bg-slate-100 text-slate-600",
  checking: "border-slate-200 bg-slate-50 text-slate-700"
};

export function StatusBadge({
  status,
  className,
  children
}: {
  status: keyof typeof styles | string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold capitalize",
        styles[status as keyof typeof styles] || styles.saved,
        className
      )}
    >
      {children || status}
    </span>
  );
}
