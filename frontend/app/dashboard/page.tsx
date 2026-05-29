import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  FileText,
  Gauge,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  TriangleAlert
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCard } from "@/components/shared/MetricCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { ScoreBar } from "@/components/shared/ScoreBar";
import { ScoreDial } from "@/components/shared/ScoreDial";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";

const workflow = [
  { label: "Login", done: true },
  { label: "Onboarding", done: true },
  { label: "CV Upload", done: true },
  { label: "CV Score", done: true },
  { label: "Jobs", done: true },
  { label: "Match", done: true },
  { label: "Gap Analysis", done: false },
  { label: "Tailored PDF", done: false },
  { label: "Tracker", done: false }
];

const paths = [
  { title: "Junior Accountant", score: 82, skills: "Excel, ERP basics, VAT" },
  { title: "Sales Coordinator", score: 74, skills: "CRM, reporting, email" },
  { title: "HR Assistant", score: 69, skills: "Recruitment basics, HR ops" }
];

export default function DashboardPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Command Center"
        title="Dashboard"
        description="CV health, career direction, job fit, and application progress in one workspace."
        actions={
          <>
            <a href="/upload-cv" className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
              Upload CV
            </a>
            <a href="/jobs" className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">
              <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
              View jobs
            </a>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="CV Score" value="68/100" detail="2 missing sections" icon={<Gauge className="h-5 w-5" aria-hidden="true" />} />
        <MetricCard label="Best Path" value="82%" detail="Junior Accountant" icon={<Route className="h-5 w-5" aria-hidden="true" />} tone="sky" />
        <MetricCard label="Top Match" value="76%" detail="Nile Finance" icon={<Target className="h-5 w-5" aria-hidden="true" />} tone="accent" />
        <MetricCard label="Tracker" value="1 saved" detail="0 applications sent" icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />} tone="moss" />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader
            title="MVP Journey"
            action={<StatusBadge status="applied" className="normal-case">6 of 9 ready</StatusBadge>}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            {workflow.map((step, index) => (
              <div key={step.label} className="rounded-md border border-line bg-paper p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">Step {index + 1}</span>
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  ) : (
                    <TriangleAlert className="h-4 w-4 text-warning" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">{step.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader title="CV Health" />
          <ScoreDial value={68} label="Overall CV Score" />
          <div className="mt-5 space-y-4">
            <ScoreBar label="ATS" value={72} />
            <ScoreBar label="Grammar" value={70} tone="sky" />
            <ScoreBar label="Design" value={65} tone="warning" />
            <ScoreBar label="Skills" value={66} tone="accent" />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft xl:col-span-2">
          <SectionHeader title="Career Paths" />
          <div className="space-y-3">
            {paths.map((path) => (
              <div key={path.title} className="grid gap-3 rounded-md border border-line p-4 sm:grid-cols-[1fr_160px] sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-ink">{path.title}</h3>
                    <StatusBadge status="offer" className="normal-case">{path.score}% fit</StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{path.skills}</p>
                </div>
                <ScoreBar value={path.score} tone={path.score > 80 ? "success" : "brand"} />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-line bg-ink p-5 text-white shadow-panel">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-white/10">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold">Next Move</h2>
              <p className="text-sm text-white/65">Generate the first gap report</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-white/75">
            Top match is ready. Gap analysis and tailored PDF are the next two steps before saving the application.
          </p>
          <a href="/jobs/job_demo" className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink">
            Open top match
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>
      </div>

      <section className="mt-6 rounded-md border border-line bg-white p-5 shadow-soft">
        <SectionHeader title="Readiness Gaps" action={<TrendingUp className="h-5 w-5 text-brand" aria-hidden="true" />} />
        <div className="grid gap-3 md:grid-cols-3">
          {["Advanced Excel", "ERP Basics", "VAT Basics"].map((skill, index) => (
            <div key={skill} className="rounded-md border border-line p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Priority {index + 1}</p>
              <p className="mt-2 font-semibold text-ink">{skill}</p>
              <p className="mt-1 text-sm text-slate-500">{index === 0 ? "High impact for matching" : "Medium impact for readiness"}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
