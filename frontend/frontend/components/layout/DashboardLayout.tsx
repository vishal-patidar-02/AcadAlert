"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Sparkles, UploadCloud, LayoutDashboard, Users, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function DashboardLayout({ children, activeTab, onTabChange }: DashboardLayoutProps) {
  const { theme, setTheme } = useTheme();

  const links = [
    { id: "upload", label: "Upload Data", icon: UploadCloud },
    { id: "insights", label: "AI Insights", icon: Sparkles },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden w-64 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <div className="rounded bg-primary p-1">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            AcadAlert AI
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4">
          <nav className="flex flex-col gap-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => onTabChange(link.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    activeTab === link.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-border">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Toggle Theme
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:hidden">
        <div className="flex items-center gap-2 font-bold">
          <Sparkles className="h-4 w-4 text-primary" />
          AcadAlert Admin
        </div>
        <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>
      
      {/* Mobile nav (simple below header) */}
      <div className="flex overflow-x-auto border-b border-border bg-card p-2 md:hidden">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => onTabChange(link.id)}
            className={cn(
              "whitespace-nowrap px-4 py-2 text-sm font-medium rounded-full",
              activeTab === link.id ? "bg-primary/10 text-primary" : "text-muted-foreground"
            )}
          >
            {link.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mx-auto max-w-6xl">
          {children}
        </div>
      </main>
    </div>
  );
}
