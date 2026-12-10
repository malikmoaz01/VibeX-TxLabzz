"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Printer,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { CnicImageField } from "@/components/CnicImageField";
import { PhoneField } from "./PhoneField";
import {
  TERMS,
  credentialsSchema,
  formatCnic,
  formatCnicInput,
  internationalNumber,
  validateCredentialsOnly,
  validateDraft,
  validateIdentityOnly,
  validatePersonalOnly,
  type RegistrationDraft,
} from "@/app/register/register-form";

const STEPS = [
  { label: "Personal Information", short: "Personal", icon: UserRound },
  { label: "Identity Verification", short: "Identity", icon: BadgeCheck },
  { label: "Account Credentials", short: "Account", icon: LockKeyhole },
  { label: "Terms & Conditions", short: "Terms", icon: FileText },
];

const INITIAL_DRAFT: RegistrationDraft = {
  firstName: "",
  lastName: "",
  mobileCountry: "PK",
  mobileNumber: "",
  cnic: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptedTerms: false,
};

type ServerError = {
  errors?: Record<string, string[]>;
  error?: string;
  message?: string;
};

const inputClass = "h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10";

function FieldError({ message }: { message?: string }) {
  return message ? <p role="alert" className="mt-1.5 text-[11px] font-medium text-[#DC2626]">{message}</p> : null;
}

function Stepper({ step }: { step: number }) {
  return (
    <nav aria-label="Registration progress" className="flex rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5">
      {STEPS.map((item, index) => {
        const Icon = item.icon;
        const active = index === step;
        const complete = index < step;
        return (
          <div key={item.label} className="relative flex min-w-0 flex-1 items-center">
            <div
              aria-current={active ? "step" : undefined}
              className={[
                "relative z-10 flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 py-2.5 transition-colors sm:justify-start sm:px-3",
                active ? "bg-[#EFF6FF]" : "",
              ].join(" ")}
            >
              <span aria-label={complete ? `${index + 1}, completed` : undefined} className={[
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                complete ? "border-[#2563EB] bg-[#2563EB] text-white" : active ? "border-[#2563EB] bg-white text-[#1D4ED8]" : "border-slate-300 bg-white text-slate-400",
              ].join(" ")}>
                {complete ? <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> : index + 1}
              </span>
              <span className="min-w-0">
                <span className={active ? "block text-[11px] font-semibold text-[#0F172A] sm:text-[12px]" : "hidden text-[12px] font-medium text-slate-500 sm:block"}>{item.label}</span>
                <span className="mt-0.5 block text-[9px] font-medium tracking-wide text-slate-400 uppercase sm:hidden">{item.short}</span>
              </span>
              <Icon className="hidden h-4 w-4 shrink-0 text-slate-400 lg:block" strokeWidth={1.7} />
            </div>
            {index < STEPS.length - 1 && <span className="mx-0.5 h-px w-2 bg-slate-200 sm:w-3" />}
          </div>
        );
      })}
    </nav>
  );
}

