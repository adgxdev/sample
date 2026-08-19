import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Meridian account to manage your portfolio, investments, and transactions.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
      <LoginForm />
    </Suspense>
  );
}
