"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, FileStack, FileText, KeyRound, LayoutDashboard, Settings, ShieldCheck, Upload, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload-cv", label: "Upload CV", icon: Upload },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/applications", label: "Applications", icon: FileText },
  { href: "/cvs", label: "CV Versions", icon: FileStack },
  { href: "/admin", label: "Admins", icon: ShieldCheck },
  { href: "/account/security", label: "Security", icon: KeyRound },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-line bg-white/92 backdrop-blur md:block">
        <div className="border-b border-line px-6 py-5">
          <Link href="/dashboard" className="block">
            <Image
              src="/brand/careerflow-wordmark.png"
              alt="CareerFlow AI"
              width={220}
              height={120}
              priority
              className="h-16 w-auto object-contain object-left"
            />
          </Link>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">MVP Workspace</p>
        </div>
        <nav className="space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-paper hover:text-ink",
                (pathname === item.href || pathname.startsWith(`${item.href}/`)) && "bg-ink text-white hover:bg-ink hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute inset-x-4 bottom-4 rounded-md border border-line bg-paper p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-brand text-white">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold">Demo candidate</p>
              <p className="text-xs text-slate-500">Entry-level profile</p>
            </div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-white">
            <div className="h-2 w-[62%] rounded-full bg-brand" />
          </div>
          <p className="mt-2 text-xs text-slate-500">Core journey 62% wired</p>
        </div>
      </aside>
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dashboard" className="block">
            <Image
              src="/brand/careerflow-wordmark.png"
              alt="CareerFlow AI"
              width={160}
              height={88}
              priority
              className="h-10 w-auto object-contain object-left"
            />
          </Link>
          <span className="rounded-md border border-line px-2 py-1 text-xs font-semibold text-slate-600">MVP</span>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-slate-600",
                (pathname === item.href || pathname.startsWith(`${item.href}/`)) && "border-ink bg-ink text-white"
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="md:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
