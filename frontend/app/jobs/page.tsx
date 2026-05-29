import { Filter, Search, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { JobCard } from "@/components/jobs/JobCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { ScoreBar } from "@/components/shared/ScoreBar";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { listJobs } from "@/services/jobService";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const jobs = await listJobs();

  return (
    <AppShell>
      <PageHeader
        eyebrow="Job Board"
        title="Jobs"
        description="Manual CSV roles enriched with quality, skill, and readiness signals."
        actions={
          <button className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import CSV
          </button>
        }
      />

      <section className="mb-5 rounded-md border border-line bg-white p-4 shadow-soft">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input className="h-11 w-full rounded-md border border-line bg-paper pl-10 pr-3 text-sm" placeholder="Search title, company, skill" />
          </label>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink">
            <Filter className="h-4 w-4" aria-hidden="true" />
            Work type
          </button>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink">
            <Filter className="h-4 w-4" aria-hidden="true" />
            Experience
          </button>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="grid gap-4 lg:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
        <aside className="space-y-4">
          <section className="rounded-md border border-line bg-white p-4 shadow-soft">
            <SectionHeader title="Board Quality" />
            <div className="space-y-4">
              <ScoreBar label="Verified company" value={86} tone="success" />
              <ScoreBar label="Clear requirements" value={78} />
              <ScoreBar label="Salary coverage" value={64} tone="warning" />
            </div>
          </section>
          <section className="rounded-md border border-line bg-white p-4 shadow-soft">
            <SectionHeader title="Import Template" />
            <p className="text-sm leading-6 text-slate-600">
              title, company, location, description, requirements, skills, work_type, experience_level, salary_min, salary_max, source_url
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
