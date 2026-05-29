import { apiFetch } from "@/services/api";
import type { Job, JobMatch } from "@/types/job";

export function listJobs() {
  return apiFetch<Job[]>("/jobs");
}

export function getJob(jobId: string) {
  return apiFetch<Job>(`/jobs/${jobId}`);
}

export function matchJob(jobId: string) {
  return apiFetch<JobMatch>(`/jobs/${jobId}/match`, { method: "POST" });
}
