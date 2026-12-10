import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Help | VibeX",
  description: "Request administrator-assisted access to your VibeX account.",
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
