import { apiFetch } from "@/services/api";
import type { AdminUser, AdminUserCreate, AdminUserUpdate } from "@/types/admin";

export function listAdminUsers() {
  return apiFetch<AdminUser[]>("/admin/users");
}

export function createAdminUser(payload: AdminUserCreate) {
  return apiFetch<AdminUser>("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateAdminUser(userId: string, payload: AdminUserUpdate) {
  return apiFetch<AdminUser>(`/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}
