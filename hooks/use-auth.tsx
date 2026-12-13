"use client";

import type { Permission, UserDTO } from "@/types/api";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, api, apiPost } from "@/lib/api";

interface AuthContextValue {
  user: UserDTO | null;
  loading: boolean;
  login(email: string, password: string, opts?: { admin?: boolean }): Promise<UserDTO>;
  register(data: { name: string; email: string; password: string; phone?: string }): Promise<UserDTO>;
  logout(): Promise<void>;
  refresh(): Promise<void>;
  setUser(u: UserDTO | null): void;
  can(...perms: Permission[]): boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user } = await api<{ user: UserDTO }>("/auth/me");
      setUser(user);
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 401) console.warn(e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<{ user: UserDTO }>("/auth/me")
      .then(({ user }) => !cancelled && setUser(user))
      .catch((e) => {
        if (!(e instanceof ApiError) || e.status !== 401) console.warn(e);
        if (!cancelled) setUser(null);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string, opts?: { admin?: boolean }) => {
    const { user } = await apiPost<{ user: UserDTO }>(opts?.admin ? "/auth/admin/login" : "/auth/login", { email, password });
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string; phone?: string }) => {
    const { user } = await apiPost<{ user: UserDTO }>("/auth/register", data);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await apiPost("/auth/logout").catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refresh,
      setUser,
      can: (...perms) => !!user && perms.some((p) => user.permissions.includes(p)),
      isStaff: !!user && user.role !== "customer",
    }),
    [user, loading, login, register, logout, refresh],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