export function RegistrationWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<RegistrationDraft>(INITIAL_DRAFT);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [frontUrl, setFrontUrl] = useState<string | null>(null);
  const [backUrl, setBackUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [printing, setPrinting] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (frontUrl) URL.revokeObjectURL(frontUrl);
  }, [frontUrl]);
  useEffect(() => () => {
    if (backUrl) URL.revokeObjectURL(backUrl);
  }, [backUrl]);

  function chooseFront(file: File | null) {
    if (frontUrl) URL.revokeObjectURL(frontUrl);
    setFront(file);
    setFrontUrl(file ? URL.createObjectURL(file) : null);
    setErrors((current) => ({ ...current, cnicFrontImage: "" }));
  }

  function chooseBack(file: File | null) {
    if (backUrl) URL.revokeObjectURL(backUrl);
    setBack(file);
    setBackUrl(file ? URL.createObjectURL(file) : null);
    setErrors((current) => ({ ...current, cnicBackImage: "" }));
  }

  function update<K extends keyof RegistrationDraft>(field: K, value: RegistrationDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    const key = String(field);
    setErrors((current) => {
      const next: Record<string, string> = { ...current };
      delete next[key];
      return next;
    });
    setServerError(null);
  }

  function reportProblems(next: Record<string, string>) {
    setErrors(next);
    setServerError("Please review the highlighted information.");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function nextStep() {
    let stepErrors: Record<string, string> = {};
    if (step === 0) stepErrors = validatePersonalOnly(draft);
    if (step === 1) stepErrors = validateIdentityOnly(draft, front, back);
    if (step === 2) stepErrors = validateCredentialsOnly(draft);
    if (step === 3) stepErrors = draft.acceptedTerms ? {} : { acceptedTerms: "Accept the Terms & Conditions to join VibeX." };
    if (Object.keys(stepErrors).length) {
      reportProblems(stepErrors);
      return;
    }
    setErrors({});
    setServerError(null);
    setStep((current) => Math.min(3, current + 1));
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function previousStep() {
    setErrors({});
    setServerError(null);
    setStep((current) => Math.max(0, current - 1));
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function printDocument() {
    if (!frontUrl || !backUrl) return;
    const preload = (url: string) => new Promise<void>((resolve) => {
      const image = new Image();
      image.onload = () => resolve();
      image.onerror = () => resolve();
      image.src = url;
    });
    await Promise.all([preload(frontUrl), preload(backUrl)]);
    setPrinting(true);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const allErrors: Record<string, string> = validateDraft(draft, front, back);
    if (Object.keys(allErrors).length) {
      const firstStep =
        allErrors["firstName"] || allErrors["lastName"] || allErrors["mobileNumber"] ? 0
          : allErrors["cnic"] || allErrors["cnicFrontImage"] || allErrors["cnicBackImage"] ? 1
            : allErrors["email"] || allErrors["password"] || allErrors["confirmPassword"] ? 2
              : 3;
      setStep(firstStep);
      reportProblems(allErrors);
      return;
    }
    if (submitting || !front || !back) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const data = new FormData();
      data.set("details", JSON.stringify({
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        mobileNumber: internationalNumber(draft.mobileCountry, draft.mobileNumber),
        email: draft.email.trim(),
        cnic: draft.cnic.replace(/\D/g, ""),
        password: draft.password,
        acceptedTerms: true,
      }));
      data.set("cnicFrontImage", front);
      data.set("cnicBackImage", back);
      const response = await fetch("/api/auth/register", { method: "POST", body: data });
      const result = (await response.json()) as ServerError;
      if (!response.ok) {
        const next: Record<string, string> = {};
        for (const [field, messages] of Object.entries(result.errors ?? {})) {
          next[field] = messages[0] ?? "Review this field.";
        }
        setErrors(next);
        const firstStep = next.firstName || next.lastName || next.mobileNumber ? 0
          : next.cnic || next.cnicFrontImage || next.cnicBackImage ? 1
            : next.email || next.password || next.confirmPassword ? 2 : 3;
        setStep(firstStep);
        setServerError(result.error || result.message || "We could not create your account.");
        return;
      }
      router.push("/portal");
      router.refresh();
    } catch {
      setServerError("We could not connect to VibeX. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const passwordChecks = useMemo(() => [
    { label: "8 or more characters", met: draft.password.length >= 8 },
    { label: "Upper & lowercase", met: /[a-z]/.test(draft.password) && /[A-Z]/.test(draft.password) },
    { label: "At least one number", met: /\d/.test(draft.password) },
  ], [draft.password]);
  const passwordResult = draft.password ? credentialsSchema.shape.password.safeParse(draft.password) : null;

  return (
    <div className="mx-auto w-full max-w-[1000px]" ref={topRef}>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
        <span className="inline-flex items-center gap-2 font-mono text-[9px] font-semibold tracking-[0.18em] text-blue-600 uppercase"><span className="h-1.5 w-1.5 rounded-full bg-lime-400" />VibeX membership enrollment</span>
            <h1 className="mt-2 text-[clamp(1.8rem,3.5vw,2.65rem)] leading-[1.12] font-semibold tracking-[-0.045em] text-slate-950">Build your vibe. <span className="text-blue-600">Join VibeX.</span></h1>
          <p className="mt-2 text-[13px] leading-6 text-slate-500">Your details, identity check and account access in one secure registration.</p>
        </div>
        <Link href="/login" className="text-[12px] font-semibold text-blue-600 underline-offset-4 hover:underline">Already have an account? Sign in</Link>
      </div>
      <Stepper step={step} />
      {serverError && (
        <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[12px] leading-5 text-[#B91C1C]">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
          {serverError}
        </div>
      )}
      <form onSubmit={submit} noValidate className="mt-5 overflow-hidden rounded-[22px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_25px_70px_-42px_rgba(37,99,235,.32)] print:hidden">
        <div className="border-b border-[#E2E8F0] px-5 py-5 sm:px-9">
          <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] font-semibold tracking-[0.14em] text-[#64748B] uppercase">Step {step + 1} of 4</span>
          <span className="font-mono text-[9px] font-medium text-[#64748B]">{Math.round((step / 4) * 100)}% complete</span>
          </div>
          <h2 className="mt-1.5 text-[20px] font-semibold tracking-[-0.025em] text-[#0F172A]">{STEPS[step].label}</h2>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#E2E8F0]"><div className="h-full rounded-full bg-[#2563EB] transition-[width] duration-500 ease-out" style={{ width: `${step * 25}%` }} /></div>
        </div>
        <div className="min-h-[330px] px-5 py-6 sm:px-9 sm:py-8">
          <div key={step} className="animate-[fade-in_220ms_ease-out]">
            {step === 0 && <PersonalStep draft={draft} errors={errors} update={update} />}
            {step === 1 && <IdentityStep draft={draft} errors={errors} update={update} front={front} back={back} chooseFront={chooseFront} chooseBack={chooseBack} />}
            {step === 2 && <CredentialsStep draft={draft} errors={errors} update={update} showPassword={showPassword} showConfirm={showConfirm} setShowPassword={setShowPassword} setShowConfirm={setShowConfirm} passwordChecks={passwordChecks} passwordValid={passwordResult?.success ?? false} />}
            {step === 3 && <TermsStep draft={draft} errors={errors} update={update} onPrint={() => void printDocument()} mobileNumber={internationalNumber(draft.mobileCountry, draft.mobileNumber)} />}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 sm:px-9">
          <button type="button" onClick={previousStep} disabled={step === 0 || submitting} className="flex h-10 items-center gap-1.5 rounded-lg px-3 text-[12px] font-semibold text-[#475569] transition hover:bg-[#F1F5F9] disabled:hidden">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            Back
          </button>
          {step < 3 ? (
            <button key="continue" type="button" onClick={nextStep} className="group flex h-11 items-center gap-2 rounded-xl bg-[#2563EB] px-5 text-[12px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,.8)] transition hover:bg-[#1D4ED8]">
              Continue
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} />
            </button>
          ) : (
            <button key="join" type="submit" disabled={submitting} className="flex h-11 min-w-[133px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-[12px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,.8)] transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {submitting ? "Joining VibeX..." : "Join VibeX"}
              {!submitting && <ArrowRight className="h-4 w-4" strokeWidth={1.8} />}
            </button>
          )}
        </div>
      </form>
      <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-[#64748B] print:hidden">
        <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.8} />
        Protected enrollment · Private identity document storage
      </p>
      {printing && createPortal(
        <PrintDocument draft={draft} frontUrl={frontUrl} backUrl={backUrl} mobileNumber={internationalNumber(draft.mobileCountry, draft.mobileNumber)} />,
        document.body,
      )}
    </div>
  );
}
 
type StepProps = {
  draft: RegistrationDraft;
  errors: Record<string, string>;
  update: <K extends keyof RegistrationDraft>(field: K, value: RegistrationDraft[K]) => void;
};

function PersonalStep({ draft, errors, update }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="-mt-1 text-[12px] leading-5 text-[#64748B]">Tell us how you would like to be identified in your workspace.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="first-name" className="mb-2 block text-[12px] font-semibold text-[#1E293B]">First name</label>
          <input id="first-name" name="firstName" autoComplete="given-name" required value={draft.firstName} onChange={(event) => update("firstName", event.target.value)} placeholder="Enter first name" aria-invalid={Boolean(errors.firstName)} className={inputClass} />
          <FieldError message={errors.firstName} />
        </div>
        <div>
          <label htmlFor="last-name" className="mb-2 block text-[12px] font-semibold text-[#1E293B]">Last name</label>
          <input id="last-name" name="lastName" autoComplete="family-name" required value={draft.lastName} onChange={(event) => update("lastName", event.target.value)} placeholder="Enter last name" aria-invalid={Boolean(errors.lastName)} className={inputClass} />
          <FieldError message={errors.lastName} />
        </div>
      </div>
      <div>
        <label htmlFor="mobile-number" className="mb-2 block text-[12px] font-semibold text-[#1E293B]">Mobile number</label>
        <PhoneField country={draft.mobileCountry} number={draft.mobileNumber} onChange={(country, number) => {
          update("mobileCountry", country);
          update("mobileNumber", number);
        }} />
        <FieldError message={errors.mobileNumber} />
        <p className="mt-2 text-[10px] leading-4 text-[#64748B]">Select your country and enter the national mobile number shown in the example.</p>
      </div>
      <div className="flex gap-3 rounded-xl bg-[#EFF6FF] p-4 text-[11px] leading-5 text-[#475569]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" strokeWidth={1.8} />
        Your personal information is kept private and used to manage your membership.
      </div>
    </div>
  );
}

function IdentityStep({ draft, errors, update, front, back, chooseFront, chooseBack }: StepProps & {
  front: File | null;
  back: File | null;
  chooseFront: (file: File | null) => void;
  chooseBack: (file: File | null) => void;
}) {
  return (
    <div className="space-y-5">
      <p className="-mt-1 text-[12px] leading-5 text-[#64748B]">Verify your identity with your CNIC and clear images of both sides.</p>
      <div>
        <label htmlFor="cnic-number" className="mb-2 block text-[12px] font-semibold text-[#1E293B]">CNIC number</label>
        <input id="cnic-number" name="cnic" inputMode="numeric" autoComplete="off" required maxLength={15} value={draft.cnic} onChange={(event) => update("cnic", formatCnicInput(event.target.value))} placeholder="12345-1234567-1" aria-invalid={Boolean(errors.cnic)} className="h-12 w-full max-w-[360px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 font-mono text-[15px] tracking-[0.04em] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10" />
        <FieldError message={errors.cnic} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <CnicImageField side="front" file={front} onChange={chooseFront} error={errors.cnicFrontImage} />
        <CnicImageField side="back" file={back} onChange={chooseBack} error={errors.cnicBackImage} />
      </div>
      <p className="text-[10px] leading-4 text-[#64748B]">Images are uploaded over a secure connection and stored in private document storage.</p>
    </div>
  );
}

function PasswordField({ id, label, value, autoComplete, show, setShow, onChange, error }: {
  id: string;
  label: string;
  value: string;
  autoComplete: string;
  show: boolean;
  setShow: (visible: boolean) => void;
  onChange: (value: string) => void;
  error?: string;
}) {
  const Icon = show ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[12px] font-semibold text-[#1E293B]">{label}</label>
      <div className="relative">
        <input id={id} name={id} type={show ? "text" : "password"} autoComplete={autoComplete} required value={value} onChange={(event) => onChange(event.target.value)} placeholder="Enter your password" aria-invalid={Boolean(error)} className={inputClass + " pr-12"} />
        <button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)} className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
      <FieldError message={error} />
    </div>
  );
}

