import { Bell, Search } from "lucide-react";
import { useAuth } from "../context/auth-context";

interface HeaderBarProps {
  title: string;
  subtitle?: string;
}

export function HeaderBar({ title, subtitle }: HeaderBarProps) {
  const { user } = useAuth();

  const initials = user?.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-8">
      <div>
        <h1 className="text-foreground text-[18px]" style={{ fontWeight: 600, lineHeight: 1.3 }}>{title}</h1>
        {subtitle && <p className="text-muted-foreground text-[13px]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search..."
            className="h-9 w-56 pl-9 pr-4 rounded-lg bg-secondary border-none text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-lg bg-secondary flex items-center justify-center hover:bg-accent transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        {/* User */}
        <div className="flex items-center gap-3 pl-3 border-l border-border">
          <div className="text-right">
            <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{user?.name}</p>
            <p className="text-[11px] text-muted-foreground capitalize">{user?.role}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[13px]" style={{ fontWeight: 600 }}>
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
