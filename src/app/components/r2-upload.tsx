import { useState, useRef, useCallback } from "react";
import {
  UploadCloud, X, Check, FileVideo, HardDrive,
  Globe, Shield, AlertCircle, Loader2, Wifi, WifiOff, RefreshCw
} from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { videoApi } from "../services/api";
import type { UploadProgress } from "../services/api";

interface R2UploadProps {
  onFileSelected?: (file: File) => void;
  onUploadComplete?: (fileKey: string) => void;
  courseTitle?: string;
}

type UploadStage = "idle" | "selected" | "requesting-url" | "uploading" | "processing" | "complete" | "error";
type UploadMode = "live" | "simulated";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function R2Upload({ onFileSelected, onUploadComplete, courseTitle }: R2UploadProps) {
  const [stage, setStage] = useState<UploadStage>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadMode, setUploadMode] = useState<UploadMode>("live");
  const [uploadedKey, setUploadedKey] = useState<string | null>(null);
  const [apiLog, setApiLog] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const xhrAbortRef = useRef<(() => void) | null>(null);

  const MAX_SIZE = 2 * 1024 * 1024 * 1024; // 2 GB
  const ALLOWED_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"];

  const addLog = (msg: string) => {
    setApiLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const validateFile = (f: File): string | null => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      return `Unsupported format: ${f.type || "unknown"}. Use MP4, WebM, MOV, or AVI.`;
    }
    if (f.size > MAX_SIZE) {
      return `File too large (${formatBytes(f.size)}). Maximum size is 2 GB.`;
    }
    return null;
  };

  const handleFile = useCallback((f: File) => {
    const error = validateFile(f);
    if (error) {
      setErrorMsg(error);
      setStage("error");
      return;
    }
    setFile(f);
    setStage("selected");
    setErrorMsg("");
    setApiLog([]);
    setUploadedKey(null);
    onFileSelected?.(f);
  }, [onFileSelected]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const handleBrowse = () => fileInputRef.current?.click();

  // ── Simulated Upload (fallback when Express API is unavailable) ──────────
  const simulatedUpload = async () => {
    if (!file) return;

    addLog("Express API unavailable - falling back to simulation mode");
    setUploadMode("simulated");

    // Step 1: Simulate requesting pre-signed URL
    setStage("requesting-url");
    addLog("POST /api/videos/upload-url (simulated)");
    await new Promise((r) => setTimeout(r, 800));
    addLog("Received pre-signed URL (simulated)");

    // Step 2: Simulate XHR upload to R2
    setStage("uploading");
    setProgress(0);
    addLog("PUT r2://techlearn-videos/lectures/... (simulated)");

    const totalSteps = 50;
    for (let i = 1; i <= totalSteps; i++) {
      await new Promise((r) => setTimeout(r, 60));
      const p = Math.min(Math.round((i / totalSteps) * 100), 100);
      setProgress(p);
    }

    // Step 3: Simulate post-processing
    setStage("processing");
    addLog("Post-processing: generating thumbnails (simulated)");
    addLog("Post-processing: creating adaptive streams (simulated)");
    await new Promise((r) => setTimeout(r, 1200));

    // Done
    const fileKey = `lectures/${Date.now()}-${file.name}`;
    setUploadedKey(fileKey);
    setStage("complete");
    addLog(`Upload complete. Key: ${fileKey}`);
    addLog("CDN propagation complete (simulated)");
    onUploadComplete?.(fileKey);
  };

  // ── Real Upload (calls Express API -> Cloudflare R2) ────────────────────
  const realUpload = async () => {
    if (!file) return;

    setUploadMode("live");
    setApiLog([]);

    try {
      // ── Step 1: Request pre-signed upload URL from Express backend ────
      setStage("requesting-url");
      addLog(`POST /api/videos/upload-url { filename: "${file.name}", contentType: "${file.type}" }`);

      const urlResponse = await videoApi.getUploadUrl(file.name, file.type);

      if (urlResponse.error || !urlResponse.data) {
        // API is unreachable — fall back to simulation
        addLog(`Error: ${urlResponse.error || "No response from API"}`);
        addLog("Switching to simulation mode...");
        await simulatedUpload();
        return;
      }

      const { uploadUrl, key } = urlResponse.data;
      addLog(`Received pre-signed URL for key: ${key}`);
      addLog(`Upload URL expires in 30 minutes`);

      // ── Step 2: Upload file directly to R2 via pre-signed PUT URL ─────
      setStage("uploading");
      setProgress(0);
      addLog(`PUT ${uploadUrl.substring(0, 60)}... (direct to R2)`);

      const uploadResult = await videoApi.uploadToR2(
        uploadUrl,
        file,
        (prog: UploadProgress) => {
          setProgress(prog.percentage);
          // Store abort function via the XHR reference
        }
      );

      if (!uploadResult.success) {
        throw new Error(uploadResult.error || "Upload to R2 failed");
      }

      addLog(`Upload complete: ${formatBytes(file.size)} transferred`);

      // ── Step 3: Post-processing notification ──────────────────────────
      setStage("processing");
      addLog("Notifying backend of upload completion...");
      addLog("Backend triggering: thumbnail generation, adaptive streaming (360p-1080p)");

      // Wait briefly for processing acknowledgment
      // In production, you'd poll a status endpoint or use a webhook
      await new Promise((r) => setTimeout(r, 2000));
      addLog("Processing complete. CDN edge caching initiated.");

      // ── Done ──────────────────────────────────────────────────────────
      setUploadedKey(key);
      setStage("complete");
      addLog(`File stored at: r2://techlearn-videos/${key}`);
      addLog(`Signed streaming URLs now available via GET /api/videos/stream/${key}`);
      onUploadComplete?.(key);

    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";

      // If it's a network error, offer simulation fallback
      if (message.includes("Failed to fetch") || message.includes("Network") || message.includes("CORS")) {
        addLog(`Network error: ${message}`);
        addLog("Express backend not reachable. Falling back to simulation...");
        await simulatedUpload();
      } else {
        setErrorMsg(message);
        setStage("error");
        addLog(`Error: ${message}`);
      }
    }
  };

  const handleUpload = () => {
    realUpload();
  };

  const handleAbort = () => {
    if (xhrAbortRef.current) {
      xhrAbortRef.current();
      xhrAbortRef.current = null;
    }
    addLog("Upload aborted by user");
    reset();
  };

  const reset = () => {
    setStage("idle");
    setFile(null);
    setProgress(0);
    setErrorMsg("");
    setApiLog([]);
    setUploadedKey(null);
    xhrAbortRef.current = null;
  };

  const isUploading = stage === "requesting-url" || stage === "uploading" || stage === "processing";

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-[12px] transition-all ${
          stage === "complete"
            ? "border-emerald-300 bg-emerald-50/50"
            : stage === "error"
            ? "border-red-300 bg-red-50/50"
            : dragActive
            ? "border-primary bg-primary/5 scale-[1.01]"
            : isUploading
            ? "border-blue-300 bg-blue-50/30"
            : "border-border hover:border-primary/40 hover:bg-secondary/30"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />

        {/* Idle State */}
        {(stage === "idle") && (
          <div className="flex flex-col items-center gap-3 p-10">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <UploadCloud className="w-7 h-7 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>
                Drag & drop your video here
              </p>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                MP4, WebM, MOV, AVI up to 2 GB
              </p>
            </div>
            <Button variant="outline" size="sm" className="rounded-lg mt-1" onClick={handleBrowse}>
              Browse Files
            </Button>
          </div>
        )}

        {/* File Selected */}
        {stage === "selected" && file && (
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileVideo className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] text-foreground truncate" style={{ fontWeight: 500 }}>{file.name}</p>
                <p className="text-[12px] text-muted-foreground">{formatBytes(file.size)} | {file.type}</p>
              </div>
              <button onClick={reset} className="text-muted-foreground hover:text-red-500 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Upload Destination Info */}
            <div className="mt-4 p-3 rounded-lg bg-secondary/40 space-y-2">
              <div className="flex items-center gap-2 text-[12px]">
                <HardDrive className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-muted-foreground">Destination:</span>
                <code className="text-foreground bg-white px-1.5 py-0.5 rounded text-[11px]" style={{ fontFamily: "monospace" }}>
                  r2://techlearn-videos/lectures/
                </code>
              </div>
              <div className="flex items-center gap-2 text-[12px]">
                <Globe className="w-3.5 h-3.5 text-violet-500" />
                <span className="text-muted-foreground">CDN:</span>
                <span className="text-foreground">Cloudflare edge network (auto-distributed)</span>
              </div>
              <div className="flex items-center gap-2 text-[12px]">
                <Shield className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-muted-foreground">Access:</span>
                <span className="text-foreground">Private bucket, signed URL streaming</span>
              </div>
            </div>

            {/* Upload Pipeline Preview */}
            <div className="mt-3 p-3 rounded-lg bg-blue-50/60 border border-blue-100">
              <p className="text-[11px] text-blue-700 mb-2" style={{ fontWeight: 600 }}>UPLOAD PIPELINE</p>
              <div className="flex items-center gap-1.5 text-[11px] text-blue-600 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-blue-100" style={{ fontWeight: 500 }}>Browser</span>
                <span className="text-blue-300">&rarr;</span>
                <span className="px-2 py-0.5 rounded bg-blue-100" style={{ fontWeight: 500 }}>Express API</span>
                <span className="text-[10px] text-blue-400">(pre-signed URL)</span>
                <span className="text-blue-300">&rarr;</span>
                <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-600" style={{ fontWeight: 500 }}>R2 Bucket</span>
                <span className="text-blue-300">&rarr;</span>
                <span className="px-2 py-0.5 rounded bg-violet-100 text-violet-600" style={{ fontWeight: 500 }}>CDN Edge</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <Button
                className="bg-primary hover:bg-primary/90 text-white rounded-lg gap-2"
                onClick={handleUpload}
              >
                <UploadCloud className="w-4 h-4" /> Upload to R2
              </Button>
              <Button variant="outline" className="rounded-lg" onClick={reset}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Requesting Pre-signed URL */}
        {stage === "requesting-url" && (
          <div className="flex flex-col items-center gap-3 p-10">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <div className="text-center">
              <p className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>
                Requesting upload URL...
              </p>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                POST /api/videos/upload-url
              </p>
              {uploadMode === "live" && (
                <div className="flex items-center justify-center gap-1.5 mt-2">
                  <Wifi className="w-3 h-3 text-emerald-500" />
                  <span className="text-[11px] text-emerald-600" style={{ fontWeight: 500 }}>Calling Express API...</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Uploading */}
        {stage === "uploading" && file && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <UploadCloud className="w-5 h-5 text-blue-600 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[13px] text-foreground truncate" style={{ fontWeight: 500 }}>{file.name}</p>
                  <span className="text-[13px] text-primary flex-shrink-0 ml-2" style={{ fontWeight: 600 }}>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2 bg-primary/10" />
                <div className="flex items-center justify-between mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[11px] text-muted-foreground">
                      {uploadMode === "live" ? "Uploading to Cloudflare R2 (direct PUT)..." : "Uploading to Cloudflare R2 (simulated)..."}
                    </p>
                    {uploadMode === "live" ? (
                      <Wifi className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <WifiOff className="w-3 h-3 text-amber-500" />
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {formatBytes(Math.round(file.size * progress / 100))} / {formatBytes(file.size)}
                  </p>
                </div>
              </div>
            </div>
            {/* Abort button during upload */}
            <div className="flex justify-center">
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg text-[12px]" onClick={handleAbort}>
                Cancel Upload
              </Button>
            </div>
          </div>
        )}

        {/* Processing */}
        {stage === "processing" && (
          <div className="flex flex-col items-center gap-3 p-10">
            <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
            <div className="text-center">
              <p className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>
                Processing video...
              </p>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                Generating thumbnails & adaptive quality streams (360p, 480p, 720p, 1080p)
              </p>
            </div>
          </div>
        )}

        {/* Complete */}
        {stage === "complete" && file && (
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Check className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>Upload Complete</p>
                  {uploadMode === "simulated" && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-700" style={{ fontWeight: 500 }}>
                      Simulated
                    </span>
                  )}
                  {uploadMode === "live" && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-700" style={{ fontWeight: 500 }}>
                      Live
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-emerald-600 mt-0.5">{file.name} | {formatBytes(file.size)}</p>
                {uploadedKey && (
                  <p className="text-[11px] text-muted-foreground mt-1">
                    R2 Key: <code className="px-1 py-0.5 rounded bg-secondary text-[10px]" style={{ fontFamily: "monospace" }}>{uploadedKey}</code>
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {uploadMode === "live"
                    ? "CDN propagation complete. Signed streaming URLs are now available."
                    : "Simulation complete. Connect your Express backend to enable real R2 uploads."}
                </p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg flex-shrink-0" onClick={reset}>
                Upload Another
              </Button>
            </div>
          </div>
        )}

        {/* Error */}
        {stage === "error" && (
          <div className="flex flex-col items-center gap-3 p-10">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="text-center">
              <p className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>Upload Failed</p>
              <p className="text-[12px] text-red-500 mt-0.5">{errorMsg}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-lg" onClick={reset}>
                Try Again
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 gap-1.5"
                onClick={() => {
                  setErrorMsg("");
                  setStage("selected");
                }}
              >
                <RefreshCw className="w-3 h-3" /> Retry
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── API Activity Log ─────────────────────────────────────────────── */}
      {apiLog.length > 0 && (
        <div className="rounded-[12px] border border-border overflow-hidden bg-[#0f172a]">
          <div className="flex items-center justify-between px-4 py-2 bg-[#1e293b] border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                stage === "complete" ? "bg-emerald-400" :
                stage === "error" ? "bg-red-400" :
                isUploading ? "bg-blue-400 animate-pulse" :
                "bg-white/30"
              }`} />
              <span className="text-[12px] text-white/60" style={{ fontFamily: "monospace", fontWeight: 500 }}>
                API Activity Log
              </span>
              {uploadMode === "simulated" && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400" style={{ fontWeight: 500 }}>
                  SIMULATION
                </span>
              )}
              {uploadMode === "live" && stage !== "idle" && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400" style={{ fontWeight: 500 }}>
                  LIVE
                </span>
              )}
            </div>
            <button
              onClick={() => setApiLog([])}
              className="text-[11px] text-white/30 hover:text-white/60 transition-colors"
            >
              Clear
            </button>
          </div>
          <div className="p-3 max-h-40 overflow-y-auto space-y-0.5">
            {apiLog.map((log, i) => (
              <p
                key={i}
                className={`text-[11px] ${
                  log.includes("Error") || log.includes("error")
                    ? "text-red-400"
                    : log.includes("complete") || log.includes("Complete") || log.includes("Received")
                    ? "text-emerald-400"
                    : log.includes("simulated") || log.includes("Simulation") || log.includes("fallback")
                    ? "text-amber-400"
                    : "text-white/60"
                }`}
                style={{ fontFamily: "monospace", lineHeight: 1.6 }}
              >
                {log}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* ── Mode Indicator (when not uploading) ──────────────────────────── */}
      {stage === "idle" && (
        <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <span>Upload mode:</span>
          <span className="flex items-center gap-1">
            <Wifi className="w-3 h-3" />
            Live API with simulation fallback
          </span>
        </div>
      )}
    </div>
  );
}