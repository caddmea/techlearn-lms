import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { User, UserRole, mockUsers } from "../data/mock-data";
import { authApi, userApi, pendingUserApi } from "../services/api";

interface AuthContextType {
  user: User | null;
  isPending: boolean;
  checkingAccess: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; reason?: string }>;
  loginAsDemo: (email: string) => boolean;
  loginWithGoogle: (googleUser: any) => Promise<{ success: boolean; isPending?: boolean }>;
  loginAsSystemAdmin: () => void;
  logout: () => void;
  isAuthenticated: boolean;
  isRestoring: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isPending: false,
  checkingAccess: false,
  login: async () => ({ success: false }),
  loginAsDemo: () => false,
  loginWithGoogle: async () => ({ success: false }),
  loginAsSystemAdmin: () => {},
  logout: () => {},
  isAuthenticated: false,
  isRestoring: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);

  // ── Restore session from stored JWT on mount ────────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("techlearn_token");
      if (!token) {
        setIsRestoring(false);
        return;
      }

      try {
        const response = await authApi.me();
        if (response.data?.user) {
          const u = response.data.user;
          setUser({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role as UserRole,
            avatar: u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.name)}`,
          });
        } else {
          // Token invalid or expired — clean up
          localStorage.removeItem("techlearn_token");
        }
      } catch {
        localStorage.removeItem("techlearn_token");
      } finally {
        setIsRestoring(false);
      }
    };

    restoreSession();
  }, []);

  // ── System Administrator Login (hardcoded: admin / uitgrp00) ────────────
  const loginAsSystemAdmin = useCallback(() => {
    console.log("🔐 System Administrator login");
    const adminUser: User = {
      id: "admin",
      name: "System Administrator",
      email: "admin@system.local",
      role: "admin",
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=admin`,
    };
    setUser(adminUser);
    setIsPending(false);
  }, []);

  // ── Google OAuth Login with Approval Check ──────────────────────────────
  const loginWithGoogle = useCallback(async (googleUser: any): Promise<{ success: boolean; isPending?: boolean }> => {
    setCheckingAccess(true);

    try {
      // 1. Check if user exists in approved users list
      const usersResponse = await userApi.list();
      
      if (usersResponse.status === 0) {
        // Backend unreachable — use demo mode with mock data
        console.log("⚠️ Backend unreachable. Checking mock users...");
        const mockUser = mockUsers.find((u) => u.email === googleUser.email);
        
        if (mockUser) {
          console.log("✅ Found in mock users:", mockUser.email);
          setUser(mockUser);
          setIsPending(false);
          setCheckingAccess(false);
          return { success: true, isPending: false };
        } else {
          console.log("⏳ New user — creating pending request (offline mode)");
          setUser({
            id: googleUser.id,
            name: googleUser.name,
            email: googleUser.email,
            role: "student", // Temporary role
            avatar: googleUser.avatar,
          });
          setIsPending(true);
          setCheckingAccess(false);
          return { success: true, isPending: true };
        }
      }

      // 2. Backend is reachable — check approved users
      const approvedUser = usersResponse.data?.find((u: any) => u.email === googleUser.email);

      if (approvedUser) {
        // User is approved — grant access
        console.log("✅ User approved:", approvedUser.email, approvedUser.role);
        setUser({
          id: approvedUser.id,
          name: approvedUser.name,
          email: approvedUser.email,
          role: approvedUser.role as UserRole,
          avatar: approvedUser.avatar_url || googleUser.avatar,
        });
        setIsPending(false);
        setCheckingAccess(false);
        return { success: true, isPending: false };
      }

      // 3. User not approved — create pending request
      console.log("⏳ New user — creating pending approval request");
      
      const pendingData = {
        id: googleUser.id,
        name: googleUser.name,
        email: googleUser.email,
        avatar: googleUser.avatar,
        role: "pending",
        status: "pending",
        timestamp: new Date().toISOString(),
      };

      await pendingUserApi.create(pendingData);
      
      setUser({
        id: googleUser.id,
        name: googleUser.name,
        email: googleUser.email,
        role: "student", // Temporary role
        avatar: googleUser.avatar,
      });
      setIsPending(true);
      setCheckingAccess(false);
      return { success: true, isPending: true };

    } catch (err) {
      console.error("Login with Google error:", err);
      setCheckingAccess(false);
      return { success: false };
    }
  }, []);

  // ── Direct demo login (skips backend entirely) ──────────────────────────
  const loginAsDemo = useCallback((email: string): boolean => {
    const found = mockUsers.find((u) => u.email === email) || null;
    if (found) {
      console.log(`🎭 Demo login: ${found.email} (${found.role})`);
      setUser(found);
      setIsPending(false);
      return true;
    }
    return false;
  }, []);

  // ── Login via Express backend, fallback to mock ─────────────────────────
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; reason?: string }> => {
    // Helper: find a matching mock/demo user by email (password not checked in demo mode)
    const findMockUser = (e: string) => mockUsers.find((u) => u.email === e) || null;

    try {
      // 1. Try Express backend (JWT auth)
      const response = await authApi.login(email, password);

      if (response.data?.token && response.data?.user) {
        const { token, user: u } = response.data;

        // Store JWT for subsequent API calls
        localStorage.setItem("techlearn_token", token);

        setUser({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role as UserRole,
          avatar: u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.name)}`,
        });
        setIsPending(false);

        console.log(`✅ Authenticated via Express backend: ${u.email} (${u.role})`);
        return { success: true };
      }

      // 2. Backend returned an error OR was unreachable — fall back to mock users
      const backendDown = response.status === 0;
      const statusLabel = backendDown
        ? "unreachable (network error)"
        : `HTTP ${response.status}`;
      console.log(`⚠️ Express backend ${statusLabel}. Trying demo accounts…`);

      const found = findMockUser(email);
      if (found) {
        console.log(`🎭 Logged in via demo account: ${found.email} (${found.role})`);
        setUser(found);
        setIsPending(false);
        return { success: true };
      }

      // Email didn't match any demo account either
      console.log("❌ No matching demo account for:", email);
      return {
        success: false,
        reason: backendDown
          ? "backend_unreachable"
          : "invalid_credentials",
      };
    } catch (err) {
      console.error("Login error:", err);

      // Last resort: mock fallback
      const found = findMockUser(email);
      if (found) {
        console.log(`🎭 Logged in via demo account (catch): ${found.email} (${found.role})`);
        setUser(found);
        setIsPending(false);
        return { success: true };
      }
      return { success: false, reason: "backend_unreachable" };
    }
  }, []);

  const logout = useCallback(() => {
    // Fire-and-forget backend logout
    authApi.logout().catch(() => {});
    localStorage.removeItem("techlearn_token");
    setUser(null);
    setIsPending(false);
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      isPending, 
      checkingAccess, 
      login, 
      loginAsDemo, 
      loginWithGoogle,
      loginAsSystemAdmin,
      logout, 
      isAuthenticated: !!user, 
      isRestoring 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}