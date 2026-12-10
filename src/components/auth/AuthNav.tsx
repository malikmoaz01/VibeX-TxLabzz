"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AuthNav() {
  const pathname = usePathname();
  const isLogin = pathname.startsWith("/login");
  const isRegister = pathname.startsWith("/register");

  return (
    <nav aria-label="Auth navigation" className="flex items-center gap-2 sm:gap-3">
      <Link
        href="/my-place"
        className="inline-flex h-10 items-center rounded-xl px-3 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 active:scale-[0.98]"
      >
        My Place
      </Link>
      {!isLogin && (
        <Link
          href="/login"
          className={
            isRegister
              ? "inline-flex h-10 items-center rounded-xl bg-blue-600 px-3.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_-12px_rgba(37,99,235,.8)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98]"
              : "inline-flex h-10 items-center rounded-xl px-3 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 active:scale-[0.98]"
          }
        >
          Sign In
        </Link>
      )}
      {!isRegister && (
        <Link
          href="/register"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_-12px_rgba(37,99,235,.8)] transition-all duration-150 hover:bg-blue-700 active:scale-[0.98]"
        >
          Register
        </Link>
      )}
    </nav>
  );
}
