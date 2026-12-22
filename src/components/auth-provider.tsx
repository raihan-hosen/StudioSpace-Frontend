"use client";

import type { LoginInput, RegisterInput, User } from "@studiospace/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { ApiRequestError } from "@/lib/api";
import { fetchMe, loginRequest, logoutRequest, registerRequest } from "@/lib/auth-api";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  /** Non-auth failure while checking the session (e.g. API offline). */
  error: string | null;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Single client-side auth source. On every full page load it asks the server
 * (`GET /api/auth/me`) who is signed in before exposing a settled status, so
 * private routes can wait instead of redirecting a logged-in user to /login.
 * The session cookie is HTTPOnly and invisible to JS — nothing is persisted in
 * localStorage/sessionStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    // Wait for the server's answer before settling the auth state.
    fetchMe(controller.signal)
      .then((current) => {
        if (controller.signal.aborted) return;
        setUser(current);
        setStatus(current ? "authenticated" : "unauthenticated");
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setUser(null);
        setStatus("unauthenticated");
        setError(
          caught instanceof ApiRequestError
            ? caught.message
            : "Could not reach the authentication service.",
        );
      });
    return () => controller.abort();
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<User> => {
    const nextUser = await loginRequest(input);
    setUser(nextUser);
    setStatus("authenticated");
    setError(null);
    return nextUser;
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<User> => {
    const nextUser = await registerRequest(input);
    setUser(nextUser);
    setStatus("authenticated");
    setError(null);
    return nextUser;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await logoutRequest();
    setUser(null);
    setStatus("unauthenticated");
    setError(null);
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    setStatus("loading");
    try {
      const current = await fetchMe();
      setUser(current);
      setStatus(current ? "authenticated" : "unauthenticated");
      setError(null);
    } catch (caught: unknown) {
      setUser(null);
      setStatus("unauthenticated");
      setError(
        caught instanceof ApiRequestError
          ? caught.message
          : "Could not reach the authentication service.",
      );
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, error, login, register, logout, refresh }),
    [user, status, error, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
