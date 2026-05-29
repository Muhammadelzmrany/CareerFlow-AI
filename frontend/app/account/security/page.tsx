"use client";

import { FormEvent, useMemo, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, LockKeyhole } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getPasswordChecks, isStrongPassword } from "@/lib/password";
import { cn } from "@/lib/utils";
import { changePassword } from "@/services/authService";

export default function AccountSecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const checks = useMemo(() => getPasswordChecks(newPassword), [newPassword]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!isStrongPassword(newPassword)) {
      setError("Choose a stronger password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await changePassword(newPassword, currentPassword || undefined);
      if (result.error) {
        setError("Password could not be changed. Check the current password and try again.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password changed successfully.");
    } catch (_error) {
      setError("Authentication is not configured yet.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AppShell>
      <PageHeader eyebrow="Account" title="Security" description="Password and session controls." />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="rounded-md border border-line bg-white p-5 shadow-soft">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Change Password</h2>
              <p className="mt-1 text-sm text-slate-500">Use a password that is unique to this account.</p>
            </div>
            <StatusBadge status="ready">Protected</StatusBadge>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Current password
              <input
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                type="password"
                autoComplete="current-password"
                className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                New password
                <input
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  type="password"
                  autoComplete="new-password"
                  className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Confirm password
                <input
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  type="password"
                  autoComplete="new-password"
                  className="h-11 rounded-md border border-line bg-paper px-3 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-2 rounded-md border border-line bg-paper p-3">
              {checks.map((check) => (
                <div key={check.label} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <CheckCircle2 className={cn("h-4 w-4", check.passed ? "text-success" : "text-slate-300")} aria-hidden="true" />
                  {check.label}
                </div>
              ))}
            </div>

            {error ? <p className="rounded-md border border-danger/20 bg-danger/5 p-3 text-sm font-medium text-danger">{error}</p> : null}
            {message ? <p className="rounded-md border border-success/20 bg-success/5 p-3 text-sm font-medium text-success">{message}</p> : null}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
              Save password
            </button>
          </form>
        </section>

        <aside className="rounded-md border border-line bg-white p-5 shadow-soft">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-brand/10 text-brand">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-ink">Password Storage</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Application tables do not store passwords. Supabase Auth owns password hashing, recovery links, and session tokens.
          </p>
        </aside>
      </div>
    </AppShell>
  );
}
