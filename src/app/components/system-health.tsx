import { useState, useEffect } from "react";
import {
  Database, Cloud, Server, Globe, RefreshCw,
  CheckCircle2, AlertTriangle, XCircle, Shield, HardDrive
} from "lucide-react";
import { Button } from "./ui/button";
import type { ServiceStatus } from "../services/api";
import { systemApi } from "../services/api";

interface ServiceConfig {
  name: string;
  description: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  techDetail: string;
}

const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  "Express API": {
    name: "Express API",
    description: "Node.js backend server handling authentication, business logic, and API routing",
    icon: Server,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
    techDetail: "Node.js + Express | REST API",
  },
  "PostgreSQL": {
    name: "PostgreSQL",
    description: "Primary database for courses, users, enrollments, and progress tracking",
    icon: Database,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
    techDetail: "Supabase Hosted | PostgreSQL 15",
  },
  "Cloudflare R2": {
    name: "Cloudflare R2",
    description: "S3-compatible object storage for lecture videos, thumbnails, and attachments",
    icon: HardDrive,
    iconColor: "text-orange-600",
    iconBg: "bg-orange-50",
    techDetail: "Private Bucket | S3 API Compatible",
  },
  "Cloudflare CDN": {
    name: "Cloudflare CDN",
    description: "Global CDN for secure video streaming with signed URLs and edge caching",
    icon: Globe,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-50",
    techDetail: "Signed URLs | Edge Streaming",
  },
  "Auth Service": {
    name: "Auth Service",
    description: "JWT-based authentication with role-based access control (Admin/Trainer/Student)",
    icon: Shield,
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-50",
    techDetail: "JWT + RBAC | Supabase Auth",
  },
};

// Mock health data for demonstration
const mockServices: ServiceStatus[] = [
  { name: "Express API", status: "connected", latency: 45, lastChecked: new Date().toISOString(), details: "v2.1.0 | 4 workers" },
  { name: "PostgreSQL", status: "connected", latency: 12, lastChecked: new Date().toISOString(), details: "Pool: 8/20 connections" },
  { name: "Cloudflare R2", status: "connected", latency: 68, lastChecked: new Date().toISOString(), details: "Region: auto | 127 GB used" },
  { name: "Cloudflare CDN", status: "connected", latency: 8, lastChecked: new Date().toISOString(), details: "Cache hit: 94.2%" },
  { name: "Auth Service", status: "connected", latency: 32, lastChecked: new Date().toISOString(), details: "Active sessions: 156" },
];

