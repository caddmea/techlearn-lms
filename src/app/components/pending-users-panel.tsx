import { useState, useEffect } from "react";
import { Shield, Check, X, Clock } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { pendingUserApi, userApi } from "../services/api";
import { toast } from "sonner";

interface PendingUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  timestamp: string;
  status: string;
}

export function PendingUsersPanel() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const roles = ["admin", "moderator", "trainer", "student"];

  // Load pending users
  useEffect(() => {
    loadPendingUsers();
  }, []);

  const loadPendingUsers = async () => {
    setLoading(true);
    try {
      const response = await pendingUserApi.list();
      
      if (response.status === 0) {
        // Backend unreachable — use mock data
        console.log("⚠️ Backend unreachable. Using mock pending users.");
        setPendingUsers([
          {
            id: "pending-1",
            name: "John Doe",
            email: "john.doe@example.com",
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            status: "pending",
          },
          {
            id: "pending-2",
            name: "Jane Smith",
            email: "jane.smith@example.com",
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jane",
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            status: "pending",
          },
        ]);
      } else if (response.data) {
        setPendingUsers(response.data);
      }
    } catch (err) {
      console.error("Error loading pending users:", err);
      toast.error("Failed to load pending users");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (userId: string, role: string) => {
    setSelectedRoles((prev) => {
      const next = new Map(prev);
      next.set(userId, role);
      return next;
    });
  };

  const handleApprove = async (userId: string) => {
    const role = selectedRoles.get(userId);
    if (!role) {
      toast.error("Please select a role before approving");
      return;
    }

    setProcessing(userId);
    
    try {
      const user = pendingUsers.find((u) => u.id === userId);
      if (!user) return;

      // Try backend first
      const approveResponse = await pendingUserApi.approve(userId, role);
      
      if (approveResponse.status === 0) {
        // Backend unreachable — simulate approval
        console.log(`⚠️ Backend unreachable. Simulating approval for ${user.email} as ${role}`);
        
        // Remove from pending list locally
        setPendingUsers((prev) => prev.filter((u) => u.id !== userId));
        setSelectedRoles((prev) => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
        
        toast.success(`${user.name} approved as ${role.charAt(0).toUpperCase() + role.slice(1)}`);
      } else {
        // Backend approval succeeded
        console.log(`✅ User approved: ${user.email} as ${role}`);
        
        // Refresh pending users list
        await loadPendingUsers();
        
        toast.success(`${user.name} approved as ${role.charAt(0).toUpperCase() + role.slice(1)}`);
      }
    } catch (err) {
      console.error("Error approving user:", err);
      toast.error("Failed to approve user");
    } finally {
      setProcessing(null);
    }
  };

  const handleDeny = async (userId: string) => {
    setProcessing(userId);
    
    try {
      const user = pendingUsers.find((u) => u.id === userId);
      if (!user) return;

      // Try backend first
      const denyResponse = await pendingUserApi.deny(userId);
      
      if (denyResponse.status === 0) {
        // Backend unreachable — simulate denial
        console.log(`⚠️ Backend unreachable. Simulating denial for ${user.email}`);
        
        // Remove from pending list locally
        setPendingUsers((prev) => prev.filter((u) => u.id !== userId));
        setSelectedRoles((prev) => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
        
        toast.success("User request denied");
      } else {
        // Backend denial succeeded
        console.log(`✅ User denied: ${user.email}`);
        
        // Refresh pending users list
        await loadPendingUsers();
        
        toast.success("User request denied");
      }
    } catch (err) {
      console.error("Error denying user:", err);
      toast.error("Failed to deny user");
    } finally {
      setProcessing(null);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-border p-8">
        <div className="flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-border">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>
            Pending User Approvals
          </h3>
          {pendingUsers.length > 0 && (
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">
              {pendingUsers.length}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      {pendingUsers.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-emerald-600" />
          </div>
          <p className="text-muted-foreground text-[14px]">All caught up! No pending approval requests.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-muted-foreground text-[12px] border-b border-border" style={{ fontWeight: 500 }}>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Requested</th>
                <th className="px-6 py-3">Assign Role</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pendingUsers.map((user) => (
                <tr key={user.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-[14px] flex-shrink-0"
                        style={{ fontWeight: 600 }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[13px] text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-[13px] text-muted-foreground">
                        {formatTimestamp(user.timestamp)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={selectedRoles.get(user.id) || ""}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      disabled={processing === user.id}
                      className="h-9 px-3 pr-8 rounded-lg bg-input-background border border-input text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    >
                      <option value="">Select role...</option>
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role.charAt(0).toUpperCase() + role.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(user.id)}
                        disabled={!selectedRoles.get(user.id) || processing === user.id}
                        className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Check className="w-3.5 h-3.5 mr-1.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeny(user.id)}
                        disabled={processing === user.id}
                        className="h-8 px-3 rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <X className="w-3.5 h-3.5 mr-1.5" />
                        Deny
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
