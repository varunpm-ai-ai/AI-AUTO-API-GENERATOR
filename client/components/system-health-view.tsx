"use client"

import * as React from "react"
import { SYSTEM_SERVICES_TOPOLOGY, ServiceHealthStatus } from "@/lib/api"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Activity,
  Server,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Layers,
  ArrowRight,
  Zap,
  Network
} from "lucide-react"

export function SystemHealthView() {
  const [services, setServices] = React.useState<ServiceHealthStatus[]>(SYSTEM_SERVICES_TOPOLOGY);
  const [isPinging, setIsPinging] = React.useState(false);

  const handlePingServices = async () => {
    setIsPinging(true);
    // Simulate real-time health checks
    await new Promise((r) => setTimeout(r, 600));
    setServices((prev) =>
      prev.map((s) => ({
        ...s,
        latencyMs: Math.floor(Math.random() * 8) + 3
      }))
    );
    setIsPinging(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Activity className="h-5 w-5 text-foreground" />
            Distributed Microservices Topology
          </h1>
          <p className="text-xs text-muted-foreground">
            Synchronous Control &amp; Query Plane (gRPC) alongside Asynchronous Data Pipeline Plane (AMQP &amp; Kafka).
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePingServices}
            disabled={isPinging}
            className="text-xs h-8 gap-1.5"
          >
            <RefreshCw className={`h-3 w-3 ${isPinging ? "animate-spin" : ""}`} />
            <span>Health Probe</span>
          </Button>
          <Badge variant="success" className="font-mono text-xs">
            6/6 Running
          </Badge>
        </div>
      </div>

      {/* Architecture Dual-Plane Diagram */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Network className="h-4 w-4 text-muted-foreground" />
            Hybrid Dual-Plane Routing Topology
          </CardTitle>
          <CardDescription className="text-xs">
            Decouples fast sub-millisecond RPC lookups from high-volume batch data transformations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            {/* Plane 1 */}
            <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  Plane 1: Synchronous Control (gRPC)
                </span>
                <Badge variant="outline" className="text-[10px]">
                  HTTP/2 + Proto3
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">
                Direct point-to-point binary RPCs for duplicate hash checks, tenant validation, and schema resolution with 5ms SLA.
              </p>
              <div className="bg-background p-2 rounded border border-border text-[11px] space-y-1">
                <div>Discovery Service (:5001) → Catalog (:50053 gRPC)</div>
                <div>Dataset Serving (:5005) → Catalog (:50053 gRPC)</div>
                <div>Gateway (:4000) → Auth Service (:50051 gRPC)</div>
              </div>
            </div>

            {/* Plane 2 */}
            <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-sky-500" />
                  Plane 2: Asynchronous Data (AMQP &amp; Kafka)
                </span>
                <Badge variant="outline" className="text-[10px]">
                  RabbitMQ + Kafka
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">
                Backpressured streaming queues with prefetch=1 and dead-letter exchanges for heavy tabular ETL pipelines.
              </p>
              <div className="bg-background p-2 rounded border border-border text-[11px] space-y-1">
                <div>Queue: <strong className="text-foreground">dataset.preprocess.jobs</strong> (RabbitMQ)</div>
                <div>Topic: <strong className="text-foreground">dataset.preprocessed</strong> (Kafka Partition)</div>
                <div>Storage: S3 Parquet / Local File Ref + DuckDB</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {services.map((svc) => (
          <div
            key={svc.service}
            className="p-3.5 rounded-lg border border-border bg-card flex flex-col justify-between gap-3 hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-foreground">
                  {svc.service}
                </span>
                <Badge variant="success" className="text-[10px] font-mono">
                  {svc.status}
                </Badge>
              </div>

              <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground font-mono">
                <span>Port :{svc.port}</span>
                <span>•</span>
                <span>Protocol: {svc.protocol}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border text-[11px]">
              <span className="font-mono text-muted-foreground truncate max-w-[160px]">
                {svc.url}
              </span>
              <span className="font-mono text-emerald-600 font-semibold">
                {svc.latencyMs} ms
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
