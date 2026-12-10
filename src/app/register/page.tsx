"use client";

import { AuthShell } from "@/components/auth/AuthShell";
import { RegistrationWizard } from "@/components/auth/RegistrationWizard";

export default function RegisterPage() {
  return (
    <AuthShell wide>
      <RegistrationWizard />
    </AuthShell>
  );
}
