"use client"

import * as React from "react"
import { initiateDiscovery, DiscoverySession, DiscoverySource, CrawlJob } from "@/lib/api"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Terminal,
  Database,
  RefreshCw,
  Search,
  Check
} from "lucide-react"

interface DiscoveryViewProps {
  onNavigateToCatalog: () => void;
  onNavigateToQuery: (datasetId: string) => void;
}

export function DiscoveryView({ onNavigateToCatalog, onNavigateToQuery }: DiscoveryViewProps) {
  const [prompt, setPrompt] = React.useState(
    "Discover European renewable energy grid dispatch logs and hourly spot balancing tariffs"
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [session, setSession] = React.useState<DiscoverySession | null>(null);

  // Quick preset prompts
  const samplePrompts = [
    "Discover European renewable energy grid dispatch logs and hourly spot balancing tariffs",
    "Identify global container vessel maritime dwell time and port congestion metrics",
    "Find Phase III clinical trial outcomes for solid tumor oncology compounds"
  ];

  const handleStartDiscovery = async (customPrompt?: string) => {
    const textToRun = customPrompt || prompt;
    if (!textToRun.trim()) return;
    setIsLoading(true);
    try {
      const res = await initiateDiscovery(textToRun);
      setSession(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial auto-seed session
  React.useEffect(() => {
    handleStartDiscovery(prompt);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Compass className="h-5 w-5 text-foreground" />
            Dataset Discovery & Acquisition Engine
          </h1>
          <p className="text-xs text-muted-foreground">
            Formulate structured acquisition plans, rank authoritative sources, and execute crawler worker pipelines.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Badge variant="outline" className="font-mono text-xs">
            Route: POST /api/v1/discover
          </Badge>
        </div>
      </div>

      {/* Discovery Prompt Box */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <span>Natural Language Discovery Intent</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              Gemini AI Structured Planner
            </span>
          </CardTitle>
          <CardDescription className="text-xs">
            Describe the domain, metrics, geography, or specific public data portal you want to ingest.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Find open tabular datasets for municipal water consumption in California..."
              className="min-h-[70px] resize-none font-sans text-sm pr-20"
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-muted-foreground font-medium mr-1">
              Suggestions:
            </span>
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPrompt(p);
                  handleStartDiscovery(p);
                }}
                className="text-[11px] rounded-md border border-border bg-muted/30 px-2 py-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors truncate max-w-[280px]"
              >
                {p}
              </button>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-[11px] text-muted-foreground font-mono">
            Timeout: 10s | Transactional Outbox: Enabled
          </span>
          <Button
            size="sm"
            onClick={() => handleStartDiscovery()}
            disabled={isLoading || !prompt.trim()}
            className="gap-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Planning Pipeline...
              </>
            ) : (
              <>
                <Search className="h-3.5 w-3.5" />
                Initiate Discovery
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Active Session Plan & Execution Flow */}
      {session && (
        <div className="space-y-6">
          {/* AI Plan Summary Box */}
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  AI Acquisition Plan & Execution
                </h3>
              </div>
              <Badge variant="success" className="font-mono text-[10px]">
                STATUS: {session.status}
              </Badge>
            </div>
            <p className="text-xs text-foreground leading-relaxed bg-muted/30 p-3 rounded-md border border-border/60 font-mono">
              {session.aiSummary}
            </p>
          </div>

          {/* Two-Column: Candidate Sources & Active Crawl Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Candidate Sources */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    Ranked Candidate Sources
                  </CardTitle>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {session.sources.length} sources identified
                  </span>
                </div>
                <CardDescription className="text-xs">
                  Classified by schema consistency and source reliability.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {session.sources.map((src) => (
                  <div
                    key={src.sourceId}
                    className="flex flex-col gap-1.5 rounded-md border border-border p-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground truncate max-w-[240px]">
                        {src.name}
                      </span>
                      <Badge
                        variant={src.status === "ACQUIRING" ? "warning" : "secondary"}
                        className="text-[10px] font-mono"
                      >
                        {src.status}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-mono truncate max-w-[200px]">
                        {src.url}
                      </span>
                      <span className="font-semibold text-foreground">
                        {(src.reliabilityScore * 100).toFixed(0)}% Trust
                      </span>
                    </div>

                    <div className="flex items-center gap-3 pt-1 text-[11px] text-muted-foreground border-t border-border/50">
                      <span>Format: <strong className="text-foreground">{src.format}</strong></span>
                      <span>•</span>
                      <span>Est. Rows: <strong className="font-mono text-foreground">{src.estimatedRows.toLocaleString()}</strong></span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Crawl Worker Jobs */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-muted-foreground" />
                    Crawl Job Scheduler
                  </CardTitle>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    RabbitMQ: dataset.preprocess.jobs
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Concurrent download, verification & SHA-256 duplicate checking.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {session.jobs.map((job) => (
                  <div
                    key={job.jobId}
                    className="flex flex-col gap-2 rounded-md border border-border p-3 bg-muted/10"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-foreground">
                        {job.jobId}
                      </span>
                      <Badge
                        variant={job.status === "RUNNING" ? "info" : "outline"}
                        className="text-[10px] font-mono"
                      >
                        {job.status}
                      </Badge>
                    </div>

                    <div className="text-[11px] text-muted-foreground">
                      Strategy: <span className="text-foreground">{job.strategy}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/50">
                      <span className="text-muted-foreground">
                        Extracted: <strong className="font-mono text-foreground">{job.recordsExtracted.toLocaleString()}</strong> rows
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {job.durationMs > 0 ? `${(job.durationMs / 1000).toFixed(1)}s` : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Direct Action once completed */}
                <div className="pt-2">
                  <Button
                    variant="outline"
                    className="w-full justify-between text-xs"
                    onClick={() => {
                      if (session.resultingDatasetId) {
                        onNavigateToQuery(session.resultingDatasetId);
                      } else {
                        onNavigateToCatalog();
                      }
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Acquisition Completed: View in Serving Sandbox
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