function CredentialsStep({ draft, errors, update, showPassword, showConfirm, setShowPassword, setShowConfirm, passwordChecks, passwordValid }: StepProps & {
  showPassword: boolean;
  showConfirm: boolean;
  setShowPassword: (visible: boolean) => void;
  setShowConfirm: (visible: boolean) => void;
  passwordChecks: { label: string; met: boolean }[];
  passwordValid: boolean;
}) {
  return (
    <div className="space-y-5">
      <p className="-mt-1 text-[12px] leading-5 text-[#64748B]">Set the email and password you will use to sign in to VibeX.</p>
      <div>
        <label htmlFor="register-email" className="mb-2 block text-[12px] font-semibold text-[#1E293B]">Email address</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" strokeWidth={1.8} />
          <input id="register-email" name="email" type="email" autoComplete="email" required value={draft.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} className={inputClass + " pl-10"} />
        </div>
        <FieldError message={errors.email} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <PasswordField id="register-password" label="Password" value={draft.password} autoComplete="new-password" show={showPassword} setShow={setShowPassword} onChange={(value) => update("password", value)} error={errors.password} />
        </div>
        <PasswordField id="confirm-password" label="Confirm password" value={draft.confirmPassword} autoComplete="new-password" show={showConfirm} setShow={setShowConfirm} onChange={(value) => update("confirmPassword", value)} error={errors.confirmPassword} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {passwordChecks.map((check) => (
          <span key={check.label} className={check.met ? "flex items-center gap-1.5 text-[10px] font-medium text-[#2563EB]" : "flex items-center gap-1.5 text-[10px] text-[#64748B]"}>
            <span className={"flex h-3.5 w-3.5 items-center justify-center rounded-full " + (check.met ? "bg-[#DBEAFE]" : "border border-[#CBD5E1]")}>
              {check.met && <Check className="h-2.5 w-2.5" strokeWidth={2.5} />}
            </span>
            {check.label}
          </span>
        ))}
      </div>
      {passwordValid && <p className="text-[10px] text-[#475569]">Password meets VibeX security requirements.</p>}
    </div>
  );
}
 
