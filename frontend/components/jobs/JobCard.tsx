import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, MapPin, ShieldCheck, Wallet } from "lucide-react";
import { ScoreBar } from "@/components/shared/ScoreBar";
import { SkillPill } from "@/components/shared/SkillPill";
import type { Job } from "@/types/job";

export function JobCard({ job }: { job: Job }) {
  const salary = job.salary_min && job.salary_max ? `${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()} EGP` : "Salary not listed";

  return (
    <article className="rounded-md border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold text-ink">{job.title}</h2>
          <p className="mt-1 text-sm font-medium text-slate-600">{job.company}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-brand px-2 py-1 text-sm font-semibold text-white">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {job.job_quality_score}%
        </span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
        <span className="inline-flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-2">
          <BriefcaseBusiness className="h-4 w-4 text-sky" aria-hidden="true" />
          {job.work_type}
        </span>
        <span className="inline-flex items-center gap-2">
          <Wallet className="h-4 w-4 text-accent" aria-hidden="true" />
          {salary}
        </span>
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.slice(0, 4).map((skill) => (
          <SkillPill key={skill}>{skill}</SkillPill>
        ))}
      </div>
      <div className="mt-5">
        <ScoreBar label="Job quality" value={job.job_quality_score} tone="success" />
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{job.experience_level}</span>
        <Link href={`/jobs/${job.id}`} className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">
          Open
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
