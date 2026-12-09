"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import type { PortalUser, ServiceSummary } from "@/types/portal";

type PortalTab = "services" | "profile";

function formatDate(iso: string | null): string {
  if (!iso) return "Not set";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not set";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UserPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<PortalUser | null>(null);
  const [services, setServices] = useState<ServiceSummary[]>([]);
  const [activeTab, setActiveTab] = useState<PortalTab>("services");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPortal() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.status === 401) {
          router.replace("/login");
          return;
        }
        if (!meRes.ok) {
          throw new Error("Failed to load user profile.");
        }
        const meData = (await meRes.json()) as { user: PortalUser };
        if (!active) return;
        setUser(meData.user);

        const svcRes = await fetch("/api/user/services");
        if (!svcRes.ok) {
          throw new Error("Failed to load your assigned services.");
        }
        const svcData = (await svcRes.json()) as {
          services: ServiceSummary[];
        };
        if (!active) return;
        setServices(svcData.services);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load portal.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPortal();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center rounded-md border border-indigo-200/80 bg-indigo-50/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-indigo-700 uppercase">
              Member Workspace
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              User Portal
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View the services enabled for your account and your membership
              details.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="User portal sections"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "services"}
              onClick={() => setActiveTab("services")}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === "services"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Services
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "profile"}
              onClick={() => setActiveTab("profile")}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === "profile"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Profile & Membership
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : activeTab === "services" ? (
          services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                No services assigned
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                You do not have any enabled services yet. Contact an
                administrator to enable services for your account.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article
                  key={service.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <h2 className="truncate text-base font-semibold text-slate-900">
                      {service.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                      Enabled
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          user && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Personal Information
                </h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      First Name
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.firstName}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Last Name
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.lastName}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Mobile Number
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.mobileNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Email Address
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.email}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      CNIC / NIC
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.cnic}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Membership & Schedule
                </h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Preferred Start Date
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {formatDate(user.preferredStartDate)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      End Date
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {formatDate(user.preferredEndDate)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Membership Term
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.membershipTerm || "Not set"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Access Requested
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.accessRequested || "Not set"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Standard Hours
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.standardHours || "Not set"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      Start Time
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.startTime || "Not set"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500">
                      End Time
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {user.endTime || "Not set"}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          )
        )}
      </main>
    </div>
  );
}
