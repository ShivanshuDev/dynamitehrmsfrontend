"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, UserRole } from "@/types/auth";
import { authService, LoginDTO } from "@/services/auth.service";
import { storageManager, StorageKeys } from "@/lib/storage/storageManager";
import { useAppDispatch } from "@/lib/store/rootStore";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (dto: LoginDTO) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = storageManager.getAuthToken();
        if (storedToken) {
          setToken(storedToken);
          const currentUser = await authService.getMe();
          if (currentUser) {
            setUser(currentUser);
            storageManager.saveAuthSession(storedToken, currentUser);
            dispatch({ type: "auth/setCredentials", payload: { user: currentUser, token: storedToken } });
          } else {
            // Token expired or invalid / non-active account
            setToken(null);
            setUser(null);
            storageManager.clearAuthSession();
            dispatch({ type: "auth/logout" });
          }
        } else {
          setToken(null);
          setUser(null);
          storageManager.clearAuthSession();
          dispatch({ type: "auth/logout" });
        }
      } catch (err) {
        console.error("Auth init error:", err);
        setToken(null);
        setUser(null);
        storageManager.clearAuthSession();
        dispatch({ type: "auth/logout" });
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [dispatch]);

  // Listen for real-time auth:logout events triggered by 401 deactivation responses
  useEffect(() => {
    const handleAuthLogout = (event: Event) => {
      const customEvent = event as CustomEvent<{ reason?: string }>;
      const reason =
        customEvent.detail?.reason ||
        "Your session has ended because your account is no longer active.";
      setToken(null);
      setUser(null);
      storageManager.clearAuthSession();
      dispatch({ type: "auth/logout" });
      toast.error(reason, { id: "auth-logout-toast", duration: 6000 });
      router.push(`/login?reason=account_inactive&msg=${encodeURIComponent(reason)}`);
    };

    window.addEventListener("auth:logout", handleAuthLogout);
    return () => {
      window.removeEventListener("auth:logout", handleAuthLogout);
    };
  }, [router, dispatch]);

  // Real-time heartbeat: Verifies account active status every 15s and on tab focus
  useEffect(() => {
    if (!token || !user) return;

    const verifySessionHealth = async () => {
      try {
        const profile = await authService.getMe();
        if (!profile) {
          setToken(null);
          setUser(null);
          storageManager.clearAuthSession();
          dispatch({ type: "auth/logout" });
          router.push(
            "/login?reason=account_inactive&msg=Your+account+status+is+no+longer+active."
          );
        }
      } catch {
        // Handled via apiClient interceptor dispatching auth:logout
      }
    };

    const intervalId = setInterval(verifySessionHealth, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        verifySessionHealth();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [token, user, router, dispatch]);

  const login = async (dto: LoginDTO) => {
    setIsLoading(true);
    try {
      const res = await authService.login(dto);
      setToken(res.token);
      setUser(res.user);
      storageManager.saveAuthSession(res.token, res.user);
      dispatch({ type: "auth/setCredentials", payload: { user: res.user, token: res.token } });
      toast.success(`Welcome back, ${res.user.name}!`);
      router.push("/dashboard");
    } catch (err) {
      toast.error((err as Error).message || "Login failed");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
    storageManager.clearAuthSession();
    dispatch({ type: "auth/logout" });
    toast.success("Successfully logged out");
    router.push("/login");
  };

  const switchRole = async (role: UserRole) => {
    // If the current user has this role assigned in their roles list, switch active role seamlessly
    const currentRoles = (user?.roles && user.roles.length > 0) ? user.roles : (user?.role ? [user.role] : []);
    if (user && currentRoles.includes(role)) {
      const updatedUser: User = {
        ...user,
        role: role,
      };
      setUser(updatedUser);
      storageManager.saveAuthSession(token || "dummy_jwt_token", updatedUser);
      storageManager.setLocal("currentUser", updatedUser);
      storageManager.setLocal(StorageKeys.LOCAL_USER, updatedUser);
      dispatch({ type: "auth/setCredentials", payload: { user: updatedUser, token: token || "dummy_jwt_token" } });
      toast.success(`Active Access Role switched to: ${role.replace("_", " ").toUpperCase()}`);
      return;
    }

    const emailMap: Record<UserRole, string> = {
      super_admin: "superadmin@weardynamite.com",
      admin: "admin@weardynamite.com",
      hr_manager: "hr@weardynamite.com",
      department_head: "depthead@weardynamite.com",
      manager: "manager@weardynamite.com",
      employee: "employee@weardynamite.com",
    };
    try {
      await login({
        email: emailMap[role] || "admin@weardynamite.com",
        password: "password123",
      });
      toast.success(`Switched role to ${role.replace("_", " ").toUpperCase()}`);
    } catch {
      toast.error(`Failed to switch role to ${role}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
