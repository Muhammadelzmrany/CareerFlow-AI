import {
  ArrowDownToLine,
  Bookmark,
  CheckCircle2,
  FileText,
  MapPin,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Wallet
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ScoreBar } from "@/components/shared/ScoreBar";
import { ScoreDial } from "@/components/shared/ScoreDial";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { SkillPill } from "@/components/shared/SkillPill";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getJob, matchJob } from "@/services/jobService";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [job, match] = await Promise.all([getJob(id), matchJob(id)]);
  const salary = job.salary_min && job.salary_max ? `${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()} EGP` : "Salary not listed";

  return (
    <AppShell>
      <PageHeader
        eyebrow="Job Match"
        title={job.title}
        description={`${job.company} - ${job.location} - ${job.work_type}`}
        actions={
          <>
            <button className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Save
            </button>
            <button className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
              Tailor CV
            </button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-line bg-paper p-3">
                <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink">{job.location}</p>
                <p className="text-xs text-slate-500">Location</p>
              </div>
              <div className="rounded-md border border-line bg-paper p-3">
                <Wallet className="h-4 w-4 text-accent" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink">{salary}</p>
                <p className="text-xs text-slate-500">Salary</p>
              </div>
              <div className="rounded-md border border-line bg-paper p-3">
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink">{job.job_quality_score}% quality</p>
                <p className="text-xs text-slate-500">Job post</p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <SectionHeader title="Job Description" />
            <p className="text-sm leading-7 text-slate-600">{job.description}</p>
            <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Requirements</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">{job.requirements}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <SkillPill key={skill}>{skill}</SkillPill>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <SectionHeader title="Gap Analysis" action={<StatusBadge status="assessment">Readiness 71%</StatusBadge>} />
            <div className="grid gap-3 md:grid-cols-3">
              {["Advanced Excel", "ERP Basics", "VAT Basics"].map((skill, index) => (
                <div key={skill} className="rounded-md border border-line p-4">
                  <TriangleAlert className="h-4 w-4 text-warning" aria-hidden="true" />
                  <p className="mt-3 font-semibold text-ink">{skill}</p>
                  <p className="mt-1 text-sm text-slate-500">{index === 0 ? "High priority" : "Medium priority"}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <ScoreDial value={match.match_score} label="Match Score" />
            <div className="mt-5 space-y-4">
              <ScoreBar label="Skills match" value={80} tone="success" />
              <ScoreBar label="Experience fit" value={74} />
              <ScoreBar label="Location fit" value={68} tone="sky" />
              <ScoreBar label="Semantic fit" value={73} tone="accent" />
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <SectionHeader title="Matched Skills" />
            <ul className="space-y-3 text-sm text-slate-600">
              {match.matched_skills.map((skill) => (
                <li key={skill} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-md border border-line bg-white p-5 shadow-soft">
            <SectionHeader title="Missing Skills" />
            <ul className="space-y-3 text-sm text-slate-600">
              {match.missing_skills.map((skill) => (
                <li key={skill} className="flex items-center gap-2">
                  <TriangleAlert className="h-4 w-4 text-warning" aria-hidden="true" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-md border border-line bg-ink p-5 text-white shadow-panel">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-white/10">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold">Tailored CV</h2>
                <p className="text-sm text-white/65">ATS template ready</p>
              </div>
            </div>
            <button className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink">
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              Generate PDF
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
