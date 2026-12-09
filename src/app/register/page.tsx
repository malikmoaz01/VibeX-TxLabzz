"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Navbar } from "@/components/Navbar";
import { CnicImageField } from "@/components/CnicImageField";

interface FormState {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  cnic: string;
  password: string;
}

const INITIAL_STATE: FormState = {
  firstName: "",
  lastName: "",
  mobileNumber: "",
  email: "",
  cnic: "",
  password: "",
};

function formatCnicInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cnicFrontImage, setCnicFrontImage] = useState<File | null>(null);
  const [cnicBackImage, setCnicBackImage] = useState<File | null>(null);

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => {
      return { ...prev, [field]: value };
    });
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});
    const imageErrors: Record<string, string> = {};
    if (!cnicFrontImage) imageErrors.cnicFrontImage = "Upload or scan the front of your CNIC.";
    if (!cnicBackImage) imageErrors.cnicBackImage = "Upload or scan the back of your CNIC.";
    if (Object.keys(imageErrors).length > 0) {
      setFieldErrors(imageErrors);
      setServerError("Both sides of your CNIC are required.");
      return;
    }
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("details", JSON.stringify({ ...form, dateOfBirth: "" }));
      formData.set("cnicFrontImage", cnicFrontImage!);
      formData.set("cnicBackImage", cnicBackImage!);
      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors && typeof data.errors === "object") {
          setFieldErrors(
            Object.fromEntries(
              Object.entries(data.errors as Record<string, unknown>).map(([field, messages]) => [
                field,
                Array.isArray(messages) ? messages[0] : String(messages),
              ]),
            ),
          );
        }
        setServerError(data.error || data.message || "Registration failed.");
        return;
      }

      router.push("/portal");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Navbar user={null} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="mb-5">
            <span className="inline-flex items-center rounded-md border border-indigo-200/80 bg-indigo-50/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-indigo-700 uppercase">
              Join VibeX By TXLabz
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Complete the registration form to access the VibeX member portal.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="firstName"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  placeholder="Muhammad"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                {fieldErrors.firstName && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                  placeholder="Khan"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                {fieldErrors.lastName && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mobileNumber"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Mobile Number
                </label>
                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="tel"
                  required
                  value={form.mobileNumber}
                  onChange={(e) => updateField("mobileNumber", e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                {fieldErrors.mobileNumber && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.mobileNumber}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cnic"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  CNIC / NIC
                </label>
                <input
                  id="cnic"
                  name="cnic"
                  type="text"
                  required
                  value={formatCnicInput(form.cnic)}
                  onChange={(e) => updateField("cnic", e.target.value)}
                  placeholder="12345-1234567-1"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                />
                {fieldErrors.cnic && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.cnic}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">CNIC Images</h2>
                <p className="mt-0.5 text-xs text-slate-500">Upload both sides. Images are stored privately for identity verification.</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <CnicImageField
                  side="front"
                  file={cnicFrontImage}
                  onChange={(file) => {
                    setCnicFrontImage(file);
                    if (file) setFieldErrors((current) => ({ ...current, cnicFrontImage: "" }));
                  }}
                  error={fieldErrors.cnicFrontImage || undefined}
                />
                <CnicImageField
                  side="back"
                  file={cnicBackImage}
                  onChange={(file) => {
                    setCnicBackImage(file);
                    if (file) setFieldErrors((current) => ({ ...current, cnicBackImage: "" }));
                  }}
                  error={fieldErrors.cnicBackImage || undefined}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-blue-600 underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
