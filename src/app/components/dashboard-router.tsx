import { useAuth } from "../context/auth-context";
import { Navigate } from "react-router";
import { AdminDashboard } from "./admin-dashboard";
import { TrainerDashboard } from "./trainer-dashboard";
import { StudentDashboard } from "./student-dashboard";
import { Loader2 } from "lucide-react";

export function DashboardRouter() {
  const { user, isAuthenticated, isRestoring } = useAuth();

  // Show loading while restoring session from JWT
  if (isRestoring) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-muted-foreground text-[13px]">Restoring session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  switch (user.role) {
    case "admin":
      return <AdminDashboard />;
    case "moderator":
      return <AdminDashboard />;
    case "trainer":
      return <TrainerDashboard />;
    case "student":
      return <StudentDashboard />;
    default:
      return <Navigate to="/" replace />;
  }
}