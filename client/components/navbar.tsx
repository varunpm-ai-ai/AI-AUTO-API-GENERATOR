"use client"

import * as React from "react"
import { defaultTenantContext, GATEWAY_BASE_URL } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Layers,
  Shield,
  Activity,
  CheckCircle2,
  ExternalLink,
  User,
  Copy,
  Check
} from "lucide-react"

interface NavbarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  gatewayOnline: boolean;
}

export function Navbar({ activeView, onSelectView, gatewayOnline }: NavbarProps) {
  const [copiedTenant, setCopiedTenant] = React.useState(false);

  const handleCopyTenant = () => {
    navigator.clipboard.writeText(defaultTenantContext.tenantId);
    setCopiedTenant(true);
    setTimeout(() => setCopiedTenant(false), 2000);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold text-sm">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-foreground">
                AutoAPI
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                v1.0
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground hidden sm:inline">
              Distributed Dataset & API Engine
            </span>
          </div>
        </div>

        {/* Center / Fast Status Pill */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 bg-muted/30 text-xs">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                gatewayOnline ? "bg-emerald-500" : "bg-emerald-500/80"
              }`}
            />
            <span className="text-muted-foreground font-medium">Gateway:</span>
            <span className="font-mono text-foreground font-medium text-[11px]">
              :4000
            </span>
            <span className="text-muted-foreground">|</span>
            <span className="text-muted-foreground">Dual-Plane:</span>
            <Badge variant="outline" className="h-4 px-1 text-[10px] uppercase font-mono">
              gRPC + AMQP
            </Badge>
          </div>
        </div>

        {/* Right Session / Tenant Badge */}
        <div className="flex items-center gap-3">
          <div
            onClick={handleCopyTenant}
            title="Click to copy Tenant ID"
            className="hidden sm:flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs cursor-pointer hover:bg-muted transition-colors"
          >
            <Shield className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-mono text-[11px] text-foreground">
              {defaultTenantContext.tenantId.slice(0, 15)}...
            </span>
            {copiedTenant ? (
              <Check className="h-3 w-3 text-emerald-600" />
            ) : (
              <Copy className="h-3 w-3 text-muted-foreground opacity-60" />
            )}
          </div>

          <div className="flex items-center gap-1.5 border-l border-border pl-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-medium text-foreground hidden lg:inline">
              Dev Admin
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
