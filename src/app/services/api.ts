/**
 * API Service Layer
 * 
 * Configured for:
 *   Backend:  Node.js + Express (hosted on Vercel or standalone)
 *   Database: PostgreSQL via Supabase
 *   Storage:  Cloudflare R2 (private bucket)
 *   CDN:      Cloudflare (signed URL streaming)
 *
 * Replace API_BASE_URL with your Express server URL in production.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// ── Types ───────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface SignedUrlResponse {
  url: string;
  expiresAt: string;
  quality: VideoQuality;
}

export type VideoQuality = "360p" | "480p" | "720p" | "1080p";

export interface ServiceStatus {
  name: string;
  status: "connected" | "degraded" | "disconnected";
  latency?: number;
  lastChecked: string;
  details?: string;
}

// ── Headers ─────────────────────────────────────────────────────────────────

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = localStorage.getItem("techlearn_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

// ── Generic Fetch Wrapper ───────────────────────────────────────────────────

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    // 3-second timeout so the UI doesn't hang when backend is unreachable
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: { ...getHeaders(), ...((options.headers as Record<string, string>) || {}) },
    });

    clearTimeout(timeoutId);

    const data = response.ok ? await response.json() : null;
    const error = response.ok ? null : `HTTP ${response.status}: ${response.statusText}`;

    return { data, error, status: response.status };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Network error",
      status: 0,
    };
  }
}

// ── Auth Endpoints ──────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ user: any; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () => apiRequest("/auth/logout", { method: "POST" }),

  me: () => apiRequest<{ user: any }>("/auth/me"),

  refreshToken: () =>
    apiRequest<{ token: string }>("/auth/refresh", { method: "POST" }),
};

// ── Course Endpoints ────────────────────────────────────────────────────────

export const courseApi = {
  list: (page = 1, limit = 20) =>
    apiRequest<PaginatedResponse<any>>(`/courses?page=${page}&limit=${limit}`),

  get: (id: string) => apiRequest<any>(`/courses/${id}`),

  create: (data: any) =>
    apiRequest<any>("/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: any) =>
    apiRequest<any>(`/courses/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest(`/courses/${id}`, { method: "DELETE" }),

  assignTrainer: (courseId: string, trainerId: string) =>
    apiRequest(`/courses/${courseId}/trainer`, {
      method: "PUT",
      body: JSON.stringify({ trainerId }),
    }),

  enrollStudents: (courseId: string, studentIds: string[]) =>
    apiRequest(`/courses/${courseId}/enroll`, {
      method: "POST",
      body: JSON.stringify({ studentIds }),
    }),
};

// ── Video / Upload Endpoints (Cloudflare R2) ────────────────────────────────

export const videoApi = {
  /** Get a pre-signed upload URL for Cloudflare R2 */
  getUploadUrl: (filename: string, contentType: string) =>
    apiRequest<{ uploadUrl: string; key: string }>("/videos/upload-url", {
      method: "POST",
      body: JSON.stringify({ filename, contentType }),
    }),

  /** Get a signed streaming URL from Cloudflare CDN */
  getStreamUrl: (videoKey: string, quality: VideoQuality = "720p") =>
    apiRequest<SignedUrlResponse>(`/videos/stream/${videoKey}?quality=${quality}`),

  /** Upload file to R2 using a pre-signed URL (XHR for progress) */
  uploadToR2: (
    uploadUrl: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ success: boolean; error?: string }> => {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl);
      xhr.setRequestHeader("Content-Type", file.type);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress({
            loaded: e.loaded,
            total: e.total,
            percentage: Math.round((e.loaded / e.total) * 100),
          });
        }
      };

      xhr.onload = () => {
        resolve({ success: xhr.status >= 200 && xhr.status < 300 });
      };

      xhr.onerror = () => {
        resolve({ success: false, error: "Upload failed" });
      };

      xhr.send(file);
    });
  },
};

// ── System Health ───────────────────────────────────────────────────────────

export const systemApi = {
  healthCheck: () => apiRequest<{ services: ServiceStatus[] }>("/health"),
};

// ── User Management Endpoints ───────────────────────────────────────────────

export const userApi = {
  /** Get all users/engineers */
  list: () => apiRequest<any[]>("/users"),

  /** Get single user by ID */
  get: (id: string) => apiRequest<any>(`/users/${id}`),

  /** Create new user */
  create: (data: any) =>
    apiRequest<any>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /** Update existing user */
  update: (id: string, data: any) =>
    apiRequest<any>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  /** Delete user */
  delete: (id: string) =>
    apiRequest(`/users/${id}`, { method: "DELETE" }),
};

// ── Pending Users Endpoints ─────────────────────────────────────────────────

export const pendingUserApi = {
  /** Get all pending approval requests */
  list: () => apiRequest<any[]>("/pending-users"),

  /** Create new pending user request */
  create: (data: any) =>
    apiRequest<any>("/pending-users", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /** Approve a pending user (converts to full user) */
  approve: (id: string, role: string) =>
    apiRequest<any>(`/pending-users/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({ role }),
    }),

  /** Deny/delete a pending user request */
  deny: (id: string) =>
    apiRequest(`/pending-users/${id}`, { method: "DELETE" }),
};

export default {
  auth: authApi,
  courses: courseApi,
  video: videoApi,
  system: systemApi,
  users: userApi,
  pendingUsers: pendingUserApi,
};