"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { AdminServicesSection } from "@/components/admin/AdminServicesSection";
import { AdminUsersSection } from "@/components/admin/AdminUsersSection";
import { AdminPasswordResetQueue } from "@/components/admin/AdminPasswordResetQueue";
import type { PortalUser, ServiceSummary } from "@/types/portal";

type AdminTab = "users" | "services";

function sortUsers(users: PortalUser[]) {
  return [...users].sort((a, b) => {
    if (a.role !== b.role) return a.role === "ADMIN" ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export default function AdminPage() {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [users, setUsers] = useState<PortalUser[]>([]);
  const [services, setServices] = useState<ServiceSummary[]>([]);
  const [adminTab, setAdminTab] = useState<AdminTab>("users");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadIndex, setReloadIndex] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadAdmin() {
      try {
        const meResponse = await fetch("/api/auth/me");
        if (meResponse.status === 401) {
          window.location.replace("/login");
          return;
        }
        const meData = (await meResponse.json()) as { user?: PortalUser; error?: string };
        if (!meResponse.ok || !meData.user) {
          throw new Error(meData.error || "Unable to load your account.");
        }
        if (meData.user.role !== "ADMIN") {
          window.location.replace("/portal");
          return;
        }

        const [usersResponse, servicesResponse] = await Promise.all([
          fetch("/api/admin/users"),
          fetch("/api/admin/services"),
        ]);
        const usersData = (await usersResponse.json()) as { users?: PortalUser[]; error?: string };
        const servicesData = (await servicesResponse.json()) as { services?: ServiceSummary[]; error?: string };
        if (!usersResponse.ok || !usersData.users) {
          throw new Error(usersData.error || "Unable to load members.");
        }
        if (!servicesResponse.ok || !servicesData.services) {
          throw new Error(servicesData.error || "Unable to load services.");
        }
        if (!active) return;
        setUser(meData.user);
        setUsers(sortUsers(usersData.users));
        setServices(servicesData.services);
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Unable to load the admin panel.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAdmin();
    return () => {
      active = false;
    };
  }, [reloadIndex]);

  function updateUser(updated: PortalUser) {
    setUsers((current) =>
      sortUsers(
        current.map((entry) =>
          entry.id === updated.id ? { ...entry, ...updated } : entry,
        ),
      ),
    );
  }

  function retryLoading() {
    setLoadError(null);
    setLoading(true);
    setReloadIndex((current) => current + 1);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-md border border-indigo-200/80 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-indigo-700 uppercase">
              Administration
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Admin Panel</h1>
            <p className="mt-1 text-sm text-slate-500">Manage member details, service access, and the service catalog.</p>
          </div>
          <div role="tablist" aria-label="Admin sections" className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button type="button" role="tab" aria-selected={adminTab === "users"} onClick={() => setAdminTab("users")} className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${adminTab === "users" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"}`}>Users</button>
            <button type="button" role="tab" aria-selected={adminTab === "services"} onClick={() => setAdminTab("services")} className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${adminTab === "services" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"}`}>Services</button>
          </div>
        </div>
        {loadError && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{loadError}</p>
            <button type="button" onClick={retryLoading} className="mt-2 font-semibold underline underline-offset-2">Try again</button>
          </div>
        )}
        {!loading && adminTab === "users" && <div className="mb-6"><AdminPasswordResetQueue /></div>}
        <p className="mb-5 text-xs text-slate-500 lg:hidden">Choose a member from the list below to view their details.</p>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5" />
            <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-7" />
          </div>
        ) : adminTab === "services" ? (
          <AdminServicesSection services={services} onServicesChanged={setServices} />
        ) : (
          <AdminUsersSection users={users} services={services} onUserUpdated={updateUser} />
        )}
      </main>
    </div>
  );
}