function TermsStep({ draft, errors, update, onPrint, mobileNumber }: StepProps & {
  onPrint: () => void;
  mobileNumber: string;
}) {
  return (
    <>
      <div className="space-y-5 print:hidden">
        <p className="-mt-1 text-[12px] leading-5 text-[#64748B]">Review and accept the membership agreement before joining VibeX.</p>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <p className="mb-2 font-mono text-[9px] font-semibold tracking-[0.13em] text-[#64748B] uppercase">Your details</p>
          <div className="grid gap-x-5 gap-y-2 text-[11px] sm:grid-cols-2">
            <p><span className="text-[#64748B]">Name </span><strong className="font-medium text-[#334155]">{draft.firstName} {draft.lastName}</strong></p>
            <p className="truncate"><span className="text-[#64748B]">Email </span><strong className="font-medium text-[#334155]">{draft.email}</strong></p>
            <p><span className="text-[#64748B]">Mobile </span><strong className="font-medium text-[#334155]">{mobileNumber}</strong></p>
            <p><span className="text-[#64748B]">CNIC </span><strong className="font-mono font-medium text-[#334155]">{formatCnic(draft.cnic)}</strong></p>
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label id="terms-label" className="text-[12px] font-semibold text-[#1E293B]">VibeX membership terms</label>
            <span className="flex items-center gap-1 text-[9px] text-[#64748B]"><FileText className="h-3 w-3" strokeWidth={1.8} /> Scroll to read</span>
          </div>
          <div tabIndex={0} aria-labelledby="terms-label" className="max-h-[235px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white px-4 py-4 text-[11px] leading-[1.75] text-[#475569] outline-none focus:ring-3 focus:ring-[#2563EB]/15">
            <p className="mb-4 text-[10px] font-semibold tracking-[0.06em] text-[#334155] uppercase">Agreement effective upon account registration</p>
            {TERMS.map((term) => (
              <div key={term.title} className="mb-4 last:mb-0">
                <h3 className="mb-1 text-[11px] font-semibold text-[#1E293B]">{term.title}</h3>
                <p>{term.body}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[11px] leading-5 text-[#334155]">
            <input type="checkbox" checked={draft.acceptedTerms} onChange={(event) => update("acceptedTerms", event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#2563EB]" />
            <span>I agree to the Terms & Conditions and consent to VibeX securely using my identity details to manage my membership.</span>
          </label>
          <FieldError message={errors.acceptedTerms} />
        </div>
            <div className="flex flex-col-reverse gap-2 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:justify-between">
            <button type="button" onClick={onPrint} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-[12px] font-semibold text-[#334155] transition hover:border-[#93C5FD] hover:bg-[#EFF6FF] print:hidden">
          <Printer className="h-4 w-4" strokeWidth={1.8} />
          Print
        </button>
            </div>
      </div>
    </>
  );
}

function PrintDocument({ draft, frontUrl, backUrl, mobileNumber }: {
  draft: RegistrationDraft;
  frontUrl: string | null;
  backUrl: string | null;
  mobileNumber: string;
}) {
  return (
    <section aria-label="VibeX registration document" className="fixed inset-0 z-[100] hidden overflow-auto bg-white p-10 print:block">
      <div className="mb-6 flex items-start justify-between border-b-2 border-[#0F172A] pb-4">
        <div>
          <p className="text-[24px] font-bold tracking-tight text-[#0F172A]">VibeX</p>
          <p className="mt-1 text-[10px] text-[#475569]">Membership registration document</p>
        </div>
        <p className="text-right text-[9px] leading-4 text-[#64748B]">Generated {new Date().toLocaleDateString("en-PK", { dateStyle: "long" })}<br />Private member document</p>
      </div>
      <h1 className="mb-4 text-[16px] font-semibold text-[#0F172A]">Member Information</h1>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-3 border border-[#CBD5E1] p-4 text-[10px]">
        <div><dt className="text-[#64748B]">First name</dt><dd className="mt-0.5 font-semibold text-[#0F172A]">{draft.firstName}</dd></div>
        <div><dt className="text-[#64748B]">Last name</dt><dd className="mt-0.5 font-semibold text-[#0F172A]">{draft.lastName}</dd></div>
        <div><dt className="text-[#64748B]">Mobile number</dt><dd className="mt-0.5 font-semibold text-[#0F172A]">{mobileNumber}</dd></div>
        <div><dt className="text-[#64748B]">CNIC number</dt><dd className="mt-0.5 font-mono font-semibold text-[#0F172A]">{formatCnic(draft.cnic)}</dd></div>
        <div className="col-span-2"><dt className="text-[#64748B]">Email address</dt><dd className="mt-0.5 font-semibold text-[#0F172A]">{draft.email}</dd></div>
      </dl>
      <h2 className="mt-6 mb-3 text-[13px] font-semibold text-[#0F172A]">CNIC Images</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1.5 text-[9px] text-[#64748B]">Front side</p>
          {frontUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={frontUrl} alt="CNIC front" className="h-[160px] w-full border border-[#CBD5E1] object-contain" />
          ) : <p className="text-[9px]">Not uploaded</p>}
        </div>
        <div>
          <p className="mb-1.5 text-[9px] text-[#64748B]">Back side</p>
          {backUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={backUrl} alt="CNIC back" className="h-[160px] w-full border border-[#CBD5E1] object-contain" />
          ) : <p className="text-[9px]">Not uploaded</p>}
        </div>
      </div>
      <h2 className="mt-6 mb-3 border-t border-[#CBD5E1] pt-5 text-[13px] font-semibold text-[#0F172A]">Terms & Conditions</h2>
      <div className="space-y-3">
        {TERMS.map((term) => (
          <div key={term.title} className="break-inside-avoid">
            <h3 className="text-[10px] font-semibold text-[#1E293B]">{term.title}</h3>
            <p className="mt-0.5 text-[9px] leading-[1.6] text-[#475569]">{term.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

