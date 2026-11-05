"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Compass,
  Database,
  Terminal,
  KeyRound,
  Activity,
  Layers,
  Sparkles,
  ArrowRight
} from "lucide-react"

export type NavigationTab = "discovery" | "catalog" | "query" | "keys" | "health";

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  datasetCount?: number;
}

export function Sidebar({ activeTab, onSelectTab, datasetCount = 4 }: SidebarProps) {
  const navItems = [
    {
      id: "discovery" as NavigationTab,
      label: "AI Discovery & Ingest",
      icon: Compass,
      description: "Auto-plan & crawl public datasets",
      badge: "AI Plan"
    },
    {
      id: "catalog" as NavigationTab,
      label: "Dataset Catalog",
      icon: Database,
      description: "Inventory, versions & checksums",
      count: datasetCount
    },
    {
      id: "query" as NavigationTab,
      label: "Query & API Sandbox",
      icon: Terminal,
      description: "Fast tabular queries & exports",
      badge: "DuckDB"
    },
    {
      id: "keys" as NavigationTab,
      label: "API Gateway & Keys",
      icon: KeyRound,
      description: "Tokens, rate limits & proxy routes",
      badge: ":4000"
    },
    {
      id: "health" as NavigationTab,
      label: "System & Microservices",
      icon: Activity,
      description: "Dual-plane gRPC & Kafka matrix",
      badge: "6/6 UP"
    }
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 border-r border-border bg-card/40 flex flex-col justify-between py-4 px-3 min-h-[calc(100vh-3.5rem)]">
      <div className="space-y-6">
        {/* Navigation list */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-medium tracking-wider text-muted-foreground uppercase mb-2">
            Control Plane
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={cn(
                  "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-all text-left",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                  <div className="truncate">
                    <span className="block truncate">{item.label}</span>
                  </div>
                </div>

                {item.count !== undefined && (
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.2 rounded-md font-mono",
                      isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {item.count}
                  </span>
                )}

                {item.badge && !item.count && (
                  <span
                    className={cn(
                      "text-[9px] px-1.5 py-0.2 rounded font-mono uppercase tracking-tight",
                      isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted/80 text-muted-foreground border border-border/50"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick architecture card */}
        <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
          <div className="flex items-center gap-2 text-foreground font-semibold text-xs">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Dual-Plane Topology</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Direct HTTP/2 gRPC for synchronous deduplication & AMQP workers for batch parquet transformations.
          </p>
        </div>
      </div>

      {/* Footer System Status */}
      <div className="pt-4 border-t border-border/80 px-2 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          All Services Active
        </span>
        <span className="font-mono text-[10px]">v1.0.4</span>
      </div>
    </aside>
  );
}
