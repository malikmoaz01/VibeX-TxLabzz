import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | VibeX",
  description: "Sign in to manage your VibeX membership and workspace services.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
