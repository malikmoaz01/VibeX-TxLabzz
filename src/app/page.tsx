"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import type { PortalUser } from "@/types/portal";

export default function Home() {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: PortalUser | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar user={user} />

      <main className="flex flex-1 flex-col">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50/70 via-white to-white pt-14 pb-0 sm:pt-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center rounded-md border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] text-indigo-700 uppercase">
              Tech + Entrepreneurship Hub · Lahore
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl sm:leading-[1.08]">
              Build Your Vibe.{" "}
              <span className="bg-gradient-to-r from-blue-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Own Your Future.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              VibeX is a tech garden powered by TxLabz. Register your member
              profile, access services enabled for your account, or sign in as
              an administrator to manage members and permissions.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {loading ? (
                <div className="h-11 w-48 animate-pulse rounded-xl bg-slate-200" />
              ) : user ? (
                user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                  >
                    Open Admin Panel <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <Link
                    href="/portal"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                  >
                    Open User Portal <span aria-hidden="true">→</span>
                  </Link>
                )
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                  >
                    Register as Member <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-900 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            {/* Playful VibeX Tag Pills */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex -rotate-2 items-center rounded-full bg-lime-400 px-4 py-1.5 text-xs font-bold text-slate-900 shadow-xs">
                Good energy only
              </span>
              <span className="inline-flex items-center rounded-full border-2 border-slate-900 bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow-xs">
                Idea in. Product out.
              </span>
              <span className="inline-flex rotate-2 items-center rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs">
                Built with AI
              </span>
              <span className="inline-flex -rotate-1 items-center rounded-full bg-amber-500 px-4 py-1.5 text-xs font-bold text-slate-900 shadow-xs">
                No job title required
              </span>
            </div>
          </div>

          {/* Tech Garden Circuit Motif */}
          <div className="mt-10 w-full border-b border-slate-200">
            <svg
              viewBox="0 0 1200 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto h-20 w-full max-w-6xl"
              preserveAspectRatio="xMidYMax meet"
              aria-hidden="true"
            >
              {/* Repeating circuit stems */}
              {[0, 300, 600, 900].map((offset) => (
                <g key={offset} transform={`translate(${offset}, 0)`}>
                  {/* Stem 1: Emerald chip */}
                  <path
                    d="M65 100 V58 L78 46"
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                  <rect
                    x="57"
                    y="40"
                    width="16"
                    height="16"
                    rx="4"
                    fill="#10b981"
                  />
                  {/* Stem 2: Amber ring */}
                  <path d="M105 100 V32" stroke="#94a3b8" strokeWidth="2" />
                  <circle
                    cx="105"
                    cy="24"
                    r="7"
                    stroke="#f59e0b"
                    strokeWidth="3.5"
                    fill="#ffffff"
                  />
                  {/* Stem 3: Blue microchip */}
                  <path
                    d="M175 100 V46 M160 100 V72 L175 58"
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                  <rect
                    x="162"
                    y="24"
                    width="26"
                    height="18"
                    rx="4"
                    fill="#2563eb"
                  />
                  {/* Stem 4: Tall blue node */}
                  <path
                    d="M235 100 V22 L248 12"
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                  <circle cx="248" cy="12" r="7" fill="#2563eb" />
                </g>
              ))}
            </svg>
          </div>
        </section>

        {/* Bottom Highlights Strip */}
        <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:text-left">
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                PKR 20,000
              </p>
              <p className="mt-1 text-sm text-slate-500">flat rate per seat</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                24/7
              </p>
              <p className="mt-1 text-sm text-slate-500">access and support</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                Powered by TxLabz
              </p>
              <p className="mt-1 text-sm text-slate-500">
                a working software agency
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
