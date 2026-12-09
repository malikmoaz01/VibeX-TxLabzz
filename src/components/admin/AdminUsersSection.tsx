"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { PortalUser, ServiceSummary } from "@/types/portal";

interface AdminUsersSectionProps {
  users: PortalUser[];
  services: ServiceSummary[];
  onUserUpdated: (updated: PortalUser) => void;
}

interface UserEditForm {
  preferredStartDate: string;
  preferredEndDate: string;
  membershipTerm: string;
  accessRequested: string;
  standardHours: string;
  startTime: string;
  endTime: string;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function calculateMembershipEndDate(startDate: string, term: string): string {
  if (!startDate) return "";
  const termMonths: Record<string, number> = {
    monthly: 1,
    quarterly: 3,
    "half-yearly": 6,
    "half yearly": 6,
    "semi-annual": 6,
    "semi annual": 6,
    yearly: 12,
    annual: 12,
    annually: 12,
  };
  const months = termMonths[term.trim().toLowerCase()];
  if (!months) return "";

  const [year, month, day] = startDate.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1, day));
  const originalDay = end.getUTCDate();
  end.setUTCMonth(end.getUTCMonth() + months);
  if (end.getUTCDate() !== originalDay) end.setUTCDate(0);
  return end.toISOString().slice(0, 10);
}

export function AdminUsersSection({
  users,
  services,
  onUserUpdated,
}: AdminUsersSectionProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          No users found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Registered members will appear here once they sign up.
        </p>
      </div>
    );
  }

  return <AdminUsersList users={users} services={services} onUserUpdated={onUserUpdated} />;
}

