"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Bell, CheckCircle2, Database, KeyRound, Loader2, Shield } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/services/api";

type IntegrationCheck = {
  name: string;
  label: string;
  status: string;
  configured: boolean;
  message: string;
  detail: string;
};

type IntegrationStatus = {
  environment: string;
  checks: IntegrationCheck[];
};

const iconMap = {
  supabase: Database,
  gemini: KeyRound,
  security: Shield,
  notifications: Bell
};

export default function SettingsPage() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function loadStatus() {
    setIsLoading(true);
    setError("");

    try {
      const nextStatus = await apiFetch<IntegrationStatus>("/health/integrations", {
        cache: "no-store"
      });
      setStatus(nextStatus);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load integration status.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, []);

  const checks = useMemo(() => status?.checks || [], [status]);

  return (
    <AppShell>
      <PageHeader eyebrow="Workspace" title="Settings" description="Environment, integrations, and product controls." />
      <section className="rounded-md border border-line bg-white p-5 shadow-soft">
        <SectionHeader
          title="Integration Status"
          action={
            <button
              type="button"
              onClick={loadStatus}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-paper px-3 py-2 text-sm font-semibold text-ink"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Refresh
            </button>
          }
        />
        {error ? (
          <div className="mb-4 flex items-start gap-3 rounded-md border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}
        <div className="grid gap-3 md:grid-cols-2">
          {(checks.length ? checks : fallbackChecks()).map((item) => {
            const Icon = iconMap[item.name as keyof typeof iconMap] || CheckCircle2;
            return (
            <div key={item.name} className="rounded-md border border-line bg-paper p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-md bg-white text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{item.label}</p>
                    <p className="text-sm text-slate-500">{isLoading && !status ? "Checking..." : item.message}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                  </div>
                </div>
                <StatusBadge status={item.status}>{item.status}</StatusBadge>
              </div>
            </div>
          );
          })}
        </div>
      </section>
    </AppShell>
  );
}

function fallbackChecks(): IntegrationCheck[] {
  return [
    {
      name: "supabase",
      label: "Supabase",
      status: "checking",
      configured: false,
      message: "Checking...",
      detail: "Auth, database, and storage"
    },
    {
      name: "gemini",
      label: "Gemini",
      status: "checking",
      configured: false,
      message: "Checking...",
      detail: "CV parsing, scoring, matching"
    },
    {
      name: "security",
      label: "Security",
      status: "checking",
      configured: true,
      message: "Checking...",
      detail: "Backend-only AI and storage calls"
    },
    {
      name: "notifications",
      label: "Notifications",
      status: "checking",
      configured: false,
      message: "Checking...",
      detail: "Deferred after MVP"
    }
  ];
}
