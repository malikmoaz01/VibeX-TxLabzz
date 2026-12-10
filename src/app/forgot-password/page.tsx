"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Mail } from "lucide-react";
import { AuthSecurityNote, AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function requestReset(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setError(data.error || "We could not submit your request. Please try again.");
        return;
      }
      setMessage(data.message || "Your request has been received.");
    } catch {
      setError("We could not connect to VibeX. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <section className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:col-span-2 lg:px-10">
        <div className="mx-auto w-full max-w-[470px] rounded-[22px] border border-[#E1E7DF] bg-[#FFFEFA] p-6 shadow-[0_22px_70px_-38px_rgba(20,54,47,.3)] sm:p-10">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#527465] transition hover:text-[#14362F]">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            Back to sign in
          </Link>
          {message ? (
            <div className="py-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EFE3] text-[#306A4E]">
                <Check className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <h1 className="mt-6 text-2xl font-semibold tracking-[-0.035em] text-[#14362F]">Request received</h1>
              <p className="mt-3 text-[14px] leading-6 text-[#64756C]">{message}</p>
              <p className="mt-5 text-[13px] leading-6 text-[#78867E]">An administrator will restore access through the existing VibeX password reset process. No email reset link will be sent.</p>
              <Link href="/login" className="mt-8 flex h-11 items-center justify-center rounded-xl bg-[#14362F] text-[13px] font-semibold text-white transition hover:bg-[#1D4B3F]">Return to sign in</Link>
            </div>
          ) : (
            <>
              <span className="mt-8 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EFE4] text-[#36654F]">
                <Mail className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h1 className="mt-5 text-2xl font-semibold tracking-[-0.035em] text-[#14362F]">Forgot your password?</h1>
              <p className="mt-2 text-[14px] leading-6 text-[#64756C]">Enter your member email. Your request will be securely routed to a VibeX administrator for review.</p>
              {error && <div role="alert" className="mt-6 rounded-xl border border-[#E7C5B8] bg-[#FFF6F1] px-4 py-3 text-[13px] leading-5 text-[#933E2D]">{error}</div>}
              <form onSubmit={requestReset} className="mt-7" noValidate>
                <label htmlFor="reset-email" className="mb-2 block text-[13px] font-semibold text-[#293F38]">Email Address</label>
                <input id="reset-email" name="email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="h-12 w-full rounded-xl border border-[#DCE2DD] bg-[#FCFCFA] px-4 text-[15px] text-[#152B25] outline-none transition placeholder:text-[#A1ACA7] focus:border-[#427B66] focus:bg-white focus:ring-4 focus:ring-[#427B66]/10" />
                <button type="submit" disabled={submitting} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#14362F] px-4 text-[14px] font-semibold text-white transition hover:bg-[#1D4B3F] disabled:cursor-not-allowed disabled:opacity-60">
                  {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                  {submitting ? "Submitting..." : "Request password help"}
                  {!submitting && <ArrowRight className="h-4 w-4" strokeWidth={1.8} />}
                </button>
              </form>
              <div className="mt-8">
                <AuthSecurityNote />
              </div>
            </>
          )}
        </div>
      </section>
    </AuthShell>
  );
}
