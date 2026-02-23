import { useState, useEffect, useRef } from "react";
import {
  Play, Pause, Volume2, VolumeX, Maximize, Settings,
  SkipForward, SkipBack, Loader2, Shield, Globe, ChevronDown
} from "lucide-react";
import type { VideoQuality } from "../services/api";
import { videoApi } from "../services/api";

interface VideoPlayerProps {
  title: string;
  duration: string;
  lessonId: string;
  isCompleted?: boolean;
}

const QUALITY_OPTIONS: { value: VideoQuality; label: string; bitrate: string }[] = [
  { value: "1080p", label: "1080p HD", bitrate: "4.5 Mbps" },
  { value: "720p", label: "720p", bitrate: "2.5 Mbps" },
  { value: "480p", label: "480p", bitrate: "1.2 Mbps" },
  { value: "360p", label: "360p", bitrate: "0.6 Mbps" },
];

export function VideoPlayer({ title, duration, lessonId, isCompleted }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [quality, setQuality] = useState<VideoQuality>("720p");
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showCdnInfo, setShowCdnInfo] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [signedUrlExpiry, setSignedUrlExpiry] = useState<Date | null>(null);
  const playIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Parse duration string to seconds
  const parseDuration = (d: string): number => {
    const match = d.match(/(\d+)/);
    return match ? parseInt(match[1]) * 60 : 300; // default 5 min
  };

  const totalSeconds = parseDuration(duration);
  const progressPercent = (currentTime / totalSeconds) * 100;

  // Simulate loading / fetching signed URL
  useEffect(() => {
    setIsLoading(true);
    setCurrentTime(0);
    setIsPlaying(false);

    const fetchStreamUrl = async () => {
      try {
        const response = await videoApi.getStreamUrl(
          `lectures/${lessonId}`,
          quality
        );

        if (response.data) {
          // Real signed URL received from backend
          setSignedUrlExpiry(new Date(response.data.expiresAt));
          console.log(`🎥 Stream URL received for ${lessonId} @ ${quality}`);
        } else {
          // Backend unreachable — simulate expiry
          setSignedUrlExpiry(new Date(Date.now() + 3600 * 1000));
          console.log(`⚠️ Using simulated stream URL (backend unavailable)`);
        }
      } catch {
        setSignedUrlExpiry(new Date(Date.now() + 3600 * 1000));
      } finally {
        setIsLoading(false);
      }
    };

    fetchStreamUrl();
  }, [lessonId, quality]);

  // Simulate playback
  useEffect(() => {
    if (isPlaying && !isBuffering && !isLoading) {
      playIntervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalSeconds) {
            setIsPlaying(false);
            return totalSeconds;
          }
          // Random buffering simulation
          if (Math.random() < 0.01) {
            setIsBuffering(true);
            setTimeout(() => setIsBuffering(false), 800 + Math.random() * 1200);
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [isPlaying, isBuffering, isLoading, totalSeconds]);

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;
    setCurrentTime(Math.floor(percent * totalSeconds));
  };

  const handleQualityChange = (q: VideoQuality) => {
    setQuality(q);
    setShowQualityMenu(false);
  };

  return (
    <div className="rounded-[12px] overflow-hidden bg-[#0f0f1a] relative group">
      {/* Video Area */}
      <div className="aspect-video relative flex items-center justify-center">
        {/* Gradient background simulating video */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]" />

        {/* Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#0f0f1a]">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" />
            <p className="text-white/70 text-[13px]" style={{ fontWeight: 500 }}>Loading stream...</p>
            <p className="text-white/40 text-[11px] mt-1">
              GET /api/videos/stream/lectures/{lessonId}?quality={quality}
            </p>
          </div>
        )}

        {/* Buffering Overlay */}
        {isBuffering && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/30">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
              <p className="text-white/70 text-[12px]">Buffering...</p>
            </div>
          </div>
        )}

        {/* Play/Pause Overlay */}
        {!isLoading && (
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="relative z-10 w-16 h-16 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center hover:bg-white/25 transition-all hover:scale-105 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 text-white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" />
            )}
          </button>
        )}

        {/* Title overlay */}
        {!isLoading && !isPlaying && (
          <div className="absolute top-4 left-4 z-10">
            <p className="text-white/90 text-[14px]" style={{ fontWeight: 500 }}>{title}</p>
            <p className="text-white/50 text-[12px] mt-0.5">{duration}</p>
          </div>
        )}

        {/* CDN Info Badge */}
        <button
          onClick={() => setShowCdnInfo(!showCdnInfo)}
          className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/40 backdrop-blur-sm text-white/60 hover:text-white/90 transition-colors text-[10px]"
          style={{ fontWeight: 500 }}
        >
          <Globe className="w-3 h-3" />
          CDN
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </button>

        {/* CDN Info Popover */}
        {showCdnInfo && (
          <div className="absolute top-12 right-4 z-30 bg-[#1a1a2e] border border-white/10 rounded-lg p-3 w-64 shadow-xl">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px]">
                <Globe className="w-3 h-3 text-violet-400" />
                <span className="text-white/50">Network:</span>
                <span className="text-white/90">Cloudflare Edge</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <Shield className="w-3 h-3 text-indigo-400" />
                <span className="text-white/50">Signed URL:</span>
                <span className="text-emerald-400">Valid</span>
              </div>
              {signedUrlExpiry && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-white/50 ml-5">Expires:</span>
                  <span className="text-white/70">{signedUrlExpiry.toLocaleTimeString()}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-white/50 ml-5">Quality:</span>
                <span className="text-white/90">{quality}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-white/50 ml-5">Source:</span>
                <code className="text-white/60 text-[10px]" style={{ fontFamily: "monospace" }}>r2://techlearn-videos</code>
              </div>
            </div>
          </div>
        )}

        {/* Player Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-10 pb-3 px-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          {/* Progress Bar */}
          <div
            className="w-full h-1.5 bg-white/20 rounded-full mb-3 cursor-pointer group/progress hover:h-2.5 transition-all"
            onClick={handleProgressClick}
          >
            {/* Buffered indicator */}
            <div
              className="h-full bg-white/30 rounded-full absolute"
              style={{ width: `${Math.min(progressPercent + 15, 100)}%` }}
            />
            <div
              className="h-full bg-primary rounded-full relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Skip Back */}
              <button
                onClick={() => setCurrentTime(Math.max(0, currentTime - 10))}
                className="text-white/70 hover:text-white transition-colors"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {/* Play/Pause */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-white hover:text-white/80 transition-colors"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>

              {/* Skip Forward */}
              <button
                onClick={() => setCurrentTime(Math.min(totalSeconds, currentTime + 10))}
                className="text-white/70 hover:text-white transition-colors"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              {/* Volume */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-white/70 hover:text-white transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Time */}
              <span className="text-white/70 text-[12px]" style={{ fontFamily: "monospace" }}>
                {formatTime(currentTime)} / {formatTime(totalSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Quality Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowQualityMenu(!showQualityMenu)}
                  className="flex items-center gap-1 text-white/70 hover:text-white text-[12px] transition-colors"
                  style={{ fontWeight: 500 }}
                >
                  <Settings className="w-3.5 h-3.5" />
                  {quality}
                  <ChevronDown className="w-3 h-3" />
                </button>
                {showQualityMenu && (
                  <div className="absolute bottom-8 right-0 bg-[#1a1a2e] border border-white/10 rounded-lg py-1 w-44 shadow-xl z-30">
                    <p className="px-3 py-1.5 text-[10px] text-white/40" style={{ fontWeight: 600, letterSpacing: "0.05em" }}>
                      STREAM QUALITY
                    </p>
                    {QUALITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleQualityChange(opt.value)}
                        className={`w-full px-3 py-2 flex items-center justify-between text-[12px] hover:bg-white/5 transition-colors ${
                          quality === opt.value ? "text-primary" : "text-white/70"
                        }`}
                      >
                        <span style={{ fontWeight: quality === opt.value ? 500 : 400 }}>
                          {opt.label}
                        </span>
                        <span className="text-white/40 text-[10px]">{opt.bitrate}</span>
                      </button>
                    ))}
                    <div className="border-t border-white/10 mt-1 pt-1 px-3 py-1.5">
                      <p className="text-[10px] text-white/30">
                        Auto quality adapts to network speed
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Fullscreen */}
              <button className="text-white/70 hover:text-white transition-colors">
                <Maximize className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}