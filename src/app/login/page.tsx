import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { LoginForm } from "./LoginForm";

async function AuthRedirect() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/portal");
  return null;
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Suspense fallback={null}>
        <AuthRedirect />
      </Suspense>
      <Navbar user={null} />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <LoginForm />
      </main>
    </div>
  );
}
