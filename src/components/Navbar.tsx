"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { PortalUser } from "@/types/portal";

interface NavbarProps {
  user: PortalUser | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700">Skip to content</a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3 sm:gap-6">
          <Link
            href={user ? (user.role === "ADMIN" ? "/admin" : "/portal") : "/"}
            className="group flex items-center gap-2.5"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25 transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                vibex
              </span>
              <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                BY TXLABZ
              </span>
            </div>
          </Link>

          {user && (
            <nav className="hidden items-center gap-1 sm:flex">
              {user.role !== "ADMIN" && (
                <Link
                  href="/portal"
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    pathname.startsWith("/portal")
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  User Portal
                </Link>
              )}
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    pathname.startsWith("/admin")
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  Admin Panel
                </Link>
              )}
            </nav>
          )}
        </div>

        {user && (
          <nav aria-label="Mobile navigation" className="mx-auto flex h-11 max-w-6xl items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 sm:hidden">
            {user.role !== "ADMIN" && <Link href="/portal" className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${pathname.startsWith("/portal") ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>User Portal</Link>}
            {user.role === "ADMIN" && <Link href="/admin" className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${pathname.startsWith("/admin") ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>Admin Panel</Link>}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {user.role === "ADMIN" ? "Administrator" : "Member"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
              >
                {signingOut ? "Signing out..." : "Sign Out"}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
              >
                Register <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
