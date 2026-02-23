import { BrowserRouter, Routes, Route } from "react-router";
import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/auth-context";
import { DataProvider } from "./context/data-context";
import { LoginScreen } from "./components/login-screen";
import { PendingApprovalScreen } from "./components/pending-approval-screen";
import { DashboardRouter } from "./components/dashboard-router";
import { AdminSignup } from "./pages/admin-signup";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

function AppContent() {
  const { user, isPending, checkingAccess, loginWithGoogle, loginAsSystemAdmin, loginAsDemo, logout, isRestoring } = useAuth();

  // ── Handle Google OAuth Login ────────────────────────────────────────────
  const handleGoogleLogin = async (googleUser: any) => {
    const result = await loginWithGoogle(googleUser);
    
    if (result.success && result.isPending) {
      toast.info("Your access request has been submitted for approval");
    } else if (result.success && !result.isPending) {
      toast.success(`Welcome back, ${googleUser.name}!`);
    } else {
      toast.error("Login failed. Please try again.");
    }
  };

  // ── Handle System Admin Login ────────────────────────────────────────────
  const handleAdminLogin = () => {
    loginAsSystemAdmin();
    toast.success("Welcome, System Administrator!");
  };

  // ── Handle Demo Login ────────────────────────────────────────────────────
  const handleDemoLogin = (email: string) => {
    const success = loginAsDemo(email);
    if (success) {
      toast.success("Demo mode activated");
    }
  };

  // ── Handle Back to Login (from pending screen) ───────────────────────────
  const handleBackToLogin = () => {
    logout();
  };

  // ── Show loading spinner while restoring session ─────────────────────────
  if (isRestoring) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-muted-foreground text-[13px]">Restoring session...</p>
        </div>
      </div>
    );
  }

  // ── Show checking access screen ──────────────────────────────────────────
  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-foreground text-[14px] mb-1" style={{ fontWeight: 500 }}>
            Verifying your access permissions...
          </p>
          <p className="text-muted-foreground text-[12px]">Connecting to secure database</p>
        </div>
      </div>
    );
  }

  // ── Show pending approval screen ─────────────────────────────────────────
  if (user && isPending) {
    return (
      <PendingApprovalScreen
        userEmail={user.email}
        userName={user.name}
        onBackToLogin={handleBackToLogin}
      />
    );
  }

  // ── Show login screen if not authenticated ───────────────────────────────
  if (!user) {
    return (
      <LoginScreen
        onGoogleLogin={handleGoogleLogin}
        onAdminLogin={handleAdminLogin}
        onDemoLogin={handleDemoLogin}
      />
    );
  }

  // ── Show main dashboard ──────────────────────────────────────────────────
  return (
    <Routes>
      <Route path="*" element={<DashboardRouter />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <AppContent />
          <Toaster position="top-right" richColors />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}