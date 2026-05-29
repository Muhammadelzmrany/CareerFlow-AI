import { GraduationCap, MapPin, Target, UserRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";

const profileFields = [
  { label: "College", placeholder: "Faculty of Commerce" },
  { label: "Graduation year", placeholder: "2026" },
  { label: "English level", placeholder: "Intermediate" },
  { label: "Skills", placeholder: "Excel, communication, reporting" }
];

const careerFields = [
  { label: "Target field", placeholder: "Accounting" },
  { label: "Experience level", placeholder: "Entry level" },
  { label: "Work type", placeholder: "Hybrid" },
  { label: "City", placeholder: "Cairo" },
  { label: "Expected salary", placeholder: "10000" }
];

export default function OnboardingPage() {
  return (
    <AppShell>
      <PageHeader eyebrow="Profile Setup" title="Onboarding" description="Candidate preferences and baseline profile data for matching." />
      <form className="space-y-5">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader title="Profile" action={<UserRound className="h-5 w-5 text-brand" aria-hidden="true" />} />
          <div className="grid gap-4 sm:grid-cols-2">
            {profileFields.map((field) => (
              <label key={field.label} className="grid gap-2 text-sm font-medium text-ink">
                {field.label}
                <input className="h-11 rounded-md border border-line bg-paper px-3 text-sm" placeholder={field.placeholder} />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader title="Career Preferences" action={<Target className="h-5 w-5 text-accent" aria-hidden="true" />} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {careerFields.map((field) => (
              <label key={field.label} className="grid gap-2 text-sm font-medium text-ink">
                {field.label}
                <input className="h-11 rounded-md border border-line bg-paper px-3 text-sm" placeholder={field.placeholder} />
              </label>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            ["Education", "College and graduation signals", GraduationCap],
            ["Location", "City and work type preference", MapPin],
            ["Target", "Career path and first role", Target]
          ].map(([title, detail, Icon]) => (
            <div key={title as string} className="rounded-md border border-line bg-white p-4 shadow-soft">
              <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
              <p className="mt-3 font-semibold text-ink">{title as string}</p>
              <p className="mt-1 text-sm text-slate-500">{detail as string}</p>
            </div>
          ))}
        </section>

        <button className="inline-flex rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white">Save profile</button>
      </form>
    </AppShell>
  );
}
