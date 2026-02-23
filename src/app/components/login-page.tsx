import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import { demoCredentials } from "../data/mock-data";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, loginAsDemo, isAuthenticated, isRestoring } = useAuth();
  const navigate = useNavigate();

  // Auto-redirect if already authenticated (e.g. session restored from JWT)
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Show nothing while session is being restored or already authenticated
  if (isRestoring || isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate("/dashboard");
      } else if (result.reason === "backend_unreachable") {
        setError("Backend server is not reachable from this environment. Use a demo account below to explore the app.");
      } else {
        setError("Invalid email or password. Try a demo account below.");
      }
    } catch (err) {
      setError("An error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("••••••••");
    setError("");
    setLoading(true);

    // Skip the backend entirely — instant demo login
    const success = loginAsDemo(demoEmail);
    if (success) {
      navigate("/dashboard");
    } else {
      setError("Demo login failed — unknown account.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center px-4">
      <div className="w-full max-w-[420px]">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_4px_12px_rgba(30,58,95,0.25)]">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-[24px] text-foreground tracking-tight" style={{ fontWeight: 700, lineHeight: 1.3 }}>
            TechLearn LMS
          </h1>
          <p className="text-muted-foreground text-[14px] mt-1">Engineering Training Institute</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-border p-8">
          <h2 className="text-foreground text-[18px] mb-1" style={{ fontWeight: 600, lineHeight: 1.4 }}>Welcome back</h2>
          <p className="text-muted-foreground text-[13px] mb-6">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>
                Email Address
              </label>
              <Input
                type="email"
                placeholder="you@techlearn.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-lg"
              />
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-lg pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-[13px] bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full h-11 rounded-lg bg-primary hover:bg-primary/90 text-white"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <button className="text-primary text-[13px] mt-4 block text-center w-full hover:underline" style={{ fontWeight: 500 }}>
            Forgot Password?
          </button>

          {/* Admin Signup Link */}
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-center text-[13px] text-muted-foreground">
              Need to create an admin account?{" "}
              <button
                onClick={() => navigate("/admin-signup")}
                className="text-primary hover:underline"
                style={{ fontWeight: 500 }}
              >
                Sign up here
              </button>
            </p>
          </div>
        </div>

        {/* Demo Accounts */}
        <div className="mt-6 bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-5">
          <p className="text-[12px] text-muted-foreground mb-3" style={{ fontWeight: 500, letterSpacing: "0.03em" }}>
            DEMO ACCOUNTS
          </p>
          <div className="space-y-2">
            {demoCredentials.map((cred) => (
              <button
                key={cred.email}
                onClick={() => handleDemoLogin(cred.email)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-secondary/60 hover:bg-secondary transition-colors text-[13px]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] text-white ${
                      cred.role === "Admin"
                        ? "bg-primary"
                        : cred.role === "Moderator"
                        ? "bg-amber-500"
                        : cred.role === "Trainer"
                        ? "bg-indigo-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ fontWeight: 600 }}
                  >
                    {cred.role[0]}
                  </span>
                  <div className="text-left">
                    <span className="text-foreground block" style={{ fontWeight: 500 }}>{cred.role}</span>
                    <span className="text-muted-foreground text-[11px]">{cred.email}</span>
                  </div>
                </div>
                <span className="text-primary text-[12px]" style={{ fontWeight: 500 }}>Sign in</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}