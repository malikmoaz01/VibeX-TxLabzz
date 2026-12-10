"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, Clock3, Eye, EyeOff, KeyRound, LoaderCircle, X } from "lucide-react";

type ResetRequest = {
  id: string;
  status: "PENDING" | "COMPLETED" | "DISMISSED";
  requestedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
};

export function AdminPasswordResetQueue() {
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/password-reset-requests", { cache: "no-store" });
      const data = (await response.json()) as { requests?: ResetRequest[]; error?: string };
      if (!response.ok || !data.requests) throw new Error(data.error || "Unable to load password requests.");
      setRequests(data.requests);
      setSelectedId((current) =>
        data.requests!.some((request) => request.id === current && request.status === "PENDING")
          ? current
          : data.requests!.find((request) => request.status === "PENDING")?.id ?? null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load password requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void loadRequests(), 0);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  async function completeReset(event: FormEvent) {
    event.preventDefault();
    const request = requests.find((item) => item.id === selectedId);
    const passwordError =
      password.length < 8 ? "Use at least 8 characters." :
      password.length > 128 ? "Use 128 characters or fewer." :
      !/[a-z]/.test(password) ? "Include at least one lowercase letter." :
      !/[A-Z]/.test(password) ? "Include at least one uppercase letter." :
      !/\d/.test(password) ? "Include at least one number." : null;
    if (!request) return;
    if (passwordError) {
      setError(passwordError);
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const update = await fetch(`/api/admin/password-reset-requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "COMPLETE", password }),
      });
      const updateData = (await update.json()) as { error?: string; message?: string };
      if (!update.ok) throw new Error(updateData.error || updateData.message || "Unable to update this password.");
      setMessage("Password reset completed. Active sessions were revoked and the member can sign in with the new password.");
      setPassword("");
      await loadRequests();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to complete this request.");
    } finally {
      setBusy(false);
    }
  }

  async function dismissReset(request: ResetRequest) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/password-reset-requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DISMISS" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to dismiss this request.");
      setMessage("Password reset request dismissed.");
      await loadRequests();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to dismiss this request.");
    } finally {
      setBusy(false);
    }
  }

  const selected = requests.find((request) => request.id === selectedId && request.status === "PENDING");
  const pendingCount = requests.filter((request) => request.status === "PENDING").length;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <KeyRound className="h-4 w-4 text-blue-600" strokeWidth={1.8} />
            Password reset requests
          </h2>
          <p className="mt-1 text-xs text-slate-500">Review member requests and set a new temporary password.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{pendingCount} pending</span>
      </div>
      {message && <div role="status" className="mx-5 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm text-emerald-800">{message}</div>}
      {error && <div role="alert" className="mx-5 mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="flex items-center gap-2 px-5 py-8 text-sm text-slate-500">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Loading requests...
        </div>
      ) : pendingCount === 0 ? (
        <div className="flex items-center gap-3 px-5 py-8 text-sm text-slate-500">
          <Clock3 className="h-4 w-4" strokeWidth={1.8} /> No pending password reset requests.
        </div>
      ) : (
        <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,1.1fr)]">
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
            {requests.filter((request) => request.status === "PENDING").map((request) => (
          <li key={request.id}>
                <button type="button" onClick={() => { setSelectedId(request.id); setPassword(""); setError(null); setMessage(null); }} className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition ${request.id === selectedId ? "bg-blue-50" : "hover:bg-slate-50"}`}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{request.user.firstName} {request.user.lastName}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{request.user.email}</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-slate-400">{new Date(request.requestedAt).toLocaleDateString()}</span>
                </button>
              </li>
            ))}
            {requests.filter((request) => request.status !== "PENDING").slice(0, 3).map((request) => (
              <li key={request.id} className="flex min-w-0 items-center justify-between gap-2 px-3.5 py-2.5 text-[11px] text-slate-400">
                <span className="truncate">{request.user.email}</span>
                <span className="shrink-0 capitalize">{request.status.toLowerCase()}</span>
              </li>
            ))}
          </ul>
          {selected && (
            <form onSubmit={completeReset} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="truncate text-sm font-semibold text-slate-900">{selected.user.email}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Changing this member password also revokes their active sessions.</p>
              <label htmlFor="reset-admin-password" className="mt-4 block text-xs font-semibold text-slate-700">New temporary password</label>
              <div className="relative mt-1.5">
                <input id="reset-admin-password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => { setPassword(event.target.value); setError(null); }} placeholder="Enter a secure password" className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15" />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Complete reset
                </button>
                <button type="button" disabled={busy} onClick={() => void dismissReset(selected)} className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                  <X className="h-3.5 w-3.5" />
                  Dismiss
                </button>
              </div>
            </form>
          )}
        </div>
      )}
      {!loading && pendingCount === 0 && requests.some((request) => request.status !== "PENDING") && (
        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Recently reviewed</p>
          {requests.filter((request) => request.status !== "PENDING").slice(0, 3).map((request) => (
            <p key={request.id} className="mt-1.5 truncate text-xs text-slate-500">
              {request.user.email} · {request.status.toLowerCase()}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
