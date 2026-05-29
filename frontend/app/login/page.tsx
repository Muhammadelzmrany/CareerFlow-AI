"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { getPasswordChecks, isStrongPassword } from "@/lib/password";
import { resetPasswordForEmail, signInWithOAuth, signInWithPassword, signUpWithPassword } from "@/services/authService";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "reset";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const passwordChecks = useMemo(() => getPasswordChecks(password), [password]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      if (mode === "signin") {
        const result = await signInWithPassword(email.trim().toLowerCase(), password);
        if (result.error) {
          setError("Invalid email or password.");
          return;
        }
        window.location.href = "/dashboard";
        return;
      }

      if (mode === "signup") {
        if (!isStrongPassword(password)) {
          setError("Use a stronger password before creating the account.");
          return;
        }
        const result = await signUpWithPassword(email.trim().toLowerCase(), password, fullName.trim());
        if (result.error) {
          setError("Could not create this account. Check your details and try again.");
          return;
        }
        setMessage("Account created. Check your email if confirmation is enabled.");
        return;
      }

      const result = await resetPasswordForEmail(email.trim().toLowerCase());
      if (result.error) {
        setError("Could not send a reset email. Try again in a moment.");
        return;
      }
      setMessage("Password reset link sent.");
    } catch (_requestError) {
      setError("Authentication is not configured yet. Add Supabase keys in the environment files.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOAuth(provider: "google" | "facebook") {
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const result = await signInWithOAuth(provider);
      if (result.error) {
        setError("Social login is not available yet.");
      }
    } catch (_error) {
      setError("Authentication is not configured yet. Add Supabase keys in the environment files.");
    } finally {
      setIsLoading(false);
    }
  }

  const title = mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Reset password";

  return (
    <main className="min-h-screen px-4 py-6">
      <section className="mx-auto grid min-h-[calc(100vh-48px)] max-w-6xl overflow-hidden rounded-md border border-line bg-white shadow-panel lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden border-r border-line bg-ink p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="rounded-md bg-white p-3">
              <Image
                src="/brand/careerflow-wordmark.png"
                alt="CareerFlow AI"
                width={300}
                height={164}
                priority
                className="h-24 w-auto object-contain object-left"
              />
            </div>
            <div className="mt-10 max-w-md">
              <h1 className="text-3xl font-semibold tracking-[0px]">One account for the hiring workflow</h1>
              <p className="mt-4 text-sm leading-6 text-white/68">
                Supabase Auth handles identity, sessions, OAuth, reset links, and password hashing outside application tables.
              </p>
            </div>
            <div className="mt-8 overflow-hidden rounded-md border border-white/10 bg-white">
              <Image
                src="/brand/careerflow-hero.png"
                alt="CareerFlow AI automation workflow"
                width={1408}
                height={768}
                priority
                className="aspect-[16/9] w-full object-contain"
              />
            </div>
          </div>

          <div className="grid gap-3">
            {[
              ["Backend-only secrets", LockKeyhole],
              ["Role-based admin access", UserRound],
              ["OAuth and email login", KeyRound]
            ].map(([label, Icon]) => (
              <div key={label as string} className="flex items-center gap-3 rounded-md border border-white/10 bg-white/5 p-3">
                <Icon className="h-4 w-4 text-white/80" aria-hidden="true" />
                <span className="text-sm font-semibold text-white/82">{label as string}</span>
              </div>
            ))}
          </div>
        </aside>

        <div className="grid content-center p-5 sm:p-8">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 lg:hidden">
              <Image
                src="/brand/careerflow-wordmark.png"
                alt="CareerFlow AI"
                width={220}
                height={120}
                priority
                className="h-16 w-auto object-contain object-left"
              />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Secure workspace</p>
            </div>

            <div className="mb-5 grid grid-cols-3 rounded-md border border-line bg-paper p-1">
              {[
                ["signin", "Login"],
                ["signup", "Register"],
                ["reset", "Reset"]
              ].map(([nextMode, label]) => (
                <button
                  key={nextMode}
                  type="button"
                  onClick={() => {
                    setMode(nextMode as Mode);
                    setError("");
                    setMessage("");
                  }}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-semibold text-slate-600",
                    mode === nextMode && "bg-white text-ink shadow-soft"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="rounded-md border border-line bg-white p-5 shadow-soft">
              <div className="mb-5">
                <h2 className="text-2xl font-semibold text-ink">{title}</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {mode === "signin" ? "Use your account credentials or a connected provider." : null}
                  {mode === "signup" ? "Create a user account with a strong password." : null}
                  {mode === "reset" ? "Receive a secure password reset link by email." : null}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void handleOAuth("google")}
                  disabled={isLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-white text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="grid h-5 w-5 place-items-center rounded-full border border-line text-xs font-bold">G</span>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => void handleOAuth("facebook")}
                  disabled={isLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-white text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[#1877f2] text-xs font-bold text-white">f</span>
                  Facebook
                </button>
              </div>

              <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                <span className="h-px flex-1 bg-line" />
                Email
                <span className="h-px flex-1 bg-line" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" ? (
                  <label className="grid gap-2 text-sm font-semibold text-ink">
                    Full name
                    <span className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        autoComplete="name"
                        className="h-11 w-full rounded-md border border-line bg-paper pl-10 pr-3 text-sm"
                        placeholder="Your name"
                      />
                    </span>
                  </label>
                ) : null}

                <label className="grid gap-2 text-sm font-semibold text-ink">
                  Email
                  <span className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      type="email"
                      autoComplete="email"
                      className="h-11 w-full rounded-md border border-line bg-paper pl-10 pr-3 text-sm"
                      placeholder="name@example.com"
                    />
                  </span>
                </label>

                {mode !== "reset" ? (
                  <label className="grid gap-2 text-sm font-semibold text-ink">
                    Password
                    <span className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        minLength={12}
                        type={showPassword ? "text" : "password"}
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                        className="h-11 w-full rounded-md border border-line bg-paper pl-10 pr-11 text-sm"
                        placeholder="Minimum 12 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-white"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </span>
                  </label>
                ) : null}

                {mode === "signup" ? (
                  <div className="grid gap-2 rounded-md border border-line bg-paper p-3">
                    {passwordChecks.map((check) => (
                      <div key={check.label} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <CheckCircle2 className={cn("h-4 w-4", check.passed ? "text-success" : "text-slate-300")} aria-hidden="true" />
                        {check.label}
                      </div>
                    ))}
                  </div>
                ) : null}

                {error ? <p className="rounded-md border border-danger/20 bg-danger/5 p-3 text-sm font-medium text-danger">{error}</p> : null}
                {message ? <p className="rounded-md border border-success/20 bg-success/5 p-3 text-sm font-medium text-success">{message}</p> : null}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LockKeyhole className="h-4 w-4" aria-hidden="true" />}
                  {title}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
