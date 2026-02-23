import { useState } from "react";
import {
  Copy, Check, ChevronDown, ChevronRight, ExternalLink,
  Server, Database, HardDrive, Globe, Shield, Terminal,
  FolderTree, FileCode, Zap, ArrowRight, AlertTriangle, Info
} from "lucide-react";
import { Button } from "./ui/button";

// ── Code Snippet with Copy ──────────────────────────────────────────────────

function CodeBlock({ code, language, filename }: { code: string; language: string; filename?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg border border-border overflow-hidden bg-[#0f172a]">
      {filename && (
        <div className="flex items-center justify-between px-4 py-2 bg-[#1e293b] border-b border-white/10">
          <div className="flex items-center gap-2">
            <FileCode className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[12px] text-blue-300" style={{ fontFamily: "monospace", fontWeight: 500 }}>
              {filename}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/30 px-1.5 py-0.5 rounded bg-white/5">{language}</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[11px] text-white/50 hover:text-white/80 transition-colors px-1.5 py-0.5 rounded hover:bg-white/5"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
      <pre className="p-4 overflow-x-auto text-[12px] text-white/80" style={{ fontFamily: "'Fira Code', 'Cascadia Code', 'JetBrains Mono', monospace", lineHeight: 1.7 }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ── Collapsible Section ─────────────────────────────────────────────────────

function GuideSection({
  title,
  subtitle,
  icon: Icon,
  iconColor,
  iconBg,
  stepNumber,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  stepNumber: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-4 px-6 py-5 hover:bg-secondary/20 transition-colors text-left"
      >
        <div className="flex items-center gap-4 flex-1">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-[13px] flex-shrink-0" style={{ fontWeight: 700 }}>
            {stepNumber}
          </div>
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <div>
            <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>{title}</h3>
            <p className="text-muted-foreground text-[12px] mt-0.5">{subtitle}</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-border space-y-5">
          {children}
        </div>
      )}
    </div>
  );
}

// ── Main Guide Component ────────────────────────────────────────────────────

export function BackendSetupGuide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-indigo-700 rounded-[12px] p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[20px] mb-1" style={{ fontWeight: 700 }}>
              Backend Integration Guide
            </h2>
            <p className="text-white/70 text-[13px]" style={{ lineHeight: 1.6 }}>
              Step-by-step instructions to connect your TechLearn frontend to a real Express.js backend
              with PostgreSQL, Cloudflare R2, and signed-URL video streaming.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white/80 text-[11px] flex-shrink-0" style={{ fontWeight: 500 }}>
            <Terminal className="w-3.5 h-3.5" />
            6 Steps
          </div>
        </div>

        {/* Architecture Flow */}
        <div className="mt-5 flex items-center gap-2 text-[11px] overflow-x-auto pb-1">
          {[
            { label: "React (Vercel)", color: "bg-blue-400/30" },
            { label: "Express API", color: "bg-emerald-400/30" },
            { label: "PostgreSQL (Supabase)", color: "bg-indigo-400/30" },
            { label: "Cloudflare R2", color: "bg-orange-400/30" },
            { label: "Cloudflare CDN", color: "bg-violet-400/30" },
          ].map((item, i, arr) => (
            <div key={item.label} className="flex items-center gap-2 flex-shrink-0">
              <span className={`px-2.5 py-1 rounded-md ${item.color} text-white`} style={{ fontWeight: 500 }}>
                {item.label}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-white/40" />}
            </div>
          ))}
        </div>
      </div>

      {/* Important Note */}
      <div className="bg-amber-50 border border-amber-200 rounded-[12px] p-4 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-[13px] text-amber-900" style={{ fontWeight: 500 }}>Before you begin</p>
          <p className="text-[12px] text-amber-700 mt-0.5" style={{ lineHeight: 1.6 }}>
            The frontend (<code className="px-1 py-0.5 rounded bg-amber-100 text-[11px]" style={{ fontFamily: "monospace" }}>api.ts</code>) is already
            wired to call <code className="px-1 py-0.5 rounded bg-amber-100 text-[11px]" style={{ fontFamily: "monospace" }}>/api/*</code> endpoints.
            You only need to build the Express backend, set up the database, and configure environment variables.
            The UI components (VideoPlayer, R2Upload, SystemHealth) will work automatically once the API responds.
          </p>
        </div>
      </div>

      {/* ─── STEP 1: Project Scaffold ─────────────────────────────────────── */}
      <GuideSection
        stepNumber={1}
        title="Scaffold the Express Backend"
        subtitle="Initialize the Node.js project and install dependencies"
        icon={FolderTree}
        iconColor="text-emerald-600"
        iconBg="bg-emerald-50"
        defaultOpen={true}
      >
        <p className="text-muted-foreground text-[13px]" style={{ lineHeight: 1.6 }}>
          Create a new directory for your backend outside the frontend repo, then initialize it:
        </p>

        <CodeBlock
          language="bash"
          filename="Terminal"
          code={`mkdir techlearn-backend && cd techlearn-backend
npm init -y

# Core dependencies
npm install express cors helmet dotenv jsonwebtoken bcryptjs

# Database (Supabase / PostgreSQL)
npm install @supabase/supabase-js pg

# Cloudflare R2 (S3-compatible SDK)
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

# Dev dependencies
npm install -D typescript ts-node nodemon @types/express @types/cors @types/jsonwebtoken @types/bcryptjs`}
        />

        <CodeBlock
          language="text"
          filename="Project Structure"
          code={`techlearn-backend/
├── src/
│   ├── index.ts              # Express entry point
│   ├── config/
│   │   ├── database.ts       # Supabase client
│   │   ├── r2.ts             # Cloudflare R2 client
│   │   └── env.ts            # Environment variables
│   ├── middleware/
│   │   ├── auth.ts           # JWT verification
│   │   └── roleGuard.ts      # Role-based access
│   ├── routes/
│   │   ├── auth.routes.ts    # POST /api/auth/login, etc.
│   │   ├── course.routes.ts  # CRUD /api/courses
│   │   ├── video.routes.ts   # Upload URLs, stream URLs
│   │   └── health.routes.ts  # GET /api/health
│   └── controllers/
│       ├── auth.controller.ts
│       ├── course.controller.ts
│       └── video.controller.ts
├── .env
├── tsconfig.json
└── package.json`}
        />
      </GuideSection>

      {/* ─── STEP 2: Express Server ───────────────────────────────────────── */}
      <GuideSection
        stepNumber={2}
        title="Create the Express Server"
        subtitle="Set up the main server with CORS, routes, and middleware"
        icon={Server}
        iconColor="text-emerald-600"
        iconBg="bg-emerald-50"
      >
        <CodeBlock
          language="typescript"
          filename="src/index.ts"
          code={`import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes";
import courseRoutes from "./routes/course.routes";
import videoRoutes from "./routes/video.routes";
import healthRoutes from "./routes/health.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Routes — these match the endpoints in api.ts
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/health", healthRoutes);

app.listen(PORT, () => {
  console.log(\`TechLearn API running on port \${PORT}\`);
});`}
        />

        <CodeBlock
          language="json"
          filename="tsconfig.json"
          code={`{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"]
}`}
        />

        <CodeBlock
          language="json"
          filename="package.json (scripts)"
          code={`{
  "scripts": {
    "dev": "nodemon --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}`}
        />
      </GuideSection>

      {/* ─── STEP 3: Database ─────────────────────────────────────────────── */}
      <GuideSection
        stepNumber={3}
        title="Set Up PostgreSQL via Supabase"
        subtitle="Create tables for users, courses, modules, lessons, enrollments, and progress"
        icon={Database}
        iconColor="text-blue-600"
        iconBg="bg-blue-50"
      >
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-blue-800" style={{ lineHeight: 1.6 }}>
            Go to <a href="https://supabase.com" target="_blank" rel="noopener" className="underline" style={{ fontWeight: 500 }}>supabase.com</a>, create a project,
            and run this SQL in the SQL Editor. Copy your <code className="px-1 py-0.5 rounded bg-blue-100 text-[11px]" style={{ fontFamily: "monospace" }}>SUPABASE_URL</code> and
            <code className="px-1 py-0.5 rounded bg-blue-100 text-[11px]" style={{ fontFamily: "monospace" }}> SUPABASE_SERVICE_KEY</code> from Settings {">"} API.
          </p>
        </div>

        <CodeBlock
          language="sql"
          filename="Supabase SQL Editor — Schema"
          code={`-- ═══ Users ═══
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,         -- bcrypt hash
  role        TEXT NOT NULL CHECK (role IN ('admin','trainer','student')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ Courses ═══
CREATE TABLE courses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  thumbnail   TEXT,                  -- R2 key or URL
  trainer_id  UUID REFERENCES users(id),
  category    TEXT,
  duration    TEXT,                   -- e.g. "40 hours"
  status      TEXT DEFAULT 'draft' CHECK (status IN ('active','draft','archived')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ Modules ═══
CREATE TABLE modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   UUID REFERENCES courses(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  sort_order  INT DEFAULT 0
);

-- ═══ Lessons ═══
CREATE TABLE lessons (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id   UUID REFERENCES modules(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  duration    TEXT,                   -- e.g. "25 min"
  type        TEXT DEFAULT 'video' CHECK (type IN ('video','quiz','assignment')),
  video_key   TEXT,                   -- Cloudflare R2 object key
  sort_order  INT DEFAULT 0
);

-- ═══ Enrollments ═══
CREATE TABLE enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id   UUID REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, course_id)
);

-- ═══ Lesson Progress ═══
CREATE TABLE lesson_progress (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID REFERENCES users(id) ON DELETE CASCADE,
  lesson_id   UUID REFERENCES lessons(id) ON DELETE CASCADE,
  completed   BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  UNIQUE(student_id, lesson_id)
);

-- ═══ Indexes ═══
CREATE INDEX idx_courses_trainer ON courses(trainer_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_progress_student ON lesson_progress(student_id);

-- ═══ Seed Admin User ═══
INSERT INTO users (name, email, password, role)
VALUES ('Admin User', 'admin@techlearn.edu',
        '$2a$10$XXXX', -- bcrypt.hash('admin123', 10)
        'admin');`}
        />

        <CodeBlock
          language="typescript"
          filename="src/config/database.ts"
          code={`import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!; // Use SERVICE key on backend

export const supabase = createClient(supabaseUrl, supabaseKey);`}
        />
      </GuideSection>

      {/* ─── STEP 4: Auth + Middleware ─────────────────────────────────────── */}
      <GuideSection
        stepNumber={4}
        title="Authentication & Role-Based Access"
        subtitle="JWT login, middleware guard, and role enforcement"
        icon={Shield}
        iconColor="text-indigo-600"
        iconBg="bg-indigo-50"
      >
        <CodeBlock
          language="typescript"
          filename="src/routes/auth.routes.ts"
          code={`import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "../config/database";

const router = Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (error || !user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: "24h" }
  );

  // Don't send password to frontend
  const { password: _, ...safeUser } = user;

  res.json({ user: safeUser, token });
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  // auth middleware attaches req.user
  res.json({ user: (req as any).user });
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
  res.json({ message: "Logged out" });
});

export default router;`}
        />

        <CodeBlock
          language="typescript"
          filename="src/middleware/auth.ts"
          code={`import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../config/database";

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string };

    const { data: user } = await supabase
      .from("users")
      .select("id, name, email, role, avatar_url")
      .eq("id", decoded.id)
      .single();

    if (!user) return res.status(401).json({ error: "User not found" });

    (req as any).user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Role guard factory
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}`}
        />

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground" style={{ fontWeight: 500 }}>How roles map to the frontend:</p>
          <ul className="mt-2 space-y-1.5 text-[12px] text-muted-foreground" style={{ lineHeight: 1.6 }}>
            <li><code className="px-1 py-0.5 rounded bg-primary/5 text-primary text-[11px]" style={{ fontFamily: "monospace" }}>admin</code> — Full access to all courses, users, system health, and settings</li>
            <li><code className="px-1 py-0.5 rounded bg-indigo-50 text-indigo-600 text-[11px]" style={{ fontFamily: "monospace" }}>trainer</code> — Can manage assigned courses, upload videos to R2, and view enrolled students</li>
            <li><code className="px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[11px]" style={{ fontFamily: "monospace" }}>student</code> — Can view enrolled courses, stream videos via CDN, and track progress</li>
          </ul>
        </div>
      </GuideSection>

      {/* ─── STEP 5: Cloudflare R2 + CDN ──────────────────────────────────── */}
      <GuideSection
        stepNumber={5}
        title="Cloudflare R2 Storage & CDN Streaming"
        subtitle="Pre-signed uploads to R2 and signed-URL streaming via Cloudflare CDN"
        icon={HardDrive}
        iconColor="text-orange-600"
        iconBg="bg-orange-50"
      >
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-orange-800" style={{ lineHeight: 1.6 }}>
            In the Cloudflare dashboard: create an R2 bucket named <code className="px-1 py-0.5 rounded bg-orange-100 text-[11px]" style={{ fontFamily: "monospace" }}>techlearn-videos</code>,
            generate R2 API tokens (S3-compatible), and connect a custom domain for CDN streaming. Enable "Public access" only through the CDN domain.
          </p>
        </div>

        <CodeBlock
          language="typescript"
          filename="src/config/r2.ts"
          code={`import { S3Client } from "@aws-sdk/client-s3";

export const r2Client = new S3Client({
  region: "auto",
  endpoint: \`https://\${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com\`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export const R2_BUCKET = process.env.R2_BUCKET_NAME || "techlearn-videos";
export const CDN_DOMAIN = process.env.CF_CDN_DOMAIN || "cdn.techlearn.edu";
export const SIGNED_URL_SECRET = process.env.CF_SIGNED_URL_KEY!;`}
        />

        <CodeBlock
          language="typescript"
          filename="src/routes/video.routes.ts"
          code={`import { Router } from "express";
import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
import { r2Client, R2_BUCKET, CDN_DOMAIN, SIGNED_URL_SECRET } from "../config/r2";
import { authMiddleware, requireRole } from "../middleware/auth";

const router = Router();

// ── POST /api/videos/upload-url ─────────────────────────────────────────
// Trainer requests a pre-signed URL to upload directly to R2
router.post("/upload-url", authMiddleware, requireRole("trainer", "admin"), async (req, res) => {
  const { filename, contentType } = req.body;
  const key = \`lectures/\${Date.now()}-\${filename}\`;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    ContentType: contentType,
  });

  // URL valid for 30 minutes
  const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 1800 });

  res.json({ uploadUrl, key });
});

// ── GET /api/videos/:key/stream ─────────────────────────────────────────
// Student/Trainer requests a signed CDN URL for streaming
router.get("/:key/stream", authMiddleware, async (req, res) => {
  const { key } = req.params;
  const quality = (req.query.quality as string) || "720p";

  // Build a time-limited signed URL for Cloudflare CDN
  const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour

  // HMAC-based URL signing (Cloudflare URL Token Authentication)
  const pathToSign = \`/\${quality}/\${key}\`;
  const token = crypto
    .createHmac("sha256", SIGNED_URL_SECRET)
    .update(\`\${pathToSign}\${expiresAt}\`)
    .digest("hex");

  const url = \`https://\${CDN_DOMAIN}\${pathToSign}?token=\${token}&exp=\${expiresAt}\`;

  res.json({
    url,
    expiresAt: new Date(expiresAt * 1000).toISOString(),
    quality,
  });
});

export default router;`}
        />

        <div className="bg-secondary/40 rounded-lg p-4 space-y-3">
          <p className="text-[12px] text-foreground" style={{ fontWeight: 500 }}>How the upload flow works end-to-end:</p>
          <div className="space-y-2 text-[12px] text-muted-foreground" style={{ lineHeight: 1.6 }}>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>1</span>
              <span>Trainer selects a file in the <strong>R2Upload</strong> component (frontend)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>2</span>
              <span>Frontend calls <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>POST /api/videos/upload-url</code> to get a pre-signed R2 URL</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>3</span>
              <span>Frontend uploads the file directly to R2 via XHR (with progress tracking)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>4</span>
              <span>Cloudflare CDN automatically caches the file at edge locations worldwide</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>5</span>
              <span>Students stream via <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>GET /api/videos/:key/stream</code> which returns a signed CDN URL</span>
            </div>
          </div>
        </div>
      </GuideSection>

      {/* ─── STEP 6: Environment Variables + Deploy ───────────────────────── */}
      <GuideSection
        stepNumber={6}
        title="Environment Variables & Deployment"
        subtitle="Configure .env for local development and Vercel deployment"
        icon={Zap}
        iconColor="text-violet-600"
        iconBg="bg-violet-50"
      >
        <CodeBlock
          language="bash"
          filename="techlearn-backend/.env"
          code={`# ── Server ────────────────────────────────
PORT=4000
JWT_SECRET=your-jwt-secret-min-32-chars-long

# ── Frontend URL (for CORS) ──────────────
FRONTEND_URL=http://localhost:5173

# ── Supabase / PostgreSQL ────────────────
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# ── Cloudflare R2 ────────────────────────
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=techlearn-videos

# ── Cloudflare CDN ───────────────────────
CF_CDN_DOMAIN=cdn.techlearn.edu
CF_SIGNED_URL_KEY=your-url-signing-secret`}
        />

        <CodeBlock
          language="bash"
          filename="techlearn-frontend/.env.local"
          code={`# Point the React app to your Express API
# For local development:
VITE_API_URL=http://localhost:4000/api

# For production (if deploying API to Vercel or Railway):
# VITE_API_URL=https://api.techlearn.edu/api`}
        />

        <div className="bg-white rounded-lg border border-border p-4 space-y-3">
          <p className="text-[13px] text-foreground" style={{ fontWeight: 600 }}>Deployment Options</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                name: "Vercel (Recommended)",
                desc: "Deploy both frontend and backend as a monorepo. Use Vercel's /api directory for serverless Express.",
                link: "https://vercel.com/docs",
              },
              {
                name: "Railway",
                desc: "Deploy the Express backend as a standalone service with automatic PostgreSQL provisioning.",
                link: "https://railway.app",
              },
              {
                name: "Render",
                desc: "Free tier web service for the Express backend. Connect to your Supabase PostgreSQL instance.",
                link: "https://render.com",
              },
              {
                name: "Fly.io",
                desc: "Edge-deployed containers. Great if you want the API close to Cloudflare's network.",
                link: "https://fly.io",
              },
            ].map((opt) => (
              <div key={opt.name} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors">
                <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{opt.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5" style={{ lineHeight: 1.5 }}>{opt.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground mb-2" style={{ fontWeight: 500 }}>Quick Start (Local Development)</p>
          <CodeBlock
            language="bash"
            filename="Terminal"
            code={`# Terminal 1 — Start Express backend
cd techlearn-backend
npm run dev        # Runs on http://localhost:4000

# Terminal 2 — Start React frontend
cd techlearn-frontend
npm run dev        # Runs on http://localhost:5173
                   # API calls proxy to localhost:4000/api`}
          />
        </div>
      </GuideSection>

      {/* ─── API Endpoint Mapping ─────────────────────────────────────────── */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>API Endpoint Map</h3>
          <p className="text-muted-foreground text-[12px] mt-0.5">
            How <code className="px-1 py-0.5 rounded bg-secondary text-[11px]" style={{ fontFamily: "monospace" }}>api.ts</code> frontend calls map to Express routes
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-muted-foreground text-[12px] border-b border-border" style={{ fontWeight: 500 }}>
                <th className="px-6 py-3">Frontend Call</th>
                <th className="px-6 py-3">Method</th>
                <th className="px-6 py-3">Express Route</th>
                <th className="px-6 py-3">Auth</th>
                <th className="px-6 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { call: "authApi.login()", method: "POST", route: "/api/auth/login", auth: "No", role: "Any" },
                { call: "authApi.me()", method: "GET", route: "/api/auth/me", auth: "Yes", role: "Any" },
                { call: "courseApi.list()", method: "GET", route: "/api/courses", auth: "Yes", role: "Any" },
                { call: "courseApi.create()", method: "POST", route: "/api/courses", auth: "Yes", role: "Admin" },
                { call: "courseApi.update()", method: "PATCH", route: "/api/courses/:id", auth: "Yes", role: "Admin, Trainer" },
                { call: "courseApi.assignTrainer()", method: "PUT", route: "/api/courses/:id/trainer", auth: "Yes", role: "Admin" },
                { call: "courseApi.enrollStudents()", method: "POST", route: "/api/courses/:id/enroll", auth: "Yes", role: "Admin" },
                { call: "videoApi.getUploadUrl()", method: "POST", route: "/api/videos/upload-url", auth: "Yes", role: "Trainer" },
                { call: "videoApi.getStreamUrl()", method: "GET", route: "/api/videos/:key/stream", auth: "Yes", role: "Any" },
                { call: "systemApi.healthCheck()", method: "GET", route: "/api/health", auth: "Yes", role: "Admin" },
              ].map((row) => (
                <tr key={row.call} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-2.5">
                    <code className="text-[12px] text-primary" style={{ fontFamily: "monospace", fontWeight: 500 }}>{row.call}</code>
                  </td>
                  <td className="px-6 py-2.5">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                      row.method === "GET" ? "bg-emerald-50 text-emerald-600" :
                      row.method === "POST" ? "bg-blue-50 text-blue-600" :
                      row.method === "PUT" ? "bg-amber-50 text-amber-600" :
                      "bg-violet-50 text-violet-600"
                    }`} style={{ fontWeight: 500 }}>
                      {row.method}
                    </span>
                  </td>
                  <td className="px-6 py-2.5">
                    <code className="text-[12px] text-foreground" style={{ fontFamily: "monospace" }}>{row.route}</code>
                  </td>
                  <td className="px-6 py-2.5 text-[12px] text-muted-foreground">{row.auth}</td>
                  <td className="px-6 py-2.5">
                    <span className={`text-[11px] ${row.role === "Admin" ? "text-primary" : row.role === "Trainer" ? "text-indigo-600" : "text-muted-foreground"}`} style={{ fontWeight: 500 }}>
                      {row.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── What's Already Done Note ─────────────────────────────────────── */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-[12px] p-5">
        <div className="flex items-start gap-3">
          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[14px] text-emerald-900" style={{ fontWeight: 600 }}>What's already done in the frontend</p>
            <ul className="mt-2 space-y-1 text-[12px] text-emerald-800" style={{ lineHeight: 1.6 }}>
              <li>
                <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>api.ts</code> — Generic fetch wrapper with JWT headers, all endpoint functions ready
              </li>
              <li>
                <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>VideoPlayer</code> — Calls <code className="text-[11px]" style={{ fontFamily: "monospace" }}>videoApi.getStreamUrl()</code> and renders with quality selector + CDN badge
              </li>
              <li>
                <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>R2Upload</code> — Calls <code className="text-[11px]" style={{ fontFamily: "monospace" }}>videoApi.getUploadUrl()</code>, then XHR uploads directly to R2 with progress
              </li>
              <li>
                <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>SystemHealth</code> — Calls <code className="text-[11px]" style={{ fontFamily: "monospace" }}>systemApi.healthCheck()</code> and displays service status with latency
              </li>
              <li>
                <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>AuthContext</code> — Stores JWT in localStorage, attaches to every request via <code className="text-[11px]" style={{ fontFamily: "monospace" }}>getHeaders()</code>
              </li>
            </ul>
            <p className="mt-3 text-[12px] text-emerald-700">
              Once your Express backend is running and returning the expected JSON shapes, everything will work — no frontend changes needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
