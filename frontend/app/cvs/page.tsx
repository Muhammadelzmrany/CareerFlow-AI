import { ArrowDownToLine, FileText, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function CvsPage() {
  return (
    <AppShell>
      <PageHeader eyebrow="CV Library" title="CV Versions" description="Master CV and tailored versions generated for individual jobs." />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft lg:col-span-2">
          <SectionHeader title="Generated Versions" />
          <div className="rounded-md border border-line bg-paper p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-brand/10 text-brand">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Nile Finance - Junior Accountant</p>
                  <p className="text-sm text-slate-500">Template: ats-basic</p>
                </div>
              </div>
              <button className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                PDF
              </button>
            </div>
          </div>
        </section>
        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader title="AI Guardrails" action={<StatusBadge status="offer">Active</StatusBadge>} />
          <ul className="space-y-3 text-sm text-slate-600">
            <li>No invented companies</li>
            <li>No fake certifications</li>
            <li>No changed dates</li>
            <li>Rewrite only from user facts</li>
          </ul>
          <div className="mt-5 rounded-md bg-ink p-4 text-white">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <p className="mt-3 text-sm text-white/75">Tailoring stays inside the verified master profile.</p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
