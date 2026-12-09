"use client";

import { useRef, useState, type FormEvent } from "react";
import type { ServiceSummary } from "@/types/portal";

interface AdminServicesSectionProps {
  services: ServiceSummary[];
  onServicesChanged: (services: ServiceSummary[]) => void;
  loading?: boolean;
  loadError?: string | null;
  onReload?: () => Promise<void>;
}

interface ServiceFormState {
  name: string;
  imageUrl: string;
}

const EMPTY_FORM: ServiceFormState = { name: "", imageUrl: "" };

function errorMessage(data: { error?: string; message?: string; errors?: Record<string, string[] | string> }) {
  return data.error || data.message || Object.values(data.errors ?? {}).map((value) => Array.isArray(value) ? value[0] : value).filter(Boolean).join(" ") || "Unable to save the service.";
}

export function AdminServicesSection({ services, onServicesChanged, loading = false, loadError = null, onReload }: AdminServicesSectionProps) {
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [editing, setEditing] = useState<ServiceSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function resetEditor() {
    setCreating(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setPreview(null);
    setFormError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function startCreate() {
    resetEditor();
    setCreating(true);
    setNotice(null);
  }

  function startEdit(service: ServiceSummary) {
    setCreating(false);
    setEditing(service);
    setForm({ name: service.name, imageUrl: service.imageUrl });
    setFile(null);
    setPreview(service.imageUrl);
    setFormError(null);
    setNotice(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function selectImage(nextFile: File | null) {
    setFile(nextFile);
    setPreview(nextFile ? URL.createObjectURL(nextFile) : editing?.imageUrl ?? null);
  }

  async function uploadImage(): Promise<string> {
    if (!file) return form.imageUrl;
    const payload = new FormData();
    payload.set("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: payload });
    const data = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw new Error(data.error || "Image upload failed.");
    return data.url;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    setSaving(true);
    try {
      const imageUrl = await uploadImage();
      if (!imageUrl) throw new Error("Choose an image for this service.");
      const response = await fetch(editing ? `/api/admin/services/${editing.id}` : "/api/admin/services", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, imageUrl }),
      });
      const data = (await response.json()) as { service?: ServiceSummary; error?: string; message?: string; errors?: Record<string, string[] | string> };
      if (!response.ok || !data.service) {
        setFormError(errorMessage(data));
        return;
      }
      const savedService = data.service;
      onServicesChanged(editing ? services.map((service) => service.id === savedService.id ? savedService : service) : [savedService, ...services]);
      setNotice(editing ? "Service updated." : "Service created.");
      resetEditor();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save the service.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service: ServiceSummary) {
    setDeletingId(service.id);
    setNotice(null);
    setFormError(null);
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error || "Unable to delete the service.");
      }
      onServicesChanged(services.filter((entry) => entry.id !== service.id));
      if (editing?.id === service.id) resetEditor();
      setNotice(`${service.name} was deleted and removed from every user.`);
      setConfirmingDeleteId(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to delete the service.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">All Services ({services.length})</h2>
          <p className="mt-1 text-sm text-slate-500">Create the catalog, then enable specific services for each member.</p>
        </div>
        <button type="button" onClick={startCreate} className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700">+ New Service</button>
      </section>

      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {loadError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><p>{loadError}</p>{onReload && <button type="button" onClick={onReload} className="mt-2 font-semibold underline underline-offset-2">Try again</button>}</div>}
      {formError && !creating && !editing && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>}

      {(creating || editing) && (
        <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="service-editor-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="service-editor-title" className="text-base font-bold text-slate-900">{editing ? "Edit service" : "Create a service"}</h2>
              <p className="mt-1 text-sm text-slate-500">A name and image are required for every service.</p>
            </div>
            <button type="button" onClick={resetEditor} className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900" aria-label="Close service editor">Close</button>
          </div>
          {formError && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>}
          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label htmlFor="service-name" className="mb-1.5 block text-sm font-medium text-slate-700">Service Name</label>
                <input id="service-name" required maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Private Meeting Room" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15" />
              </div>
              <div>
                <label htmlFor="service-image-file" className="mb-1.5 block text-sm font-medium text-slate-700">Service Image</label>
                <input ref={fileRef} id="service-image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" onChange={(event) => selectImage(event.target.files?.[0] ?? null)} className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700" />
                <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP, GIF or SVG up to 5 MB.</p>
              </div>
              <div>
                <label htmlFor="service-image-url" className="mb-1.5 block text-sm font-medium text-slate-700">Or image URL</label>
                <input id="service-image-url" type="url" value={form.imageUrl} onChange={(event) => { setForm((current) => ({ ...current, imageUrl: event.target.value })); setPreview(event.target.value || null); }} placeholder="https://example.com/service.jpg" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15" />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">{saving ? "Saving..." : editing ? "Save Changes" : "Create Service"}</button>
                <button type="button" onClick={resetEditor} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
              </div>
            </div>
            <div className="flex min-h-48 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
              {preview ? <img src={preview} alt="Service preview" className="h-full min-h-48 w-full object-cover" /> : <p className="px-4 text-center text-sm text-slate-500">Image preview will appear here.</p>}
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((key) => <div key={key} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />)}</div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-slate-900">No services yet</h2>
          <p className="mt-1 text-sm text-slate-500">Create the first service to make it available for member assignment.</p>
          <button type="button" onClick={startCreate} className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Create Service</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="aspect-[16/10] bg-slate-100"><img src={service.imageUrl} alt={service.name} className="h-full w-full object-cover" /></div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words text-base font-semibold text-slate-900">{service.name}</h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">{service.enabledUserCount ?? 0} assigned</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => startEdit(service)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Edit</button>
                  {confirmingDeleteId === service.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" disabled={deletingId === service.id} onClick={() => void handleDelete(service)} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{deletingId === service.id ? "Deleting..." : "Confirm delete"}</button>
                      <button type="button" onClick={() => setConfirmingDeleteId(null)} className="text-sm text-slate-600 hover:text-slate-900">Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmingDeleteId(service.id)} className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">Delete</button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
