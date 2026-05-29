import { CalendarClock, ClipboardList, MoreHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { listApplications } from "@/services/applicationService";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const applications = await listApplications();
  const statuses = ["saved", "applied", "interview", "assessment", "offer", "rejected", "accepted", "archived"];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Tracker"
        title="Applications"
        description="Pipeline view for saved roles, tailored CVs, notes, and follow-ups."
        actions={
          <button className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            New application
          </button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-4">
        {statuses.slice(0, 4).map((status) => {
          const items = applications.filter((application) => application.status === status);
          return (
            <section key={status} className="min-h-48 rounded-md border border-line bg-white p-4 shadow-soft">
              <SectionHeader title={status[0].toUpperCase() + status.slice(1)} action={<StatusBadge status={status}>{items.length}</StatusBadge>} />
              <div className="space-y-3">
                {(items.length ? items : status === "saved" ? applications : []).map((application) => (
                  <article key={`${status}-${application.id}`} className="rounded-md border border-line bg-paper p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{application.job_id}</p>
                        <p className="mt-1 text-xs text-slate-500">{application.tailored_cv_id || "No tailored CV"}</p>
                      </div>
                      <MoreHorizontal className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      {application.last_follow_up_at || "No follow-up"}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-5 overflow-hidden rounded-md border border-line bg-white shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-slate-600">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => (
              <tr key={application.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium text-ink">{application.job_id}</td>
                <td className="px-4 py-3"><StatusBadge status={application.status} /></td>
                <td className="px-4 py-3 text-slate-600">{application.notes || "No notes"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
