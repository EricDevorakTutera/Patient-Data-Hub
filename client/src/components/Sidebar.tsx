import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Calendar, Settings, Activity, Database, Server } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/patients", icon: Users, label: "Patients" },
    { href: "/azure-data", icon: Database, label: "Azure VM Data" },
    { href: "/azure-data2", icon: Server, label: "Azure SQL2 Data" },
    { href: "/appointments", icon: Calendar, label: "Appointments" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r h-screen sticky top-0 left-0 z-30">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">MedCore</h1>
            <p className="text-xs text-muted-foreground">Practice Manager</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50">
        <div className="bg-gradient-to-br from-primary/10 to-transparent p-4 rounded-xl border border-primary/10">
          <h4 className="font-semibold text-sm text-primary mb-1">Need Help?</h4>
          <p className="text-xs text-muted-foreground mb-3">Contact support or view documentation.</p>
          <button className="w-full text-xs font-medium bg-background border hover:bg-muted transition-colors rounded-md py-2 px-3">
            View Docs
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
            dr
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">Dr. Sarah Wilson</p>
            <p className="text-xs text-muted-foreground truncate">Cardiology</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
