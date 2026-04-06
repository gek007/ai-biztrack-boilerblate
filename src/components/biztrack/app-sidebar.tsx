"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  FileText,
  BarChart3,
  Settings,
  Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Navigation items for the app sidebar.
 * Each entry maps a route to its display label and icon.
 */
const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

interface AppSidebarProps {
  className?: string;
  /** Callback fired when a nav link is clicked (used to close mobile sheet) */
  onNavigate?: () => void;
}

export function AppSidebar({ className, onNavigate }: AppSidebarProps) {
  const pathname = usePathname();

  /**
   * Determines whether a nav item should be highlighted as active.
   * Matches exact path or any sub-path (e.g. /transactions/new).
   */
  function isActive(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside
      className={cn(
        "flex w-64 flex-col border-r bg-card",
        className
      )}
      role="navigation"
      aria-label="App navigation"
    >
      {/* Branding */}
      <div className="flex h-16 items-center gap-2.5 border-b px-6">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <Landmark className="h-4 w-4" />
        </div>
        <span className="text-lg font-bold tracking-tight text-foreground">
          Biz<span className="text-primary">Track</span>
        </span>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Sidebar">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              {...(onNavigate && { onClick: onNavigate })}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
