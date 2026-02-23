import { useState, useEffect } from "react";
import {
  Copy, Check, ChevronDown, ChevronRight, ExternalLink,
  Database, Shield, Key, Globe, FileCode, Zap, ArrowRight,
  AlertTriangle, Info, CheckCircle2, XCircle, Loader2,
  Users, Lock, Eye
} from "lucide-react";
import { Button } from "./ui/button";
import { isSupabaseConfigured, supabase } from "../config/supabase";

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

function SetupSection({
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

// ── Connection Status Card ──────────────────────────────────────────────────

function ConnectionStatus() {
  const [status, setStatus] = useState<"checking" | "connected" | "disconnected">("checking");
  const [details, setDetails] = useState("");

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    setStatus("checking");

    if (!isSupabaseConfigured() || !supabase) {
      setStatus("disconnected");
      setDetails("Environment variables VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY not set.");
      return;
    }

    try {
      const { data, error } = await supabase.from("users").select("id").limit(1);
      if (error) {
        // Table might not exist yet, but connection works
        if (error.message.includes("does not exist")) {
          setStatus("connected");
          setDetails("Connected to Supabase, but tables not created yet. Run the SQL schema (Step 2).");
        } else if (error.message.includes("permission denied")) {
          setStatus("connected");
          setDetails("Connected, but RLS policies may be restricting access. This is expected for anon key.");
        } else {
          setStatus("disconnected");
          setDetails(`Connection error: ${error.message}`);
        }
      } else {
        setStatus("connected");
        setDetails(`Connected successfully. Found ${data?.length ?? 0} user record(s).`);
      }
    } catch (err) {
      setStatus("disconnected");
      setDetails(err instanceof Error ? err.message : "Connection failed.");
    }
  };

  return (
    <div className={`rounded-[12px] border p-5 flex items-center justify-between ${
      status === "connected"
        ? "bg-emerald-50/50 border-emerald-200"
        : status === "disconnected"
        ? "bg-red-50/50 border-red-200"
        : "bg-blue-50/50 border-blue-200"
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
          status === "connected"
            ? "bg-emerald-100"
            : status === "disconnected"
            ? "bg-red-100"
            : "bg-blue-100"
        }`}>
          {status === "checking" ? (
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          ) : status === "connected" ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          ) : (
            <XCircle className="w-6 h-6 text-red-600" />
          )}
        </div>
        <div>
          <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>
            {status === "checking"
              ? "Checking Supabase Connection..."
              : status === "connected"
              ? "Supabase Connected"
              : "Supabase Not Connected"}
          </h3>
          <p className="text-muted-foreground text-[13px] max-w-xl">{details}</p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="rounded-lg gap-2"
        onClick={checkConnection}
        disabled={status === "checking"}
      >
        {status === "checking" ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Database className="w-3.5 h-3.5" />
        )}
        Test Connection
      </Button>
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────

export function SupabaseSetupGuide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-[12px] p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[20px] mb-1" style={{ fontWeight: 700 }}>
              Manual Supabase Setup Guide
            </h2>
            <p className="text-white/70 text-[13px]" style={{ lineHeight: 1.6 }}>
              Complete step-by-step instructions to manually configure your Supabase project for TechLearn.
              Follow these steps in order after creating a new Supabase project.
            </p>
          </div>
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] transition-colors flex-shrink-0"
            style={{ fontWeight: 500 }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Supabase Dashboard
          </a>
        </div>

        {/* Quick Flow */}
        <div className="mt-5 flex items-center gap-2 text-[11px] overflow-x-auto pb-1">
          {[
            { label: "1. Get Keys", color: "bg-white/20" },
            { label: "2. Run SQL", color: "bg-white/20" },
            { label: "3. Set RLS", color: "bg-white/20" },
            { label: "4. Google OAuth", color: "bg-white/20" },
            { label: "5. Seed Data", color: "bg-white/20" },
            { label: "6. Set Env Vars", color: "bg-white/20" },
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

      {/* Live Connection Status */}
      <ConnectionStatus />

      {/* ─── STEP 1: Get Project Keys ────────────────────────────────────── */}
      <SetupSection
        stepNumber={1}
        title="Get Your Supabase Project URL & Keys"
        subtitle="Find your API credentials in the Supabase dashboard"
        icon={Key}
        iconColor="text-amber-600"
        iconBg="bg-amber-50"
        defaultOpen={true}
      >
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-[12px] text-amber-800" style={{ lineHeight: 1.6 }}>
              <p style={{ fontWeight: 500 }}>Where to find your credentials:</p>
              <ol className="mt-1.5 space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noopener" className="underline" style={{ fontWeight: 500 }}>supabase.com/dashboard</a></li>
                <li>Select your TechLearn project</li>
                <li>Click <strong>Settings</strong> (gear icon) in the left sidebar</li>
                <li>Click <strong>API</strong> under "Configuration"</li>
                <li>Copy the <strong>Project URL</strong> and <strong>anon (public)</strong> key</li>
              </ol>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-secondary/40 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-blue-500" />
                <span className="text-[13px] text-foreground" style={{ fontWeight: 600 }}>Project URL</span>
              </div>
              <code className="text-[12px] text-muted-foreground block" style={{ fontFamily: "monospace" }}>
                https://your-project-id.supabase.co
              </code>
              <p className="text-[11px] text-muted-foreground/70 mt-2">
                Used as <code className="px-1 py-0.5 rounded bg-white text-[10px]" style={{ fontFamily: "monospace" }}>VITE_SUPABASE_URL</code>
              </p>
            </div>
            <div className="bg-secondary/40 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Key className="w-4 h-4 text-emerald-500" />
                <span className="text-[13px] text-foreground" style={{ fontWeight: 600 }}>Anon / Public Key</span>
              </div>
              <code className="text-[12px] text-muted-foreground block truncate" style={{ fontFamily: "monospace" }}>
                eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
              </code>
              <p className="text-[11px] text-muted-foreground/70 mt-2">
                Used as <code className="px-1 py-0.5 rounded bg-white text-[10px]" style={{ fontFamily: "monospace" }}>VITE_SUPABASE_ANON_KEY</code>
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-red-800" style={{ lineHeight: 1.6 }}>
              <strong>Never use the <code className="px-1 py-0.5 rounded bg-red-100 text-[11px]" style={{ fontFamily: "monospace" }}>service_role</code> key in the frontend.</strong>{" "}
              The <code className="px-1 py-0.5 rounded bg-red-100 text-[11px]" style={{ fontFamily: "monospace" }}>service_role</code> key bypasses RLS and should only be used in your Express backend server.
              The frontend uses the <code className="px-1 py-0.5 rounded bg-red-100 text-[11px]" style={{ fontFamily: "monospace" }}>anon</code> key with RLS policies for security.
            </p>
          </div>
        </div>
      </SetupSection>

      {/* ─── STEP 2: SQL Schema ──────────────────────────────────────────── */}
      <SetupSection
        stepNumber={2}
        title="Create Database Tables"
        subtitle="Run this SQL in the Supabase SQL Editor to create all required tables"
        icon={Database}
        iconColor="text-blue-600"
        iconBg="bg-blue-50"
      >
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-blue-800" style={{ lineHeight: 1.6 }}>
            In your Supabase dashboard, go to <strong>SQL Editor</strong> (left sidebar), click <strong>New query</strong>,
            paste this entire SQL block, and click <strong>Run</strong>. This creates all 6 tables, indexes, and the activity log.
          </p>
        </div>

        <CodeBlock
          language="sql"
          filename="Supabase SQL Editor - Step 2: Schema"
          code={`-- =====================================================
-- TechLearn LMS Database Schema
-- Run this FIRST in your Supabase SQL Editor
-- =====================================================

-- ═══ USERS ═══
-- Stores all users: admin, moderator, trainer, student
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT,                    -- bcrypt hash (NULL for Google OAuth users)
  role        TEXT NOT NULL CHECK (role IN ('admin','moderator','trainer','student')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ COURSES ═══
CREATE TABLE IF NOT EXISTS courses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  thumbnail   TEXT,                    -- URL or R2 key
  trainer_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  category    TEXT,
  duration    TEXT,                    -- e.g. "40 hours"
  status      TEXT DEFAULT 'draft' CHECK (status IN ('active','draft','archived')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ MODULES ═══
CREATE TABLE IF NOT EXISTS modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ LESSONS ═══
CREATE TABLE IF NOT EXISTS lessons (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id   UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  duration    TEXT,                    -- e.g. "25 min"
  type        TEXT DEFAULT 'video' CHECK (type IN ('video','quiz','assignment')),
  video_key   TEXT,                    -- Cloudflare R2 object key
  sort_order  INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ ENROLLMENTS ═══
CREATE TABLE IF NOT EXISTS enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, course_id)
);

-- ═══ LESSON PROGRESS ═══
CREATE TABLE IF NOT EXISTS lesson_progress (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id    UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed    BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  UNIQUE(student_id, lesson_id)
);

-- ═══ ACTIVITY LOG ═══
CREATE TABLE IF NOT EXISTS activities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name   TEXT NOT NULL,
  action      TEXT NOT NULL,
  target      TEXT NOT NULL,
  type        TEXT CHECK (type IN ('enrollment','completion','upload','creation','deletion')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ═══ INDEXES ═══
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_courses_trainer ON courses(trainer_id);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_modules_course ON modules(course_id);
CREATE INDEX IF NOT EXISTS idx_modules_sort ON modules(course_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_lessons_sort ON lessons(module_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_progress_student ON lesson_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_progress_lesson ON lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_activities_created ON activities(created_at DESC);

-- ═══ UPDATED_AT TRIGGER ═══
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER courses_updated_at
  BEFORE UPDATE ON courses FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();`}
        />

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-emerald-800" style={{ lineHeight: 1.6 }}>
            After running, go to <strong>Table Editor</strong> in the sidebar to verify all 7 tables appear:
            {" "}<code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>users</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>courses</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>modules</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>lessons</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>enrollments</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>lesson_progress</code>,{" "}
            <code className="px-1 py-0.5 rounded bg-emerald-100 text-[11px]" style={{ fontFamily: "monospace" }}>activities</code>.
          </p>
        </div>
      </SetupSection>

      {/* ─── STEP 3: Row Level Security ──────────────────────────────────── */}
      <SetupSection
        stepNumber={3}
        title="Enable Row Level Security (RLS)"
        subtitle="Secure your tables with policies so the anon key can only access permitted data"
        icon={Lock}
        iconColor="text-red-600"
        iconBg="bg-red-50"
      >
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-red-800" style={{ lineHeight: 1.6 }}>
            <strong>Critical:</strong> Without RLS, anyone with your anon key can read/write all data.
            Run this SQL to enable RLS and create appropriate policies. For now, these policies allow
            authenticated users to read data and role-specific writes. You can tighten them later.
          </p>
        </div>

        <CodeBlock
          language="sql"
          filename="Supabase SQL Editor - Step 3: RLS Policies"
          code={`-- =====================================================
-- Row Level Security Policies
-- Run this AFTER the schema (Step 2)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- ═══ USERS POLICIES ═══
-- All authenticated users can read user profiles
CREATE POLICY "Users: read all profiles"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users: update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

-- Admin/moderator can insert users
CREATE POLICY "Users: admin insert"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator')
    )
  );

-- ═══ COURSES POLICIES ═══
-- Anyone (including anon) can read published courses
CREATE POLICY "Courses: read all"
  ON courses FOR SELECT
  TO authenticated
  USING (true);

-- Admin/moderator/trainer can create courses
CREATE POLICY "Courses: create"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator', 'trainer')
    )
  );

-- Admin/moderator can update any course; trainer can update their own
CREATE POLICY "Courses: update"
  ON courses FOR UPDATE
  TO authenticated
  USING (
    trainer_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator')
    )
  );

-- Only admin can delete courses
CREATE POLICY "Courses: admin delete"
  ON courses FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ═══ MODULES POLICIES ═══
CREATE POLICY "Modules: read" ON modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Modules: create"
  ON modules FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses c
      JOIN users u ON u.id = auth.uid()
      WHERE c.id = modules.course_id
        AND (c.trainer_id = auth.uid() OR u.role IN ('admin', 'moderator'))
    )
  );
CREATE POLICY "Modules: update" ON modules FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = course_id AND (c.trainer_id = auth.uid())
    ) OR EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator')
    )
  );

-- ═══ LESSONS POLICIES ═══
CREATE POLICY "Lessons: read" ON lessons FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lessons: create"
  ON lessons FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM modules m
      JOIN courses c ON c.id = m.course_id
      WHERE m.id = lessons.module_id
        AND (c.trainer_id = auth.uid())
    ) OR EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator')
    )
  );

-- ═══ ENROLLMENTS POLICIES ═══
CREATE POLICY "Enrollments: read" ON enrollments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enrollments: create"
  ON enrollments FOR INSERT TO authenticated
  WITH CHECK (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator')
    )
  );

-- ═══ LESSON PROGRESS POLICIES ═══
CREATE POLICY "Progress: students read own"
  ON lesson_progress FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator', 'trainer')
  ));

CREATE POLICY "Progress: students update own"
  ON lesson_progress FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Progress: students update"
  ON lesson_progress FOR UPDATE TO authenticated
  USING (student_id = auth.uid());

-- ═══ ACTIVITIES POLICIES ═══
CREATE POLICY "Activities: read" ON activities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Activities: insert" ON activities FOR INSERT TO authenticated WITH CHECK (true);`}
        />

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground" style={{ fontWeight: 500 }}>Role permissions summary:</p>
          <div className="mt-2 space-y-1.5">
            {[
              { role: "Admin", color: "bg-primary text-white", perms: "Full CRUD on all tables, can delete courses and manage users" },
              { role: "Moderator", color: "bg-amber-500 text-white", perms: "Can create/update courses, assign trainers, enroll students. Cannot delete courses" },
              { role: "Trainer", color: "bg-indigo-500 text-white", perms: "Can update own assigned courses, add modules/lessons, upload videos" },
              { role: "Student", color: "bg-emerald-500 text-white", perms: "Can read enrolled courses, track own progress, self-enroll" },
            ].map((r) => (
              <div key={r.role} className="flex items-start gap-2 text-[12px]">
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${r.color} flex-shrink-0 mt-0.5`} style={{ fontWeight: 600 }}>
                  {r.role}
                </span>
                <span className="text-muted-foreground" style={{ lineHeight: 1.5 }}>{r.perms}</span>
              </div>
            ))}
          </div>
        </div>
      </SetupSection>

      {/* ─── STEP 4: Google OAuth ─────────────────────────────────────────── */}
      <SetupSection
        stepNumber={4}
        title="Configure Google Sign-In (OAuth)"
        subtitle="Set up Google authentication for Moderator, Trainer, and Student login"
        icon={Users}
        iconColor="text-blue-600"
        iconBg="bg-blue-50"
      >
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-blue-800" style={{ lineHeight: 1.6 }}>
            TechLearn uses Google Sign-In for Moderator, Trainer, and Student roles.
            Admin keeps standard email/password login. You need a Google Cloud project
            with OAuth 2.0 credentials.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-[13px] text-foreground mb-2" style={{ fontWeight: 600 }}>Part A: Google Cloud Console</p>
            <div className="bg-secondary/40 rounded-lg p-4 space-y-2 text-[12px] text-muted-foreground" style={{ lineHeight: 1.7 }}>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>1</span>
                <span>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener" className="text-primary underline" style={{ fontWeight: 500 }}>Google Cloud Console {'>'} APIs & Services {'>'} Credentials</a></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>2</span>
                <span>Click <strong>Create Credentials {'>'} OAuth 2.0 Client ID</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>3</span>
                <span>Application type: <strong>Web application</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>4</span>
                <span>Add Authorized redirect URI (get this from Supabase - see Part B)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>5</span>
                <span>Copy the <strong>Client ID</strong> and <strong>Client Secret</strong></span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[13px] text-foreground mb-2" style={{ fontWeight: 600 }}>Part B: Supabase Dashboard</p>
            <div className="bg-secondary/40 rounded-lg p-4 space-y-2 text-[12px] text-muted-foreground" style={{ lineHeight: 1.7 }}>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>1</span>
                <span>Go to <strong>Authentication {'>'} Providers</strong> in your Supabase dashboard</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>2</span>
                <span>Find <strong>Google</strong> and click to expand. Toggle it <strong>ON</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>3</span>
                <span>Paste your Google <strong>Client ID</strong> and <strong>Client Secret</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>4</span>
                <span>Copy the <strong>Callback URL</strong> shown (it looks like <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>https://your-project.supabase.co/auth/v1/callback</code>)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>5</span>
                <span>Go back to Google Cloud Console and add this Callback URL as an <strong>Authorized redirect URI</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>6</span>
                <span>Click <strong>Save</strong> in both Google Cloud and Supabase</span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[13px] text-foreground mb-2" style={{ fontWeight: 600 }}>Part C: Redirect URL Configuration</p>
            <div className="bg-secondary/40 rounded-lg p-4 space-y-2 text-[12px] text-muted-foreground" style={{ lineHeight: 1.7 }}>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>1</span>
                <span>In Supabase, go to <strong>Authentication {'>'} URL Configuration</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>2</span>
                <span>Set <strong>Site URL</strong> to your frontend URL (e.g. <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>http://localhost:5173</code> for dev)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>3</span>
                <span>Add <strong>Redirect URLs</strong>: <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>http://localhost:5173/dashboard</code> and your production URL</span>
              </div>
            </div>
          </div>

          <CodeBlock
            language="typescript"
            filename="Frontend: Google Sign-In (already in auth-context.tsx)"
            code={`import { supabase } from "../config/supabase";

// Google Sign-In for Moderator/Trainer/Student
async function loginWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: \`\${window.location.origin}/dashboard\`,
    },
  });
  if (error) console.error("Google login failed:", error.message);
}

// Email/Password login for Admin
async function loginWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) return { success: false, error: error.message };
  return { success: true, user: data.user };
}

// Listen for auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session?.user) {
    // Fetch user profile from your 'users' table
    // Redirect to dashboard
  }
  if (event === "SIGNED_OUT") {
    // Redirect to login
  }
});`}
          />
        </div>
      </SetupSection>

      {/* ─── STEP 5: Seed Data ───────────────────────────────────────────── */}
      <SetupSection
        stepNumber={5}
        title="Seed Initial Data"
        subtitle="Populate the database with default admin user, sample trainers, students, and courses"
        icon={Database}
        iconColor="text-violet-600"
        iconBg="bg-violet-50"
      >
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-amber-800" style={{ lineHeight: 1.6 }}>
            <strong>Important:</strong> For the Admin user, you must create a Supabase Auth user first.
            Go to <strong>Authentication {'>'} Users {'>'} Add user {'>'} Create new user</strong>,
            enter <code className="px-1 py-0.5 rounded bg-amber-100 text-[11px]" style={{ fontFamily: "monospace" }}>admin@techlearn.edu</code> and a password.
            Copy the generated UUID, then use it in the seed SQL below.
          </p>
        </div>

        <CodeBlock
          language="sql"
          filename="Supabase SQL Editor - Step 5: Seed Data"
          code={`-- =====================================================
-- Seed Data for TechLearn LMS
-- IMPORTANT: Replace 'ADMIN_UUID_HERE' with the actual
-- UUID from Supabase Auth > Users after creating the admin
-- =====================================================

-- ═══ ADMIN USER ═══
-- First create this user in Authentication > Users,
-- then paste the UUID here:
INSERT INTO users (id, name, email, role) VALUES
  ('ADMIN_UUID_HERE', 'Admin User', 'admin@techlearn.edu', 'admin');

-- ═══ SAMPLE MODERATOR ═══
-- (Will use Google Sign-In, so no password needed)
INSERT INTO users (name, email, role) VALUES
  ('Neha Gupta', 'neha@techlearn.edu', 'moderator');

-- ═══ SAMPLE TRAINERS ═══
INSERT INTO users (name, email, role) VALUES
  ('Dr. Rajesh Kumar', 'rajesh@techlearn.edu', 'trainer'),
  ('Prof. Sarah Chen', 'sarah@techlearn.edu', 'trainer');

-- ═══ SAMPLE STUDENTS ═══
INSERT INTO users (name, email, role) VALUES
  ('Amit Sharma', 'amit@techlearn.edu', 'student'),
  ('Priya Patel', 'priya@techlearn.edu', 'student');

-- ═══ SAMPLE COURSES ═══
-- Get trainer UUIDs first
DO $$
DECLARE
  rajesh_id UUID;
  sarah_id  UUID;
  amit_id   UUID;
  priya_id  UUID;
  c1_id     UUID;
  c2_id     UUID;
  c3_id     UUID;
  c4_id     UUID;
  m1_id     UUID;
  m2_id     UUID;
  m3_id     UUID;
  m4_id     UUID;
BEGIN
  SELECT id INTO rajesh_id FROM users WHERE email = 'rajesh@techlearn.edu';
  SELECT id INTO sarah_id  FROM users WHERE email = 'sarah@techlearn.edu';
  SELECT id INTO amit_id   FROM users WHERE email = 'amit@techlearn.edu';
  SELECT id INTO priya_id  FROM users WHERE email = 'priya@techlearn.edu';

  -- Courses
  INSERT INTO courses (id, title, description, trainer_id, category, duration, status)
  VALUES (gen_random_uuid(), 'Advanced Python Programming',
    'Master Python with advanced concepts including OOP, decorators, generators.',
    rajesh_id, 'Computer Science', '40 hours', 'active')
  RETURNING id INTO c1_id;

  INSERT INTO courses (id, title, description, trainer_id, category, duration, status)
  VALUES (gen_random_uuid(), 'Embedded Systems & IoT',
    'Learn embedded systems design with microcontrollers and IoT protocols.',
    sarah_id, 'Electronics', '36 hours', 'active')
  RETURNING id INTO c2_id;

  INSERT INTO courses (id, title, description, trainer_id, category, duration, status)
  VALUES (gen_random_uuid(), 'Data Science for Engineers',
    'Apply data science techniques to engineering problems.',
    rajesh_id, 'Data Science', '48 hours', 'active')
  RETURNING id INTO c3_id;

  INSERT INTO courses (id, title, description, trainer_id, category, duration, status)
  VALUES (gen_random_uuid(), 'CAD & 3D Modeling',
    'Professional CAD skills for mechanical design and prototyping.',
    sarah_id, 'Mechanical', '28 hours', 'active')
  RETURNING id INTO c4_id;

  -- Modules for Python course
  INSERT INTO modules (id, course_id, title, sort_order)
  VALUES (gen_random_uuid(), c1_id, 'Module 1: Python Fundamentals Review', 1)
  RETURNING id INTO m1_id;

  INSERT INTO modules (id, course_id, title, sort_order)
  VALUES (gen_random_uuid(), c1_id, 'Module 2: Object-Oriented Programming', 2)
  RETURNING id INTO m2_id;

  -- Modules for IoT course
  INSERT INTO modules (id, course_id, title, sort_order)
  VALUES (gen_random_uuid(), c2_id, 'Module 1: Microcontroller Basics', 1)
  RETURNING id INTO m3_id;

  -- Modules for CAD course
  INSERT INTO modules (id, course_id, title, sort_order)
  VALUES (gen_random_uuid(), c4_id, 'Module 1: 2D Drafting', 1)
  RETURNING id INTO m4_id;

  -- Lessons for Python Module 1
  INSERT INTO lessons (module_id, title, duration, type, sort_order) VALUES
    (m1_id, 'Variables & Data Types', '25 min', 'video', 1),
    (m1_id, 'Control Flow & Loops', '30 min', 'video', 2),
    (m1_id, 'Functions & Scope', '35 min', 'video', 3),
    (m1_id, 'Module 1 Quiz', '15 min', 'quiz', 4);

  -- Lessons for Python Module 2
  INSERT INTO lessons (module_id, title, duration, type, sort_order) VALUES
    (m2_id, 'Classes & Objects', '40 min', 'video', 1),
    (m2_id, 'Inheritance & Polymorphism', '45 min', 'video', 2),
    (m2_id, 'Design Patterns', '50 min', 'video', 3),
    (m2_id, 'OOP Assignment', '60 min', 'assignment', 4);

  -- Lessons for IoT Module 1
  INSERT INTO lessons (module_id, title, duration, type, sort_order) VALUES
    (m3_id, 'Introduction to Arduino', '30 min', 'video', 1),
    (m3_id, 'Digital I/O', '25 min', 'video', 2),
    (m3_id, 'Analog Sensors', '35 min', 'video', 3);

  -- Lessons for CAD Module 1
  INSERT INTO lessons (module_id, title, duration, type, sort_order) VALUES
    (m4_id, 'Interface & Tools', '30 min', 'video', 1),
    (m4_id, 'Dimensioning', '25 min', 'video', 2);

  -- Enrollments
  INSERT INTO enrollments (student_id, course_id) VALUES
    (amit_id, c1_id),
    (priya_id, c4_id);

  -- Sample Activities
  INSERT INTO activities (user_name, action, target, type) VALUES
    ('Amit Sharma', 'enrolled in', 'Advanced Python Programming', 'enrollment'),
    ('Dr. Rajesh Kumar', 'uploaded lecture to', 'Data Science for Engineers', 'upload'),
    ('Priya Patel', 'completed', 'Module 1: Python Fundamentals', 'completion'),
    ('Prof. Sarah Chen', 'created course', 'Cloud Infrastructure & DevOps', 'creation');
END $$;`}
        />
      </SetupSection>

      {/* ─── STEP 6: Environment Variables ────────────────────────────────── */}
      <SetupSection
        stepNumber={6}
        title="Configure Environment Variables"
        subtitle="Add your Supabase credentials to the frontend project"
        icon={Zap}
        iconColor="text-violet-600"
        iconBg="bg-violet-50"
      >
        <p className="text-muted-foreground text-[13px]" style={{ lineHeight: 1.6 }}>
          Create a <code className="px-1 py-0.5 rounded bg-secondary text-[12px]" style={{ fontFamily: "monospace" }}>.env.local</code> file
          in your project root (same level as <code className="px-1 py-0.5 rounded bg-secondary text-[12px]" style={{ fontFamily: "monospace" }}>package.json</code>).
          This file is automatically ignored by Git.
        </p>

        <CodeBlock
          language="bash"
          filename=".env.local (project root)"
          code={`# ── Supabase (Frontend) ──────────────────────
# Get these from: Supabase Dashboard > Settings > API
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-here

# ── Express Backend API ─────────────────────
# For local development:
VITE_API_URL=http://localhost:4000/api

# For production (uncomment and set your API domain):
# VITE_API_URL=https://api.techlearn.edu/api`}
        />

        <CodeBlock
          language="bash"
          filename="techlearn-backend/.env (Express server)"
          code={`# ── Server ────────────────────────────────────
PORT=4000
JWT_SECRET=generate-a-32-char-secret-here

# ── Frontend URL (for CORS) ──────────────────
FRONTEND_URL=http://localhost:5173

# ── Supabase (Backend uses SERVICE key) ──────
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-service-key-here

# ── Cloudflare R2 ────────────────────────────
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=techlearn-videos

# ── Cloudflare CDN ───────────────────────────
CF_CDN_DOMAIN=cdn.techlearn.edu
CF_SIGNED_URL_KEY=your-url-signing-secret`}
        />

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <p className="text-[13px] text-emerald-800" style={{ fontWeight: 600 }}>After configuration checklist</p>
          </div>
          <div className="space-y-2 text-[12px] text-emerald-700" style={{ lineHeight: 1.6 }}>
            {[
              "Restart your dev server (Ctrl+C then npm run dev)",
              "Click 'Test Connection' at the top of this page",
              "Verify green 'Connected' status appears",
              "Try logging in with admin@techlearn.edu",
              "Verify mock data appears in the dashboard",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-4 h-4 rounded border border-emerald-300 flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground" style={{ fontWeight: 500 }}>Key difference: anon key vs service_role key</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Eye className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[12px] text-foreground" style={{ fontWeight: 600 }}>anon (public) key</span>
              </div>
              <p className="text-[11px] text-muted-foreground" style={{ lineHeight: 1.5 }}>
                Safe for frontend. Respects RLS policies. Used in browser. Cannot bypass security.
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-3.5 h-3.5 text-red-500" />
                <span className="text-[12px] text-foreground" style={{ fontWeight: 600 }}>service_role key</span>
              </div>
              <p className="text-[11px] text-muted-foreground" style={{ lineHeight: 1.5 }}>
                Backend only. Bypasses all RLS. Never expose in frontend code. Full database access.
              </p>
            </div>
          </div>
        </div>
      </SetupSection>

      {/* Footer */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-3" style={{ fontWeight: 600 }}>
          What's Next?
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              title: "Build Express Backend",
              desc: "Follow the Backend Setup Guide tab to create the Express.js API server",
              color: "bg-emerald-50 border-emerald-200",
              iconColor: "text-emerald-600",
            },
            {
              title: "Configure Cloudflare R2",
              desc: "Set up object storage for video uploads and CDN-based streaming",
              color: "bg-orange-50 border-orange-200",
              iconColor: "text-orange-600",
            },
            {
              title: "Deploy to Production",
              desc: "Deploy frontend on Vercel, backend on Railway/Render, and configure production env vars",
              color: "bg-violet-50 border-violet-200",
              iconColor: "text-violet-600",
            },
          ].map((item) => (
            <div key={item.title} className={`rounded-lg border p-4 ${item.color}`}>
              <h4 className={`text-[13px] ${item.iconColor} mb-1`} style={{ fontWeight: 600 }}>{item.title}</h4>
              <p className="text-[12px] text-muted-foreground" style={{ lineHeight: 1.5 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}