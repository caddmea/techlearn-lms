import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Users, Clock } from "lucide-react";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";

interface CourseCardProps {
  title: string;
  description?: string;
  thumbnail: string;
  trainer?: string;
  students?: number;
  duration?: string;
  progress?: number;
  status?: "active" | "draft" | "archived";
  category?: string;
  showProgress?: boolean;
  onContinue?: () => void;
  onClick?: () => void;
}

export function CourseCard({
  title,
  description,
  thumbnail,
  trainer,
  students,
  duration,
  progress,
  status,
  category,
  showProgress = false,
  onContinue,
  onClick,
}: CourseCardProps) {
  return (
    <div
      className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border overflow-hidden hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative h-40 overflow-hidden">
        <ImageWithFallback
          src={thumbnail}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {status && (
          <span
            className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] tracking-wide ${
              status === "active"
                ? "bg-emerald-100 text-emerald-700"
                : status === "draft"
                ? "bg-amber-100 text-amber-700"
                : "bg-gray-100 text-gray-600"
            }`}
            style={{ fontWeight: 500 }}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        )}
        {category && (
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] bg-white/90 text-primary backdrop-blur-sm" style={{ fontWeight: 500 }}>
            {category}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-foreground mb-1 line-clamp-1 text-[15px]" style={{ fontWeight: 600 }}>{title}</h3>
        {description && (
          <p className="text-muted-foreground text-[13px] mb-3 line-clamp-2" style={{ lineHeight: 1.5 }}>{description}</p>
        )}
        <div className="flex items-center gap-3 text-muted-foreground text-[12px] mb-3">
          {trainer && <span>{trainer}</span>}
          {students !== undefined && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" /> {students}
            </span>
          )}
          {duration && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {duration}
            </span>
          )}
        </div>
        {showProgress && progress !== undefined && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[12px]">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-primary" style={{ fontWeight: 600 }}>{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5 bg-primary/10" />
            {onContinue && (
              <Button
                size="sm"
                className="w-full mt-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"
                onClick={(e) => {
                  e.stopPropagation();
                  onContinue();
                }}
              >
                Continue Learning
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
