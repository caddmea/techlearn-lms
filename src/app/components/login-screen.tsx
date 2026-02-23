import { useState } from "react";
import { GraduationCap, ArrowRight, Shield } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { supabase, isSupabaseConfigured } from "../config/supabase";
import { toast } from "sonner";

interface LoginScreenProps {
  onGoogleLogin: (user: any) => void;
  onAdminLogin: (credentials: { username: string; password: string }) => void;
  onDemoLogin?: (email: string) => void;
}

export function LoginScreen({ onGoogleLogin, onAdminLogin, onDemoLogin }: LoginScreenProps) {
  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // ── Google OAuth Sign-In (opens in new tab to bypass iframe restrictions) ──
  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured()) {
      toast.error("Supabase OAuth is not configured. Please set up your Supabase credentials.");
      return;
    }

    setIsLoggingIn(true);
    try {
      // Get the OAuth URL from Supabase
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          skipBrowserRedirect: true, // Get URL instead of auto-redirecting
          redirectTo: window.location.origin, // Redirect back to our app
        },
      });

      if (error) {
        console.error("OAuth error:", error);
        toast.error("Failed to initiate Google login. Please check your Supabase configuration.");
        setIsLoggingIn(false);
        return;
      }

      if (data?.url) {
        // Open OAuth in a new browser tab (Figma iframes block popups)
        const authWindow = window.open(data.url, "_blank");
        
        if (!authWindow) {
          toast.error("Please allow popups for this site to use Google login.");
          setIsLoggingIn(false);
          return;
        }

        // Listen for OAuth completion
        const checkAuth = setInterval(async () => {
          const { data: session } = await supabase.auth.getSession();
          if (session?.session?.user) {
            clearInterval(checkAuth);
            setIsLoggingIn(false);
            
            // Pass user data to parent
            onGoogleLogin({
              id: session.session.user.id,
              email: session.session.user.email,
              name: session.session.user.user_metadata?.full_name || session.session.user.email?.split("@")[0] || "User",
              avatar: session.session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.session.user.email}`,
            });
          }
        }, 1000);

        // Stop checking after 2 minutes
        setTimeout(() => {
          clearInterval(checkAuth);
          setIsLoggingIn(false);
        }, 120000);
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error("An error occurred during login");
      setIsLoggingIn(false);
    }
  };

  // ── System Administrator Login (hardcoded credentials) ──
  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Hardcoded credentials: admin / uitgrp00
    if (adminUsername === "admin" && adminPassword === "uitgrp00") {
      onAdminLogin({ username: adminUsername, password: adminPassword });
      setShowAdminDialog(false);
      setAdminUsername("");
      setAdminPassword("");
    } else {
      toast.error("Invalid administrator credentials");
    }
  };

  // ── Demo Accounts (fallback for testing) ──
  const demoAccounts = [
    { role: "Admin", email: "admin@techlearn.edu", color: "bg-primary" },
    { role: "Moderator", email: "neha@techlearn.edu", color: "bg-amber-500" },
    { role: "Trainer", email: "rajesh@techlearn.edu", color: "bg-indigo-500" },
    { role: "Student", email: "amit@techlearn.edu", color: "bg-emerald-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="w-full max-w-[460px]">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-[28px] text-foreground tracking-tight mb-2" style={{ fontWeight: 700 }}>
            TechLearn LMS
          </h1>
          <p className="text-muted-foreground text-[15px]">Engineering Training Institute</p>
        </div>

        {/* Main Login Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-black/5 border border-border p-8">
          <h2 className="text-foreground text-[20px] mb-2" style={{ fontWeight: 600 }}>
            Sign in to continue
          </h2>
          <p className="text-muted-foreground text-[14px] mb-6">
            Choose your preferred sign-in method
          </p>

          {/* Google Sign-In Button */}
          <Button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn || !isSupabaseConfigured()}
            className="w-full h-12 rounded-xl bg-white hover:bg-gray-50 text-foreground border-2 border-border shadow-sm hover:shadow transition-all group"
          >
            <div className="flex items-center justify-center gap-3 w-full">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span style={{ fontWeight: 500 }}>Sign in with Google</span>
              <ArrowRight className="w-4 h-4 ml-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </div>
          </Button>

          {!isSupabaseConfigured() && (
            <p className="text-amber-600 text-[12px] mt-2 bg-amber-50 rounded-lg px-3 py-2">
              ⚠️ Google OAuth requires Supabase configuration
            </p>
          )}

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-[12px]">
              <span className="px-3 bg-white text-muted-foreground" style={{ fontWeight: 500 }}>
                OR
              </span>
            </div>
          </div>

          {/* System Administrator Login */}
          <button
            onClick={() => setShowAdminDialog(true)}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border border-border hover:bg-secondary/80 transition-colors text-[14px] text-foreground"
            style={{ fontWeight: 500 }}
          >
            <Shield className="w-4 h-4 text-primary" />
            System Administrator Login
          </button>
        </div>

        {/* Demo Accounts Section */}
        {onDemoLogin && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-border p-5">
            <p className="text-[11px] text-muted-foreground mb-3 tracking-wider" style={{ fontWeight: 600 }}>
              DEMO ACCOUNTS (OFFLINE MODE)
            </p>
            <div className="space-y-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  onClick={() => onDemoLogin(account.email)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-secondary/60 hover:bg-secondary transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] text-white ${account.color}`} style={{ fontWeight: 600 }}>
                      {account.role[0]}
                    </span>
                    <div className="text-left">
                      <span className="text-foreground text-[13px] block" style={{ fontWeight: 500 }}>
                        {account.role}
                      </span>
                      <span className="text-muted-foreground text-[11px]">{account.email}</span>
                    </div>
                  </div>
                  <span className="text-primary text-[12px]" style={{ fontWeight: 500 }}>
                    Sign in
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-muted-foreground text-[12px] mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>

      {/* System Admin Login Dialog */}
      <Dialog open={showAdminDialog} onOpenChange={setShowAdminDialog}>
        <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              System Administrator
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdminSubmit} className="space-y-4 mt-4">
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>
                Username
              </label>
              <Input
                type="text"
                placeholder="admin"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="h-10 rounded-lg"
                autoFocus
              />
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>
                Password
              </label>
              <Input
                type="password"
                placeholder="Enter administrator password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="h-10 rounded-lg"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAdminDialog(false)}
                className="flex-1 rounded-lg"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1 rounded-lg bg-primary hover:bg-primary/90">
                Sign In
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}