"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ADMIN_CREDENTIALS, ADMIN_IDENTITY } from "@/config/admin";
import { isEmail } from "@/lib/validate";

/**
 * Demo admin authentication (PRD §40, §86).
 *
 * A separate, gated session from the customer app — it uses its OWN storage key
 * so signing into the dashboard never grants admin access and vice versa. This
 * is a client-side stand-in only; production MUST enforce admin authorization on
 * the server with real roles, MFA, and audit logging. Unlike the customer demo
 * login, this one requires the exact seeded operator credentials.
 */

interface AdminSession {
  id: string;
  name: string;
  role: string;
  email: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AdminAuthContextValue {
  admin: AdminSession | null;
  isAuthenticated: boolean;
  ready: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<AuthResult>;
  logout: () => void;
}

const STORAGE_KEY = "meridian.admin.session";
const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
      if (raw) setAdmin(JSON.parse(raw) as AdminSession);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: AdminSession | null, remember = true) => {
    setAdmin(next);
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      if (next) {
        const store = remember ? localStorage : sessionStorage;
        store.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      /* ignore */
    }
  }, []);

  const login = useCallback<AdminAuthContextValue["login"]>(
    async (email, password, remember = true) => {
      await new Promise((r) => setTimeout(r, 550)); // simulate network
      if (!email.trim() || !password) {
        return { ok: false, error: "Enter your operator email and password." };
      }
      if (!isEmail(email)) {
        return { ok: false, error: "Enter a valid email address." };
      }
      // Operator access requires the exact seeded credentials (unlike the
      // customer demo, which accepts any well-formed input).
      const matches =
        email.trim().toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() &&
        password === ADMIN_CREDENTIALS.password;
      if (!matches) {
        return { ok: false, error: "Those operator credentials weren't recognized." };
      }
      persist(
        {
          id: ADMIN_IDENTITY.id,
          name: ADMIN_IDENTITY.name,
          role: ADMIN_IDENTITY.role,
          email: ADMIN_IDENTITY.email,
        },
        remember,
      );
      return { ok: true };
    },
    [persist],
  );

  const logout = useCallback(() => persist(null), [persist]);

  const value = useMemo<AdminAuthContextValue>(
    () => ({ admin, isAuthenticated: !!admin, ready, login, logout }),
    [admin, ready, login, logout],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  return ctx;
}