const statusConfig = {
  connected: { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50", label: "Connected", dot: "bg-emerald-500" },
  degraded: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50", label: "Degraded", dot: "bg-amber-500" },
  disconnected: { icon: XCircle, color: "text-red-500", bg: "bg-red-50", label: "Disconnected", dot: "bg-red-500" },
};

export function SystemHealth() {
  const [services, setServices] = useState<ServiceStatus[]>(mockServices);
  const [isChecking, setIsChecking] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isLive, setIsLive] = useState(false);

  // ── Fetch real health on mount ─────────────────────────────────────────
  useEffect(() => {
    fetchRealHealth();
  }, []);

  const fetchRealHealth = async () => {
    setIsChecking(true);
    try {
      const response = await systemApi.healthCheck();
      if (response.data?.services) {
        // Merge real backend data with our display configs
        // The backend returns: Express API, PostgreSQL (Supabase), Cloudflare R2
        const realServices = response.data.services.map((s) => {
          // Normalize names for matching SERVICE_CONFIGS
          let name = s.name;
          if (name.includes("PostgreSQL")) name = "PostgreSQL";
          return { ...s, name };
        });

        // Add client-side only services that backend doesn't check
        const backendNames = realServices.map((s) => s.name);
        const clientOnlyServices = mockServices.filter(
          (m) => !backendNames.includes(m.name) && !backendNames.some((n) => m.name.includes(n) || n.includes(m.name))
        );

        setServices([...realServices, ...clientOnlyServices]);
        setIsLive(true);
        console.log("✅ Health check: live data from Express backend");
      } else {
        throw new Error("No data");
      }
    } catch {
      // Fall back to mock data
      setServices(mockServices);
      setIsLive(false);
      console.log("⚠️ Health check: using mock data (backend unreachable)");
    } finally {
      setLastRefresh(new Date());
      setIsChecking(false);
    }
  };

  const refreshHealth = async () => {
    await fetchRealHealth();
  };

  const allHealthy = services.every((s) => s.status === "connected");

  return (
    <div className="space-y-6">
      {/* Overall Status Banner */}
      <div className={`rounded-[12px] border p-5 flex items-center justify-between ${
        allHealthy ? "bg-emerald-50/50 border-emerald-200" : "bg-amber-50/50 border-amber-200"
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            allHealthy ? "bg-emerald-100" : "bg-amber-100"
          }`}>
            {allHealthy ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>
                {allHealthy ? "All Systems Operational" : "Some Services Degraded"}
              </h3>
              {isLive ? (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-700" style={{ fontWeight: 500 }}>
                  LIVE
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-700" style={{ fontWeight: 500 }}>
                  MOCK
                </span>
              )}
            </div>
            <p className="text-muted-foreground text-[13px]">
              Last checked: {lastRefresh.toLocaleTimeString()} | {services.length} services monitored
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg gap-2"
          onClick={refreshHealth}
          disabled={isChecking}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`} />
          {isChecking ? "Checking..." : "Refresh"}
        </Button>
      </div>

      {/* Architecture Diagram */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-1" style={{ fontWeight: 600 }}>Architecture Overview</h3>
        <p className="text-muted-foreground text-[12px] mb-5">
          TechLearn infrastructure stack and service dependencies
        </p>

        {/* Visual Architecture Flow */}
        <div className="flex items-center justify-between gap-3 mb-6 px-2">
          {[
            { label: "Frontend", sub: "React on Vercel", color: "bg-blue-500" },
            { label: "API Gateway", sub: "Express.js", color: "bg-emerald-500" },
            { label: "Database", sub: "PostgreSQL", color: "bg-indigo-500" },
            { label: "Storage", sub: "Cloudflare R2", color: "bg-orange-500" },
            { label: "CDN", sub: "Cloudflare", color: "bg-violet-500" },
          ].map((item, i, arr) => (
            <div key={item.label} className="flex items-center gap-3 flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-full py-3 rounded-lg ${item.color} text-white text-center`}>
                  <p className="text-[12px]" style={{ fontWeight: 600 }}>{item.label}</p>
                  <p className="text-[10px] text-white/70">{item.sub}</p>
                </div>
              </div>
              {i < arr.length - 1 && (
                <div className="flex-shrink-0 text-muted-foreground">
                  <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
                    <path d="M0 6H16M16 6L11 1M16 6L11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Data Flow Description */}
        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-muted-foreground" style={{ lineHeight: 1.7 }}>
            <span style={{ fontWeight: 500 }} className="text-foreground">Request Flow:</span>{" "}
            Client (React) {"-->"} Express API (auth + business logic) {"-->"} PostgreSQL (data) | Cloudflare R2 (files).{" "}
            Video content is served via Cloudflare CDN using time-limited signed URLs for secure streaming.
            Authentication uses JWT tokens with role-based access control enforced at both API and database levels.
          </p>
        </div>
      </div>

      {/* Service Cards */}
      <div className="space-y-3">
        <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>Service Status</h3>
        {services.map((service) => {
          const config = SERVICE_CONFIGS[service.name];
          const status = statusConfig[service.status];
          const StatusIcon = status.icon;
          const ServiceIcon = config?.icon || Cloud;

          return (
            <div
              key={service.name}
              className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg ${config?.iconBg || "bg-gray-50"} flex items-center justify-center flex-shrink-0`}>
                    <ServiceIcon className={`w-5 h-5 ${config?.iconColor || "text-gray-600"}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="text-foreground text-[14px]" style={{ fontWeight: 600 }}>
                        {service.name}
                      </h4>
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] ${status.bg} ${status.color}`} style={{ fontWeight: 500 }}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </div>
                    </div>
                    <p className="text-muted-foreground text-[12px] mb-1.5">
                      {config?.description || service.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground/70">
                      {config?.techDetail}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  {service.latency !== undefined && (
                    <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>
                      {service.latency}ms
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground">{service.details}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* API Configuration */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>Environment Configuration</h3>
        <div className="space-y-3">
          {[
            { key: "VITE_API_URL", value: "/api", desc: "Express API base URL" },
            { key: "SUPABASE_URL", value: "https://******.supabase.co", desc: "PostgreSQL connection" },
            { key: "SUPABASE_ANON_KEY", value: "eyJhbG...****", desc: "Supabase public key" },
            { key: "R2_BUCKET_NAME", value: "techlearn-videos", desc: "Cloudflare R2 bucket" },
            { key: "R2_ACCOUNT_ID", value: "a1b2c3...****", desc: "Cloudflare account" },
            { key: "CF_SIGNED_URL_KEY", value: "sk_live_...****", desc: "CDN signing key" },
          ].map((env) => (
            <div key={env.key} className="flex items-center gap-4 px-4 py-3 rounded-lg bg-secondary/40">
              <code className="text-[12px] text-primary bg-primary/5 px-2 py-0.5 rounded" style={{ fontWeight: 500, fontFamily: "monospace" }}>
                {env.key}
              </code>
              <code className="text-[12px] text-muted-foreground flex-1" style={{ fontFamily: "monospace" }}>
                {env.value}
              </code>
              <span className="text-[11px] text-muted-foreground/70 flex-shrink-0">{env.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}