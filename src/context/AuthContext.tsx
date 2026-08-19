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
import { DEMO_USER } from "@/data/demo";
import { isEmail } from "@/lib/validate";

/**
 * Demo authentication context.
 *
 * This is a client-side stand-in for a secure auth service (PRD §40, §72). It
 * persists a lightweight "session" flag in localStorage (or sessionStorage when
 * the visitor opts out of "remember this device") so protected routes can gate
 * access. It is NOT real authentication — production must use a secure
 * server-side auth architecture with hashed credentials and proper sessions.
 */

interface SessionUser {
  id: string;
  firstName: string;
  email: string;
  username: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  isAuthenticated: boolean;
  ready: boolean;
  login: (identifier: string, password: string, remember?: boolean) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  logout: () => void;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  password: string;
}

/**
 * Seeded demo credentials. Surfaced in the UI (and README) so anyone can sign
 * in to explore the authenticated experience. Any well-formed input also works
 * in this demo — these just give a known-good starting point.
 */
export const DEMO_CREDENTIALS = {
  email: DEMO_USER.email,
  password: "Meridian!2026",
} as const;

const STORAGE_KEY = "meridian.session";
const AuthContext = createContext<AuthContextValue | null>(null);

function sessionFromUser(): SessionUser {
  return {
    id: DEMO_USER.id,
    firstName: DEMO_USER.firstName,
    email: DEMO_USER.email,
    username: DEMO_USER.username,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: SessionUser | null, remember = true) => {
    setUser(next);
    try {
      // Clear both stores first so the session lives in exactly one place.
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

  const login = useCallback<AuthContextValue["login"]>(
    async (identifier, password, remember = true) => {
      await new Promise((r) => setTimeout(r, 550)); // simulate network
      if (!identifier.trim() || !password) {
        return { ok: false, error: "Enter your email and password." };
      }
      if (password.length < 8) {
        return { ok: false, error: "That password doesn't look right. Passwords are at least 8 characters." };
      }
      // Demo: accept the seeded credentials, or any well-formed input.
      persist(sessionFromUser(), remember);
      return { ok: true };
    },
    [persist],
  );

  const register = useCallback<AuthContextValue["register"]>(
    async (input) => {
      await new Promise((r) => setTimeout(r, 700));
      if (!input.email || !input.password) {
        return { ok: false, error: "Please complete all required fields." };
      }
      persist(
        {
          id: DEMO_USER.id,
          firstName: input.firstName || DEMO_USER.firstName,
          email: input.email,
          username: input.username || DEMO_USER.username,
        },
        true,
      );
      return { ok: true };
    },
    [persist],
  );

  const requestPasswordReset = useCallback<AuthContextValue["requestPasswordReset"]>(async (email) => {
    await new Promise((r) => setTimeout(r, 650));
    if (!isEmail(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    // Demo: we never actually send email. We always report success so we don't
    // reveal whether an address is registered (an account-enumeration safeguard).
    return { ok: true };
  }, []);

  const logout = useCallback(() => persist(null), [persist]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      ready,
      login,
      register,
      requestPasswordReset,
      logout,
    }),
    [user, ready, login, register, requestPasswordReset, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
