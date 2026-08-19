import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Operator sign in",
  robots: { index: false, follow: false },
};

/**
 * Admin login. Deliberately spartan and free of marketing/customer chrome. The
 * form validates client-side and checks the seeded operator credentials.
 */
export default function AdminLoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-5 py-10">
      <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
