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
            className="group flex items-center"
          >
            <img
              src="/vibex-logo.png"
              alt="VibeX by TxLabz"
              className="h-9 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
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
              <Link
                href="/my-place"
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  pathname.startsWith("/my-place")
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                My Place
              </Link>
            </nav>
          )}
        </div>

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
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
              >
                {signingOut ? "Signing out..." : "Sign Out"}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              {!pathname.startsWith("/my-place") && (
                <Link
                  href="/my-place"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-150 hover:bg-slate-100/80 hover:text-slate-900 active:scale-[0.98]"
                >
                  My Place
                </Link>
              )}
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-150 hover:bg-slate-100/80 hover:text-slate-900 active:scale-[0.98]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-150 hover:bg-blue-700 active:scale-[0.98]"
              >
                Register <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {user && (
        <nav aria-label="Mobile navigation" className="mx-auto flex h-11 max-w-6xl items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 sm:hidden">
          {user.role !== "ADMIN" && <Link href="/portal" className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${pathname.startsWith("/portal") ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>User Portal</Link>}
          {user.role === "ADMIN" && <Link href="/admin" className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${pathname.startsWith("/admin") ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>Admin Panel</Link>}
          <Link href="/my-place" className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${pathname.startsWith("/my-place") ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>My Place</Link>
        </nav>
      )}
    </header>
  );
}
