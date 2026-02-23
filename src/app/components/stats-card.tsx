import { type LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
}

export function StatsCard({ title, value, icon: Icon, trend, trendUp }: StatsCardProps) {
  return (
    <div className="bg-white rounded-[12px] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-[13px] mb-1">{title}</p>
          <p className="text-[28px] text-foreground tracking-tight" style={{ fontWeight: 600, lineHeight: 1.2 }}>{value}</p>
          {trend && (
            <p className={`text-[12px] mt-1 ${trendUp ? "text-emerald-600" : "text-red-500"}`}>
              {trendUp ? "+" : ""}{trend} from last month
            </p>
          )}
        </div>
        <div className="w-11 h-11 rounded-[10px] bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
