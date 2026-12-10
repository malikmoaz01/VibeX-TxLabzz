import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthSecurityNote, AuthShell, LoginAside } from "@/components/auth/AuthShell";
import { LoginForm } from "./LoginForm";

async function AuthRedirect() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/portal");
  return null;
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={null}>
        <AuthRedirect />
      </Suspense>
      <LoginAside />
      <section className="flex flex-col justify-center px-5 py-10 sm:px-12 sm:py-16 lg:px-20 lg:py-20 xl:px-28">
        <div className="mx-auto w-full max-w-[422px]">
          <span className="inline-flex items-center gap-2 font-mono text-[9px] font-semibold tracking-[0.17em] text-blue-600 uppercase"><span className="h-1.5 w-1.5 rounded-full bg-lime-400" />Member workspace</span>
          <h1 className="mt-3 text-[clamp(1.9rem,3vw,2.55rem)] leading-[1.14] font-semibold tracking-[-0.045em] text-slate-950">
            Your VibeX Workspace,<br className="hidden sm:block" /> All in One Place.
          </h1>
          <p className="mt-4 text-[14px] leading-6 text-slate-600">
            Sign in to access your membership, track your services, and manage your workspace experience.
          </p>
          <div className="mt-9">
            <LoginForm />
          </div>
          <div className="my-9 h-px bg-slate-200" />
          <AuthSecurityNote />
        </div>
      </section>
    </AuthShell>
  );
}
