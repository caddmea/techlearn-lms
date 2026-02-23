import { type LucideIcon, GraduationCap } from "lucide-react";
import { useNavigate, useLocation } from "react-router";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

interface SidebarNavProps {
  items: NavItem[];
  onLogout: () => void;
}

export function SidebarNav({ items, onLogout }: SidebarNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-[260px] min-h-screen bg-white border-r border-border flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-[17px] text-foreground tracking-tight" style={{ fontWeight: 700 }}>
            TechLearn
          </span>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {items.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== "/" && location.pathname.startsWith(item.path));
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
              style={{ fontWeight: isActive ? 500 : 400 }}
            >
              <item.icon className="w-[18px] h-[18px]" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
          style={{ fontWeight: 400 }}
        >
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Log Out
        </button>
      </div>
    </aside>
  );
}
