import { useState } from "react";
import {
  Copy, Check, ChevronDown, ChevronRight, ExternalLink,
  HardDrive, Globe, Shield, FileCode, ArrowRight, Info,
  Key, Settings, Folder, Play, Upload, Lock,
  AlertTriangle, Zap, CheckCircle2, UploadCloud, Monitor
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

// ── Checklist Item ──────────────────────────────────────────────────────────

function ChecklistItem({ label, detail }: { label: string; detail?: string }) {
  const [checked, setChecked] = useState(false);
  return (
    <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setChecked(!checked)}>
      <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
        checked ? "bg-emerald-500 text-white" : "border-2 border-border group-hover:border-primary/40"
      }`}>
        {checked && <Check className="w-3 h-3" />}
      </div>
      <div>
        <span className={`text-[13px] transition-colors ${checked ? "text-muted-foreground line-through" : "text-foreground"}`} style={{ fontWeight: 500 }}>
          {label}
        </span>
        {detail && (
          <p className="text-[11px] text-muted-foreground mt-0.5">{detail}</p>
        )}
      </div>
    </label>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────

export function R2StorageGuide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-600 rounded-[12px] p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <HardDrive className="w-6 h-6" />
              <h2 className="text-[20px]" style={{ fontWeight: 700 }}>
                Cloudflare R2 Storage Setup
              </h2>
            </div>
            <p className="text-white/80 text-[13px] max-w-2xl" style={{ lineHeight: 1.6 }}>
              Complete guide to set up Cloudflare R2 as your video storage backend for TechLearn.
              R2 provides S3-compatible object storage with zero egress fees, integrated CDN,
              and signed-URL access control for secure video streaming.
            </p>
          </div>
          <a
            href="https://dash.cloudflare.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12px] transition-colors flex-shrink-0"
            style={{ fontWeight: 500 }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Cloudflare Dashboard
          </a>
        </div>

        {/* Architecture Flow */}
        <div className="mt-5 flex items-center gap-2 text-[11px] overflow-x-auto pb-1">
          {[
            { label: "Trainer Browser", color: "bg-blue-400/30", icon: Monitor },
            { label: "Express API", color: "bg-emerald-400/30", icon: Zap },
            { label: "Cloudflare R2", color: "bg-orange-400/30", icon: HardDrive },
            { label: "Cloudflare CDN", color: "bg-violet-400/30", icon: Globe },
            { label: "Student Browser", color: "bg-blue-400/30", icon: Play },
          ].map((item, i, arr) => (
            <div key={item.label} className="flex items-center gap-2 flex-shrink-0">
              <span className={`px-2.5 py-1 rounded-md ${item.color} text-white flex items-center gap-1.5`} style={{ fontWeight: 500 }}>
                <item.icon className="w-3 h-3" />
                {item.label}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-white/40" />}
            </div>
          ))}
        </div>
      </div>

      {/* Why R2? */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>Why Cloudflare R2 for TechLearn?</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              icon: HardDrive,
              color: "text-orange-600",
              bg: "bg-orange-50",
              title: "Zero Egress Fees",
              desc: "Unlike AWS S3, R2 charges $0 for data transfer out. Critical for video streaming at scale.",
            },
            {
              icon: Globe,
              color: "text-violet-600",
              bg: "bg-violet-50",
              title: "Built-in CDN",
              desc: "Cloudflare's global edge network caches videos at 300+ locations. No separate CDN setup needed.",
            },
            {
              icon: Shield,
              color: "text-indigo-600",
              bg: "bg-indigo-50",
              title: "Signed URL Security",
              desc: "Time-limited, HMAC-signed URLs ensure only authenticated students can stream course videos.",
            },
          ].map((item) => (
            <div key={item.title} className="p-4 rounded-lg bg-secondary/30 border border-border">
              <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center mb-3`}>
                <item.icon className={`w-4.5 h-4.5 ${item.color}`} />
              </div>
              <p className="text-[13px] text-foreground mb-1" style={{ fontWeight: 600 }}>{item.title}</p>
              <p className="text-[12px] text-muted-foreground" style={{ lineHeight: 1.5 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ─── STEP 1: Create Cloudflare Account & R2 Bucket ───────────────── */}
      <GuideSection
        stepNumber={1}
        title="Create R2 Bucket"
        subtitle="Set up your Cloudflare account and create the techlearn-videos bucket"
        icon={Folder}
        iconColor="text-orange-600"
        iconBg="bg-orange-50"
        defaultOpen={true}
      >
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-orange-800" style={{ lineHeight: 1.6 }}>
            R2 offers 10 GB of free storage and 10 million Class A operations/month.
            For TechLearn, this is enough for initial development and testing.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>Follow these steps in the Cloudflare Dashboard:</p>
          <div className="space-y-3">
            {[
              {
                step: "1",
                title: "Sign up / Log in to Cloudflare",
                detail: "Go to dash.cloudflare.com and create a free account if you don't have one.",
              },
              {
                step: "2",
                title: "Navigate to R2 Object Storage",
                detail: "In the left sidebar, click 'R2 Object Storage'. You may need to add a payment method to activate R2 (free tier available).",
              },
              {
                step: "3",
                title: "Create a new bucket",
                detail: "Click 'Create bucket' and name it 'techlearn-videos'. Choose 'Automatic' for the location hint.",
              },
              {
                step: "4",
                title: "Create the lectures/ prefix",
                detail: "Inside the bucket, click 'Create folder' and name it 'lectures'. This is where video files will be stored.",
              },
              {
                step: "5",
                title: "Note your Account ID",
                detail: "Go to your Cloudflare account overview. Your Account ID is shown on the right sidebar. You'll need this for the API.",
              },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[11px] flex-shrink-0" style={{ fontWeight: 700 }}>
                  {item.step}
                </span>
                <div>
                  <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{item.title}</p>
                  <p className="text-[12px] text-muted-foreground mt-0.5" style={{ lineHeight: 1.5 }}>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground mb-2" style={{ fontWeight: 500 }}>Expected bucket structure:</p>
          <CodeBlock
            language="text"
            filename="R2 Bucket Structure"
            code={`techlearn-videos/
  lectures/
    1672531200000-intro-to-python.mp4
    1672617600000-oop-fundamentals.mp4
    1672704000000-data-structures.webm
  thumbnails/
    1672531200000-intro-to-python.jpg
    1672617600000-oop-fundamentals.jpg
  transcoded/
    360p/
    480p/
    720p/
    1080p/`}
          />
        </div>
      </GuideSection>

      {/* ─── STEP 2: Generate R2 API Tokens ──────────────────────────────── */}
      <GuideSection
        stepNumber={2}
        title="Generate R2 API Tokens"
        subtitle="Create S3-compatible API credentials for your Express backend"
        icon={Key}
        iconColor="text-amber-600"
        iconBg="bg-amber-50"
      >
        <div className="space-y-3">
          <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>
            R2 uses S3-compatible authentication. You need to generate API tokens:
          </p>

          <div className="space-y-3">
            {[
              {
                step: "1",
                title: 'Go to R2 > "Manage R2 API Tokens"',
                detail: "In the R2 overview page, click the 'Manage R2 API Tokens' button on the right side.",
              },
              {
                step: "2",
                title: "Create a new API token",
                detail: "Click 'Create API token'. Name it 'techlearn-backend'.",
              },
              {
                step: "3",
                title: "Set permissions",
                detail: "Select 'Object Read & Write' permission. Under 'Specify bucket(s)', select 'Apply to specific buckets only' and choose 'techlearn-videos'.",
              },
              {
                step: "4",
                title: "Copy your credentials",
                detail: "After creating the token, you'll see your Access Key ID, Secret Access Key, and the S3 endpoint URL. Save these securely - the Secret Key is shown only once!",
              },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-[11px] flex-shrink-0" style={{ fontWeight: 700 }}>
                  {item.step}
                </span>
                <div>
                  <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{item.title}</p>
                  <p className="text-[12px] text-muted-foreground mt-0.5" style={{ lineHeight: 1.5 }}>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] text-amber-900" style={{ fontWeight: 500 }}>Security Warning</p>
            <p className="text-[12px] text-amber-700 mt-0.5" style={{ lineHeight: 1.6 }}>
              Never commit API tokens to your repository. Store them in environment variables only.
              The Secret Access Key is shown <strong>only once</strong> during creation. If you lose it, you'll need to generate a new token.
            </p>
          </div>
        </div>

        <CodeBlock
          language="bash"
          filename=".env (Backend)"
          code={`# ── Cloudflare R2 Credentials ─────────────────────────
# Found in: Cloudflare Dashboard > R2 > Manage R2 API Tokens

R2_ACCOUNT_ID=your_cloudflare_account_id       # Account overview page
R2_ACCESS_KEY_ID=your_r2_access_key_id         # From API token creation
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key # Shown once! Save securely
R2_BUCKET_NAME=techlearn-videos                # The bucket you created`}
        />
      </GuideSection>

      {/* ─── STEP 3: Configure R2 Client in Express ──────────────────────── */}
      <GuideSection
        stepNumber={3}
        title="Configure R2 Client in Express"
        subtitle="Set up the AWS S3 SDK to connect to Cloudflare R2"
        icon={Settings}
        iconColor="text-blue-600"
        iconBg="bg-blue-50"
      >
        <p className="text-muted-foreground text-[13px]" style={{ lineHeight: 1.6 }}>
          R2 is S3-compatible, so we use the official AWS SDK. Install the required packages first:
        </p>

        <CodeBlock
          language="bash"
          filename="Terminal"
          code={`# Install AWS S3 SDK for R2 compatibility
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner`}
        />

        <CodeBlock
          language="typescript"
          filename="src/config/r2.ts"
          code={`import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 Client
 * 
 * R2 is S3-compatible, so we use the standard AWS SDK.
 * The endpoint is: https://<ACCOUNT_ID>.r2.cloudflarestorage.com
 */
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

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-blue-800" style={{ lineHeight: 1.6 }}>
            The <code className="px-1 py-0.5 rounded bg-blue-100 text-[11px]" style={{ fontFamily: "monospace" }}>region: "auto"</code> setting
            tells the SDK to use R2's automatic region selection. This is required for R2 and different from standard AWS S3 regions.
          </p>
        </div>
      </GuideSection>

      {/* ─── STEP 4: Upload Route (Pre-signed URLs) ──────────────────────── */}
      <GuideSection
        stepNumber={4}
        title="Create Upload Route (Pre-signed URLs)"
        subtitle="Express endpoint that generates temporary upload URLs for trainers"
        icon={Upload}
        iconColor="text-emerald-600"
        iconBg="bg-emerald-50"
      >
        <div className="bg-secondary/40 rounded-lg p-4 space-y-3 mb-2">
          <p className="text-[12px] text-foreground" style={{ fontWeight: 500 }}>How pre-signed uploads work:</p>
          <div className="space-y-2 text-[12px] text-muted-foreground" style={{ lineHeight: 1.6 }}>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>1</span>
              <span>Trainer's browser calls <code className="px-1 py-0.5 rounded bg-white text-[11px]" style={{ fontFamily: "monospace" }}>POST /api/videos/upload-url</code> with filename and content type</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>2</span>
              <span>Express generates a pre-signed PUT URL valid for 30 minutes and returns it with the R2 object key</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>3</span>
              <span>Browser uploads the video <strong>directly to R2</strong> via XHR PUT — the file never touches your Express server</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5" style={{ fontWeight: 600 }}>4</span>
              <span>R2 stores the file and Cloudflare CDN automatically caches it at edge locations</span>
            </div>
          </div>
        </div>

        <CodeBlock
          language="typescript"
          filename="src/routes/video.routes.ts"
          code={`import { Router } from "express";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
import { r2Client, R2_BUCKET, CDN_DOMAIN, SIGNED_URL_SECRET } from "../config/r2";
import { authMiddleware, requireRole } from "../middleware/auth";
import { supabase } from "../config/database";

const router = Router();

// ── POST /api/videos/upload-url ─────────────────────────────────────────
// Trainer requests a pre-signed URL to upload directly to R2
router.post(
  "/upload-url",
  authMiddleware,
  requireRole("trainer", "admin"),
  async (req, res) => {
    try {
      const { filename, contentType } = req.body;

      if (!filename || !contentType) {
        return res.status(400).json({ error: "filename and contentType required" });
      }

      // Sanitize filename and create a unique key
      const sanitized = filename
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .toLowerCase();
      const key = \`lectures/\${Date.now()}-\${sanitized}\`;

      // Generate pre-signed PUT URL (valid for 30 minutes)
      const command = new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        ContentType: contentType,
      });

      const uploadUrl = await getSignedUrl(r2Client, command, {
        expiresIn: 1800, // 30 minutes
      });

      res.json({ uploadUrl, key });
    } catch (err) {
      console.error("Failed to generate upload URL:", err);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  }
);

// ── GET /api/videos/:key/stream ─────────────────────────────────────────
// Returns a signed CDN URL for streaming (students & trainers)
router.get(
  "/:key/stream",
  authMiddleware,
  async (req, res) => {
    try {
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
    } catch (err) {
      console.error("Failed to generate stream URL:", err);
      res.status(500).json({ error: "Failed to generate stream URL" });
    }
  }
);

// ── DELETE /api/videos/:key ─────────────────────────────────────────────
// Admin can delete a video from R2
router.delete(
  "/:key",
  authMiddleware,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
      const { key } = req.params;

      await r2Client.send(
        new DeleteObjectCommand({
          Bucket: R2_BUCKET,
          Key: \`lectures/\${key}\`,
        })
      );

      res.json({ message: "Video deleted from R2" });
    } catch (err) {
      console.error("Failed to delete video:", err);
      res.status(500).json({ error: "Failed to delete video" });
    }
  }
);

export default router;`}
        />

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-emerald-800" style={{ lineHeight: 1.6 }}>
            <strong>Key benefit:</strong> Videos upload directly from the trainer's browser to R2.
            Your Express server only generates the pre-signed URL ({`<`}1 KB response), so even a
            small server can handle large video uploads without bandwidth issues.
          </p>
        </div>
      </GuideSection>

      {/* ─── STEP 5: Custom Domain & CDN ─────────────────────────────────── */}
      <GuideSection
        stepNumber={5}
        title="Set Up Custom Domain & CDN"
        subtitle="Connect a custom domain for CDN-accelerated video delivery"
        icon={Globe}
        iconColor="text-violet-600"
        iconBg="bg-violet-50"
      >
        <p className="text-muted-foreground text-[13px]" style={{ lineHeight: 1.6 }}>
          Connecting a custom domain to your R2 bucket enables Cloudflare's CDN for automatic edge caching.
          Students will stream videos from the nearest Cloudflare PoP (Point of Presence).
        </p>

        <div className="space-y-3">
          {[
            {
              step: "1",
              title: "Add your domain to Cloudflare",
              detail: "If not already on Cloudflare, add your domain (e.g., techlearn.edu) and update your nameservers. Free plan works.",
            },
            {
              step: "2",
              title: "Go to R2 > techlearn-videos > Settings",
              detail: "In the bucket settings, find the 'Custom Domains' section.",
            },
            {
              step: "3",
              title: "Connect a custom domain",
              detail: "Click 'Connect Domain' and enter your CDN subdomain (e.g., cdn.techlearn.edu). Cloudflare will auto-configure the DNS record.",
            },
            {
              step: "4",
              title: "Enable caching",
              detail: "Under the domain settings, ensure 'Cache Everything' is enabled. Set Browser TTL to 4 hours and Edge TTL to 7 days for video content.",
            },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
              <span className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-[11px] flex-shrink-0" style={{ fontWeight: 700 }}>
                {item.step}
              </span>
              <div>
                <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{item.title}</p>
                <p className="text-[12px] text-muted-foreground mt-0.5" style={{ lineHeight: 1.5 }}>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <CodeBlock
          language="bash"
          filename=".env (Backend)"
          code={`# ── Cloudflare CDN Domain ─────────────────────────────
# This is the custom domain you connected to your R2 bucket
CF_CDN_DOMAIN=cdn.techlearn.edu`}
        />

        <div className="bg-violet-50 border border-violet-200 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-violet-800" style={{ lineHeight: 1.6 }}>
            <strong>Without a custom domain:</strong> You can still access R2 objects using the bucket's public URL
            (if public access is enabled) or via pre-signed GET URLs. However, a custom domain gives you CDN caching and branded URLs.
          </p>
        </div>
      </GuideSection>

      {/* ─── STEP 6: Signed URL Authentication ───────────────────────────── */}
      <GuideSection
        stepNumber={6}
        title="Configure Signed URL Authentication"
        subtitle="Protect video streams with time-limited HMAC-signed URLs"
        icon={Lock}
        iconColor="text-red-600"
        iconBg="bg-red-50"
      >
        <p className="text-muted-foreground text-[13px]" style={{ lineHeight: 1.6 }}>
          Signed URLs ensure that only authenticated users with valid tokens can stream videos.
          Each URL expires after a set time (1 hour in TechLearn), preventing URL sharing.
        </p>

        <div className="space-y-3">
          {[
            {
              step: "1",
              title: "Create a Cloudflare Worker (optional but recommended)",
              detail: "Go to Workers & Pages > Create application > Create Worker. This worker will validate signed tokens before serving R2 content.",
            },
            {
              step: "2",
              title: "Generate a signing secret",
              detail: "Run 'openssl rand -hex 32' in your terminal. This is your CF_SIGNED_URL_KEY. Store it in both your Express backend .env and the Cloudflare Worker environment.",
            },
            {
              step: "3",
              title: "Configure the Worker to validate tokens",
              detail: "The Worker intercepts requests to cdn.techlearn.edu, validates the HMAC token and expiry timestamp, then serves the R2 object if valid.",
            },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
              <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-[11px] flex-shrink-0" style={{ fontWeight: 700 }}>
                {item.step}
              </span>
              <div>
                <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{item.title}</p>
                <p className="text-[12px] text-muted-foreground mt-0.5" style={{ lineHeight: 1.5 }}>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <CodeBlock
          language="bash"
          filename="Terminal"
          code={`# Generate a secure signing key
openssl rand -hex 32
# Output: a1b2c3d4e5f6...  (64 characters)

# Add to your backend .env:
CF_SIGNED_URL_KEY=a1b2c3d4e5f6...`}
        />

        <CodeBlock
          language="typescript"
          filename="Cloudflare Worker — src/index.ts"
          code={`/**
 * Cloudflare Worker: Signed URL Validator
 * 
 * This Worker sits in front of R2 and validates
 * HMAC-signed URLs before serving video content.
 * 
 * Deploy with: npx wrangler deploy
 */
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);
    const token = url.searchParams.get("token");
    const exp = url.searchParams.get("exp");

    if (!token || !exp) {
      return new Response("Missing token or expiry", { status: 403 });
    }

    // Check expiry
    const now = Math.floor(Date.now() / 1000);
    if (now > parseInt(exp)) {
      return new Response("URL expired", { status: 403 });
    }

    // Validate HMAC signature
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(env.SIGNED_URL_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const pathToValidate = url.pathname;
    const data = encoder.encode(\`\${pathToValidate}\${exp}\`);
    const signature = await crypto.subtle.sign("HMAC", key, data);
    const expectedToken = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    if (token !== expectedToken) {
      return new Response("Invalid token", { status: 403 });
    }

    // Extract quality and key from path: /720p/lectures/filename.mp4
    const pathParts = pathToValidate.split("/").filter(Boolean);
    const quality = pathParts[0]; // "720p"
    const objectKey = pathParts.slice(1).join("/"); // "lectures/filename.mp4"

    // Serve from R2
    const object = await env.TECHLEARN_BUCKET.get(objectKey);
    if (!object) {
      return new Response("Video not found", { status: 404 });
    }

    return new Response(object.body, {
      headers: {
        "Content-Type": object.httpMetadata?.contentType || "video/mp4",
        "Cache-Control": "public, max-age=86400",
        "Accept-Ranges": "bytes",
      },
    });
  },
};`}
        />

        <CodeBlock
          language="toml"
          filename="wrangler.toml"
          code={`name = "techlearn-video-worker"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Bind your R2 bucket
[[r2_buckets]]
binding = "TECHLEARN_BUCKET"
bucket_name = "techlearn-videos"

# Custom domain route
routes = [
  { pattern = "cdn.techlearn.edu/*", zone_name = "techlearn.edu" }
]

[vars]
# Set via: npx wrangler secret put SIGNED_URL_SECRET
# SIGNED_URL_SECRET = "..." (set as a secret, not here)`}
        />
      </GuideSection>

      {/* ─── STEP 7: Frontend Integration ────────────────────────────────── */}
      <GuideSection
        stepNumber={7}
        title="Frontend Integration (Already Done)"
        subtitle="How the R2Upload component and VideoPlayer connect to the API"
        icon={Monitor}
        iconColor="text-blue-600"
        iconBg="bg-blue-50"
      >
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-emerald-800" style={{ lineHeight: 1.6 }}>
            <strong>Good news:</strong> Your frontend is already wired up! The components below are ready to work
            with your Express backend. No frontend changes needed when you deploy the backend.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border border-border bg-secondary/20">
            <div className="flex items-center gap-2 mb-2">
              <UploadCloud className="w-4 h-4 text-primary" />
              <p className="text-[13px] text-foreground" style={{ fontWeight: 600 }}>R2Upload Component</p>
            </div>
            <p className="text-[12px] text-muted-foreground mb-2" style={{ lineHeight: 1.5 }}>
              Used by trainers to upload lecture videos. Calls the Express API, falls back to simulation if the API is unavailable.
            </p>
            <div className="space-y-1 text-[11px]" style={{ fontFamily: "monospace" }}>
              <p className="text-blue-600">1. POST /api/videos/upload-url</p>
              <p className="text-orange-600">2. PUT {`<pre-signed-r2-url>`}</p>
              <p className="text-violet-600">3. Stores videoKey in lessons table</p>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-border bg-secondary/20">
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-primary" />
              <p className="text-[13px] text-foreground" style={{ fontWeight: 600 }}>VideoPlayer Component</p>
            </div>
            <p className="text-[12px] text-muted-foreground mb-2" style={{ lineHeight: 1.5 }}>
              Used by students to stream lectures. Requests signed CDN URLs with quality selection.
            </p>
            <div className="space-y-1 text-[11px]" style={{ fontFamily: "monospace" }}>
              <p className="text-blue-600">1. GET /api/videos/:key/stream?quality=720p</p>
              <p className="text-violet-600">2. Plays from https://cdn.techlearn.edu/...</p>
              <p className="text-emerald-600">3. Auto-refreshes signed URLs (1hr expiry)</p>
            </div>
          </div>
        </div>

        <CodeBlock
          language="typescript"
          filename="src/services/api.ts (already in your codebase)"
          code={`// These API functions are already defined and used by
// the R2Upload and VideoPlayer components:

export const videoApi = {
  // Trainer: get pre-signed upload URL
  getUploadUrl: (filename, contentType) =>
    apiRequest("/videos/upload-url", {
      method: "POST",
      body: JSON.stringify({ filename, contentType }),
    }),

  // Student: get signed streaming URL
  getStreamUrl: (videoKey, quality = "720p") =>
    apiRequest(\`/videos/\${videoKey}/stream?quality=\${quality}\`),

  // Direct upload to R2 with progress tracking
  uploadToR2: (uploadUrl, file, onProgress) => {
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
      xhr.onload = () => resolve({ success: xhr.status >= 200 && xhr.status < 300 });
      xhr.onerror = () => resolve({ success: false, error: "Upload failed" });
      xhr.send(file);
    });
  },
};`}
        />
      </GuideSection>

      {/* ─── STEP 8: Environment Variables Summary ───────────────────────── */}
      <GuideSection
        stepNumber={8}
        title="Complete Environment Variables"
        subtitle="All R2-related environment variables in one place"
        icon={Zap}
        iconColor="text-emerald-600"
        iconBg="bg-emerald-50"
      >
        <CodeBlock
          language="bash"
          filename="techlearn-backend/.env"
          code={`# ═══════════════════════════════════════════════════════════
# CLOUDFLARE R2 & CDN CONFIGURATION
# ═══════════════════════════════════════════════════════════

# ── R2 Object Storage ────────────────────────────────────
# Source: Cloudflare Dashboard > Account Overview (Account ID)
#         Cloudflare Dashboard > R2 > Manage R2 API Tokens
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=techlearn-videos

# ── CDN Configuration ───────────────────────────────────
# Source: The custom domain you connected to your R2 bucket
CF_CDN_DOMAIN=cdn.techlearn.edu

# ── Signed URL Authentication ───────────────────────────
# Source: Generated with 'openssl rand -hex 32'
# Must match the secret in your Cloudflare Worker
CF_SIGNED_URL_KEY=your_64_char_hex_signing_secret`}
        />

        <div className="bg-secondary/40 rounded-lg p-4">
          <p className="text-[12px] text-foreground mb-3" style={{ fontWeight: 500 }}>TechLearn frontend (already configured):</p>
          <CodeBlock
            language="bash"
            filename="techlearn-frontend/.env.local"
            code={`# The frontend calls your Express API, which handles all R2 interaction.
# No R2 credentials are needed in the frontend!
VITE_API_URL=http://localhost:4000/api

# For production:
# VITE_API_URL=https://api.techlearn.edu/api`}
          />
        </div>
      </GuideSection>

      {/* ── Setup Checklist ────────────────────────────────────────────────── */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>
          Setup Checklist
        </h3>
        <p className="text-muted-foreground text-[12px] mb-4" style={{ lineHeight: 1.5 }}>
          Track your progress through the R2 setup. Click each item to mark it complete.
        </p>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          <ChecklistItem label="Created Cloudflare account" />
          <ChecklistItem label="Created techlearn-videos R2 bucket" />
          <ChecklistItem label="Created lectures/ folder in bucket" />
          <ChecklistItem label="Generated R2 API tokens (S3 auth)" />
          <ChecklistItem label="Saved Access Key ID to .env" />
          <ChecklistItem label="Saved Secret Access Key to .env" />
          <ChecklistItem label="Installed @aws-sdk/client-s3" />
          <ChecklistItem label="Created src/config/r2.ts" />
          <ChecklistItem label="Created video.routes.ts" />
          <ChecklistItem label="Connected custom CDN domain" />
          <ChecklistItem label="Generated CF_SIGNED_URL_KEY" />
          <ChecklistItem label="Deployed Cloudflare Worker" />
          <ChecklistItem label="Tested upload from Trainer Dashboard" />
          <ChecklistItem label="Tested streaming from Student Dashboard" />
        </div>
      </div>

      {/* ── Cost Estimation ────────────────────────────────────────────────── */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
        <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>
          R2 Pricing Estimate
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-left text-muted-foreground border-b border-border" style={{ fontWeight: 500 }}>
                <th className="py-2 pr-4">Metric</th>
                <th className="py-2 pr-4">Free Tier</th>
                <th className="py-2 pr-4">Paid Rate</th>
                <th className="py-2">TechLearn Estimate (50 courses)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-foreground">
              <tr>
                <td className="py-2 pr-4" style={{ fontWeight: 500 }}>Storage</td>
                <td className="py-2 pr-4 text-emerald-600">10 GB/month free</td>
                <td className="py-2 pr-4">$0.015/GB/month</td>
                <td className="py-2">~100 GB = ~$1.35/month</td>
              </tr>
              <tr>
                <td className="py-2 pr-4" style={{ fontWeight: 500 }}>Class A ops (PUT, POST)</td>
                <td className="py-2 pr-4 text-emerald-600">1M/month free</td>
                <td className="py-2 pr-4">$4.50/M ops</td>
                <td className="py-2">~1,000 uploads = free</td>
              </tr>
              <tr>
                <td className="py-2 pr-4" style={{ fontWeight: 500 }}>Class B ops (GET)</td>
                <td className="py-2 pr-4 text-emerald-600">10M/month free</td>
                <td className="py-2 pr-4">$0.36/M ops</td>
                <td className="py-2">~50K streams = free</td>
              </tr>
              <tr>
                <td className="py-2 pr-4" style={{ fontWeight: 500 }}>Egress (bandwidth)</td>
                <td className="py-2 pr-4 text-emerald-600" colSpan={3}>
                  Always free! $0.00/GB — This is R2's biggest advantage over S3.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-muted-foreground mt-3" style={{ lineHeight: 1.5 }}>
          For a training institute with ~50 courses and ~200 students, R2 costs approximately $1-2/month for storage.
          Video streaming bandwidth is always free, unlike AWS S3 ($0.09/GB) or Google Cloud Storage ($0.12/GB).
        </p>
      </div>
    </div>
  );
}
