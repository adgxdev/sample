"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { AccountProvider } from "@/context/AccountContext";
import { ToastProvider } from "@/context/ToastContext";

/** Composes all client providers so the root layout can stay a server component. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AccountProvider>{children}</AccountProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
