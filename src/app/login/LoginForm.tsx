"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";

type LoginResponse = {
  error?: string;
  message?: string;
  role?: "ADMIN" | "USER";
};

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [signedIn, setSignedIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const nextErrors = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : "Enter a valid email address.",
      password: password ? undefined : "Enter your password.",
    };
    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = (await response.json()) as LoginResponse;
      if (!response.ok) {
        setError(data.error || data.message || "Unable to sign in.");
        return;
      }
      setSignedIn(true);
      router.push(data.role === "ADMIN" ? "/admin" : "/portal");
      router.refresh();
    } catch {
      setError("We could not connect to VibeX. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="login-email" className="mb-2 block text-[13px] font-semibold text-slate-800">Email Address</label>
        <div className="relative">
          <Mail aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 h-[17px] w-[17px] -translate-y-1/2 text-slate-400" strokeWidth={1.8} />
          <input id="login-email" name="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(event) => { setEmail(event.target.value); setFieldErrors((current) => ({ ...current, email: undefined })); }} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "login-email-error" : undefined} placeholder="you@company.com" className="h-12 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-11 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10" />
        </div>
        {fieldErrors.email && <p id="login-email-error" role="alert" className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.email}</p>}
      </div>
      <div>
        <label htmlFor="login-password" className="mb-2 block text-[13px] font-semibold text-slate-800">Password</label>
        <div className="relative">
          <LockKeyhole aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 h-[17px] w-[17px] -translate-y-1/2 text-slate-400" strokeWidth={1.8} />
          <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined })); }} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "login-password-error" : undefined} placeholder="Enter your password" className="h-12 w-full rounded-xl border border-slate-300 bg-white pr-12 pl-11 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10" />
          <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
            {showPassword ? <EyeOff className="h-[17px] w-[17px]" strokeWidth={1.8} /> : <Eye className="h-[17px] w-[17px]" strokeWidth={1.8} />}
          </button>
        </div>
        {fieldErrors.password && <p id="login-password-error" role="alert" className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.password}</p>}
      </div>
      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-slate-600">
          <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-blue-600" />
          Remember me
        </label>
        <Link href="/forgot-password" className="text-[13px] font-semibold text-blue-600 underline-offset-4 transition hover:text-blue-700 hover:underline">Forgot password?</Link>
      </div>
      <button type="submit" disabled={submitting} className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-[14px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,.8)] transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
        {submitting ? "Signing in..." : signedIn ? "Signed in. Opening workspace..." : "Sign In"}
        {!submitting && !signedIn && <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
      </button>
      <p className="text-center text-[13px] text-slate-600">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-blue-600 underline-offset-4 hover:text-blue-700 hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}
