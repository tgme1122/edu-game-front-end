import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as api from "./authApi";
import { tokenStore } from "../../utils/http";

type AuthState = {
  user: api.UserOut | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;

  // ✅ qo‘shamiz
  signup: (name: string, email: string, password: string) => Promise<void>;

  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  setUser: (u: api.UserOut | null) => void;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<api.UserOut | null>(null);
  const [loading, setLoading] = useState(true);
  const setUserSafe = (u: api.UserOut | null) => setUser(u);

  const refreshMe = async () => {
    if (!tokenStore.getAccess()) {
      setUser(null);
      return;
    }
    try {
      const u = await api.me();
      setUser(u);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refreshMe();
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    await api.login({ email, password });
    await refreshMe();
  };

  // ✅ SIGNUP
  const signup = async (name: string, email: string, password: string) => {
    await api.signup({ name, email, password });

    // Agar backend registerdan keyin token qaytarsa -> me() ishlaydi va user set bo‘ladi
    // Agar token qaytarmasa -> user null qoladi, user login qilishga o'tadi
    await refreshMe();
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, refreshMe, setUser: setUserSafe }),
    [user, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}