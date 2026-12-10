import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

async function RootRedirect() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  redirect(user.role === "ADMIN" ? "/admin" : "/portal");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <RootRedirect />
    </Suspense>
  );
}
