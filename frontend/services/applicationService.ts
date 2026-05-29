import { apiFetch } from "@/services/api";
import type { Application } from "@/types/application";

export function listApplications() {
  return apiFetch<Application[]>("/applications");
}
