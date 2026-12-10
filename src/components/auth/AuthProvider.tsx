"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string | null;
}

interface AuthContextValue {
  user: AuthUserSummary | null;
  ready: boolean;
  refreshUser: () => Promise<AuthUserSummary | null>;
  logout: () => Promise<void>;
}

const STORAGE_KEY = "veni_auth_user_v1";

const AuthContext = createContext<AuthContextValue | null>(null);

function readCachedUser(): AuthUserSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUserSummary | null;
    return parsed && typeof parsed.email === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedUser(user: AuthUserSummary | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore storage quota/privacy errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [ready, setReady] = useState(false);

  const refreshUser = useCallback(async (): Promise<AuthUserSummary | null> => {
    try {
      const res = await fetch("/api/account/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        writeCachedUser(null);
        return null;
      }
      const data = (await res.json()) as { user?: AuthUserSummary | null };
      const next = data.user
        ? { id: data.user.id, email: data.user.email, name: data.user.name }
        : null;
      setUser(next);
      writeCachedUser(next);
      return next;
    } catch {
      return null;
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const cached = readCachedUser();
    if (cached) {
      setUser(cached);
      setReady(true);
    }
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    writeCachedUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