function AdminUsersList({
  users,
  services,
  onUserUpdated,
}: AdminUsersSectionProps) {
  const [requestedUserId, setSelectedUserId] = useState<string | null>(
    () => users[0]?.id ?? null,
  );
  const selectedUser =
    users.find((u) => u.id === requestedUserId) ?? users[0] ?? null;

  const [form, setForm] = useState<UserEditForm>(() => ({
    preferredStartDate: toDateInputValue(
      selectedUser?.preferredStartDate ?? null,
    ),
    preferredEndDate: toDateInputValue(
      selectedUser?.preferredEndDate ?? null,
    ),
    membershipTerm: selectedUser?.membershipTerm ?? "",
    accessRequested: selectedUser?.accessRequested ?? "",
    standardHours: selectedUser?.standardHours ?? "",
    startTime: selectedUser?.startTime ?? "",
    endTime: selectedUser?.endTime ?? "",
  }));

  const [savingInfo, setSavingInfo] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [infoErrors, setInfoErrors] = useState<Record<string, string[]>>({});
  const [togglingServiceId, setTogglingServiceId] = useState<string | null>(
    null,
  );
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);

  function selectUser(user: PortalUser) {
    setSelectedUserId(user.id);
    setForm({
      preferredStartDate: toDateInputValue(user.preferredStartDate),
      preferredEndDate: toDateInputValue(user.preferredEndDate),
      membershipTerm: user.membershipTerm ?? "",
      accessRequested: user.accessRequested ?? "",
      standardHours: user.standardHours ?? "",
      startTime: user.startTime ?? "",
      endTime: user.endTime ?? "",
    });
    setInfoMessage(null);
    setInfoError(null);
    setInfoErrors({});
    setServiceError(null);
    setServiceNotice(null);
  }

  async function handleSaveUserInfo(e: FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;

    setSavingInfo(true);
    setInfoMessage(null);
    setInfoError(null);
    setInfoErrors({});

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferredStartDate: form.preferredStartDate || null,
          preferredEndDate: form.preferredEndDate || null,
          membershipTerm: form.membershipTerm || null,
          accessRequested: form.accessRequested || null,
          standardHours: form.standardHours || null,
          startTime: form.startTime || null,
          endTime: form.endTime || null,
        }),
      });

      const data = (await res.json()) as {
        user?: PortalUser;
        error?: string;
        errors?: Record<string, string[]>;
      };

      if (!res.ok || !data.user) {
        setInfoError(data.error || "Failed to save user details.");
        setInfoErrors(data.errors ?? {});
        return;
      }

      onUserUpdated(data.user);
      setForm({
        preferredStartDate: toDateInputValue(data.user.preferredStartDate),
        preferredEndDate: toDateInputValue(data.user.preferredEndDate),
        membershipTerm: data.user.membershipTerm ?? "",
        accessRequested: data.user.accessRequested ?? "",
        standardHours: data.user.standardHours ?? "",
        startTime: data.user.startTime ?? "",
        endTime: data.user.endTime ?? "",
      });
      setInfoMessage("User information updated.");
    } catch {
      setInfoError("Network error while saving user information.");
    } finally {
      setSavingInfo(false);
    }
  }

  async function handleToggleService(serviceId: string, nextEnabled: boolean) {
    if (!selectedUser) return;
    setTogglingServiceId(serviceId);
    setServiceError(null);
    setServiceNotice(null);

    try {
      const res = await fetch(
        `/api/admin/users/${selectedUser.id}/services`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceId, enabled: nextEnabled }),
        },
      );

      const data = (await res.json()) as {
        userServices?: PortalUser["serviceAssignments"];
        error?: string;
      };

      if (!res.ok || !data.userServices) {
        setServiceError(data.error || "Failed to update service access.");
        return;
      }

      onUserUpdated({
        ...selectedUser,
        serviceAssignments: data.userServices,
      });
      const changedService = services.find((service) => service.id === serviceId);
      setServiceNotice(
        `${changedService?.name ?? "Service"} is now ${nextEnabled ? "enabled" : "disabled"}.`,
      );
    } catch {
      setServiceError("Network error while updating service access.");
    } finally {
      setTogglingServiceId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Users list */}
      <div className="order-2 lg:order-1 lg:col-span-5">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 id="members-list-heading" className="text-sm font-bold text-slate-900">
              Members ({users.length})
            </h2>
          </div>
          <ul aria-labelledby="members-list-heading" className="divide-y divide-slate-100">
            {users.map((u) => {
              const isSelected = selectedUser?.id === u.id;
              const enabledCount =
                u.serviceAssignments?.filter((us) => us.enabled).length ?? 0;

              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => selectUser(u)}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? "bg-blue-50/70"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {u.firstName} {u.lastName}
                        </p>
                        {u.role === "ADMIN" && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {u.email}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        CNIC: {u.cnic}
                      </p>
                    </div>
                    {u.role !== "ADMIN" && (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {enabledCount} service{enabledCount === 1 ? "" : "s"}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Right: Selected user details, membership info, and service toggles */}
      <div className="order-1 space-y-6 lg:order-2 lg:col-span-7">
        {selectedUser && (
          <>
            {/* Registration Summary */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Registration Details
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-slate-500">
                    Full Name
                  </span>
                  <p className="font-medium text-slate-900">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">
                    First / Last Name
                  </span>
                  <p className="font-medium text-slate-900">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">
                    Mobile Number
                  </span>
                  <p className="font-medium text-slate-900">
                    {selectedUser.mobileNumber}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">
                    Email Address
                  </span>
                  <p className="font-medium text-slate-900">
                    {selectedUser.email}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">
                    CNIC / NIC
                  </span>
                  <p className="font-medium text-slate-900">
                    {selectedUser.cnic}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">CNIC Images</h2>
              <p className="mt-0.5 text-xs text-slate-500">Private identity documents. Images load through an authenticated admin request.</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CnicImagePreview label="Front" userId={selectedUser.id} side="front" storageKey={selectedUser.cnicFrontImage} />
                <CnicImagePreview label="Back" userId={selectedUser.id} side="back" storageKey={selectedUser.cnicBackImage} />
              </div>
            </section>

            {selectedUser.role !== "ADMIN" && (
              <>
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Membership & Access Information
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage the membership period, access requested, and working
                hours.
              </p>

              {infoMessage && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm text-emerald-800">
                  {infoMessage}
                </div>
              )}
              {infoError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700">
                  {infoError}
                </div>
              )}

              <form
                onSubmit={handleSaveUserInfo}
                className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="preferredStartDate"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Preferred Start Date
                  </label>
                  <input
                    id="preferredStartDate"
                    type="date"
                    value={form.preferredStartDate}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        preferredStartDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  {infoErrors.preferredStartDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {infoErrors.preferredStartDate[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="preferredEndDate"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    End Date
                  </label>
                  <input
                    id="preferredEndDate"
                    type="date"
                    min={form.preferredStartDate || undefined}
                    value={form.preferredEndDate}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        preferredEndDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  {infoErrors.preferredEndDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {infoErrors.preferredEndDate[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="membershipTerm"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Membership Term
                  </label>
                  <input
                    id="membershipTerm"
                    type="text"
                    value={form.membershipTerm}
                    onChange={(e) => {
                      const membershipTerm = e.target.value;
                      setForm((p) => ({
                        ...p,
                        membershipTerm,
                        preferredEndDate:
                          calculateMembershipEndDate(
                            p.preferredStartDate,
                            membershipTerm,
                          ) || p.preferredEndDate,
                      }));
                    }}
                    placeholder="e.g. Monthly, Quarterly, Annual"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="accessRequested"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Access Requested
                  </label>
                  <input
                    id="accessRequested"
                    type="text"
                    value={form.accessRequested}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        accessRequested: e.target.value,
                      }))
                    }
                    placeholder="e.g. 24/7 Lab & Coworking"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="standardHours"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Standard Hours
                  </label>
                  <input
                    id="standardHours"
                    type="text"
                    value={form.standardHours}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, standardHours: e.target.value }))
                    }
                    placeholder="e.g. 40 hrs/week"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="startTime"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Start Time
                  </label>
                  <input
                    id="startTime"
                    type="time"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, startTime: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="endTime"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    End Time
                  </label>
                  <input
                    id="endTime"
                    type="time"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, endTime: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingInfo}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-50"
                  >
                    {savingInfo ? "Saving..." : "Save User Information"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Assigned Services
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Enable or disable individual services for{" "}
                <span className="font-semibold text-slate-700">
                  {selectedUser.firstName} {selectedUser.lastName}
                </span>
                .
              </p>

              {serviceError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700">
                  {serviceError}
                </div>
              )}
              {serviceNotice && !serviceError && (
                <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm text-emerald-800">
                  {serviceNotice}
                </div>
              )}

              {services.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No services created yet. Switch to the Services tab to create
                  one.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {services.map((svc) => {
                    const assignment = selectedUser.serviceAssignments?.find(
                      (us) => us.serviceId === svc.id,
                    );
                    const isEnabled = Boolean(assignment?.enabled);
                    const isBusy = togglingServiceId === svc.id;

                    return (
                      <li
                        key={svc.id}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={svc.imageUrl}
                            alt={svc.name}
                            className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">
                              {svc.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {isEnabled ? "Enabled for user" : "Disabled"}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={isEnabled}
                          aria-label={`Toggle ${svc.name} for ${selectedUser.firstName} ${selectedUser.lastName}`}
                          disabled={isBusy}
                          onClick={() =>
                            handleToggleService(svc.id, !isEnabled)
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
                            isEnabled
                              ? "bg-emerald-600"
                              : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              isEnabled ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function CnicImagePreview({ label, userId, side, storageKey }: { label: string; userId: string; side: "front" | "back"; storageKey: string | null }) {
  const [loaded, setLoaded] = useState<{ key: string; imageUrl: string | null; error: string | null } | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    const controller = new AbortController();
    let objectUrl: string | null = null;
    fetch(`/api/admin/users/cnic-image?userId=${encodeURIComponent(userId)}&side=${side}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error || "Unable to load this CNIC image.");
        }
        return response.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ key: storageKey, imageUrl: objectUrl, error: null });
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setLoaded({
            key: storageKey,
            imageUrl: null,
            error: cause instanceof Error ? cause.message : "Unable to load this CNIC image.",
          });
        }
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [side, storageKey, userId]);

  const imageUrl = loaded?.key === storageKey ? loaded.imageUrl : null;
  const error = loaded?.key === storageKey ? loaded.error : null;

  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <div className="flex min-h-44 items-center justify-center p-2">
        {imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={imageUrl} alt={`CNIC ${label.toLowerCase()} image`} className="max-h-80 w-full object-contain" />
        ) : error ? (
          <p role="alert" className="px-4 text-center text-xs text-red-600">{error}</p>
        ) : (
          <p className="text-xs text-slate-500">{storageKey ? "Loading image…" : `No ${label.toLowerCase()} image uploaded.`}</p>
        )}
      </div>
      <figcaption className="border-t border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">{label} side</figcaption>
    </figure>
  );
}
