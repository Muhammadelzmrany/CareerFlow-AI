"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getPasswordChecks, isStrongPassword } from "@/lib/password";
import { cn } from "@/lib/utils";
import { createAdminUser, listAdminUsers, updateAdminUser } from "@/services/adminService";
import type { AdminUser } from "@/types/admin";

const roles = ["owner", "admin", "support"] as const;

export default function AdminPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<(typeof roles)[number]>("admin");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const checks = useMemo(() => getPasswordChecks(password), [password]);

  async function loadAdmins() {
    setIsLoading(true);
    setError("");
    try {
      setAdmins(await listAdminUsers());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load admin users.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadAdmins();
  }, []);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isStrongPassword(password)) {
      setError("Use a stronger temporary password.");
      return;
    }

    setIsSaving(true);
    try {
      const created = await createAdminUser({
        email: email.trim().toLowerCase(),
        full_name: fullName.trim(),
        password,
        role
      });
      setAdmins((current) => [created, ...current.filter((admin) => admin.user_id !== created.user_id)]);
      setEmail("");
      setFullName("");
      setPassword("");
      setRole("admin");
      setMessage("Admin account created.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not create admin user.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleAdmin(admin: AdminUser) {
    setError("");
    setMessage("");
    try {
      const updated = await updateAdminUser(admin.user_id, { is_active: !admin.is_active });
      setAdmins((current) => current.map((item) => (item.user_id === updated.user_id ? updated : item)));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update admin user.");
    }
  }

  return (
    <AppShell>
      <PageHeader eyebrow="Access Control" title="Admins" description="Create and manage privileged accounts." />
      <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <SectionHeader
            title="Admin Accounts"
            action={<StatusBadge status={error ? "error" : "ready"}>{error ? "Blocked" : "Protected"}</StatusBadge>}
          />
          {error ? <p className="mb-4 rounded-md border border-danger/20 bg-danger/5 p-3 text-sm font-medium text-danger">{error}</p> : null}
          {message ? <p className="mb-4 rounded-md border border-success/20 bg-success/5 p-3 text-sm font-medium text-success">{message}</p> : null}

          <div className="overflow-hidden rounded-md border border-line">
            <div className="grid grid-cols-[1.3fr_0.7fr_0.7fr_120px] bg-paper px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              <span>User</span>
              <span>Role</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            {isLoading ? (
              <div className="grid place-items-center px-4 py-10 text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              </div>
            ) : admins.length ? (
              admins.map((admin) => (
                <div key={admin.user_id} className="grid grid-cols-[1.3fr_0.7fr_0.7fr_120px] items-center border-t border-line px-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{admin.full_name || admin.email}</p>
                    <p className="text-xs text-slate-500">{admin.email}</p>
                  </div>
                  <span className="font-semibold capitalize text-slate-700">{admin.role}</span>
                  <StatusBadge status={admin.is_active ? "ready" : "archived"}>{admin.is_active ? "Active" : "Disabled"}</StatusBadge>
                  <button
                    type="button"
                    onClick={() => void toggleAdmin(admin)}
                    className="rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink"
                  >
                    {admin.is_active ? "Disable" : "Enable"}
                  </button>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-sm text-slate-500">No admin accounts loaded.</div>
            )}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-brand/10 text-brand">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-ink">Add Admin</h2>
              <p className="text-sm text-slate-500">Creates a Supabase Auth user.</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Full name
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} className="h-11 rounded-md border border-line bg-paper px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Role
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as typeof role)}
                className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Temporary password
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                autoComplete="new-password"
                className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
              />
            </label>

            <div className="grid gap-2 rounded-md border border-line bg-paper p-3">
              {checks.map((check) => (
                <div key={check.label} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <CheckCircle2 className={cn("h-4 w-4", check.passed ? "text-success" : "text-slate-300")} aria-hidden="true" />
                  {check.label}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              Create admin
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
