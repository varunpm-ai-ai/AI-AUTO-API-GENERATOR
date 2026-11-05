"use client"

import * as React from "react"
import {
  CatalogDataset,
  getDatasets,
  checkDuplicate,
  SEED_CATALOG_DATASETS
} from "@/lib/api"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog"
import {
  Database,
  Search,
  Filter,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  FileSpreadsheet,
  ArrowRight,
  Layers,
  History,
  AlertCircle
} from "lucide-react"

interface CatalogViewProps {
  onNavigateToQuery: (datasetId: string) => void;
}

export function CatalogView({ onNavigateToQuery }: CatalogViewProps) {
  const [datasets, setDatasets] = React.useState<CatalogDataset[]>(SEED_CATALOG_DATASETS);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedDomain, setSelectedDomain] = React.useState("ALL");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // Duplicate Check Dialog State
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = React.useState(false);
  const [testChecksum, setTestChecksum] = React.useState("");
  const [duplicateResult, setDuplicateResult] = React.useState<{ isDuplicate: boolean; matchedDatasetId?: string } | null>(null);
  const [isChecking, setIsChecking] = React.useState(false);

  // Dataset Detail Dialog
  const [selectedDataset, setSelectedDataset] = React.useState<CatalogDataset | null>(null);

  const domains = [
    "ALL",
    "Energy & Utilities",
    "Supply Chain & Logistics",
    "Healthcare & Life Sciences",
    "Financial Services"
  ];

  const loadData = async () => {
    const list = await getDatasets({ domain: selectedDomain, query: searchQuery });
    setDatasets(list);
  };

  React.useEffect(() => {
    loadData();
  }, [selectedDomain, searchQuery]);

  const handleCopyChecksum = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRunDuplicateCheck = async () => {
    if (!testChecksum.trim()) return;
    setIsChecking(true);
    try {
      const res = await checkDuplicate(testChecksum.trim());
      setDuplicateResult(res);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Database className="h-5 w-5 text-foreground" />
            Dataset Catalog & Metadata Inventory
          </h1>
          <p className="text-xs text-muted-foreground">
            Authoritative source of truth for versioned datasets, schema contracts, and SHA-256 deduplication.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTestChecksum("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
              setDuplicateResult(null);
              setIsDuplicateDialogOpen(true);
            }}
            className="text-xs gap-1.5"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Verify Duplicate Hash
          </Button>
          <Badge variant="outline" className="font-mono text-xs hidden sm:inline-flex">
            gRPC :50053
          </Badge>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search datasets by name or source..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {domains.map((dom) => (
            <button
              key={dom}
              onClick={() => setSelectedDomain(dom)}
              className={`px-2.5 py-1 rounded-md text-xs whitespace-nowrap transition-colors font-medium ${
                selectedDomain === dom
                  ? "bg-foreground text-background font-semibold"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {dom === "ALL" ? "All Domains" : dom}
            </button>
          ))}
        </div>
      </div>

      {/* Dataset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {datasets.map((dataset) => (
          <Card key={dataset.dataset_id} className="flex flex-col justify-between hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono mb-1.5">
                    {dataset.domain}
                  </Badge>
                  <CardTitle className="text-sm font-semibold text-foreground leading-snug">
                    {dataset.name}
                  </CardTitle>
                </div>
                <Badge variant="success" className="font-mono text-[10px] shrink-0">
                  {dataset.status}
                </Badge>
              </div>
              <CardDescription className="text-xs text-muted-foreground line-clamp-2 pt-1">
                {dataset.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3 pb-3">
              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 bg-muted/30 p-2.5 rounded-md border border-border/60 text-center">
                <div>
                  <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                    Total Rows
                  </span>
                  <span className="text-xs font-semibold font-mono text-foreground">
                    {dataset.row_count.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                    Columns
                  </span>
                  <span className="text-xs font-semibold font-mono text-foreground">
                    {dataset.column_count}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                    Version
                  </span>
                  <span className="text-xs font-semibold font-mono text-foreground">
                    {dataset.current_version}
                  </span>
                </div>
              </div>

              {/* Source & Checksum */}
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Source Portal:</span>
                  <span className="font-medium text-foreground">{dataset.source}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground font-mono">
                  <span>SHA-256:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] truncate max-w-[150px]">
                      {dataset.checksum}
                    </span>
                    <button
                      onClick={() => handleCopyChecksum(dataset.checksum, dataset.dataset_id)}
                      className="text-muted-foreground hover:text-foreground p-0.5"
                      title="Copy full checksum"
                    >
                      {copiedId === dataset.dataset_id ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t border-border pt-3 gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-8 px-2.5"
                onClick={() => setSelectedDataset(dataset)}
              >
                Inspect Specs
              </Button>
              <Button
                size="sm"
                className="text-xs h-8 gap-1"
                onClick={() => onNavigateToQuery(dataset.dataset_id)}
              >
                <span>Query in Sandbox</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Check Duplicate Modal */}
      <Dialog open={isDuplicateDialogOpen} onOpenChange={setIsDuplicateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Content-Addressable Duplicate Check
            </DialogTitle>
            <DialogDescription className="text-xs">
              Fast RPC duplicate detection via Dataset Catalog (Port 50053). Verifies SHA-256 payload digests against registered version logs.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">
                Target SHA-256 Hash
              </label>
              <Input
                value={testChecksum}
                onChange={(e) => setTestChecksum(e.target.value)}
                placeholder="Paste 64-character SHA-256 hash..."
                className="font-mono text-xs h-9"
              />
            </div>

            {duplicateResult && (
              <div
                className={`p-3 rounded-md border text-xs space-y-1 ${
                  duplicateResult.isDuplicate
                    ? "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                    : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                }`}
              >
                <div className="font-semibold flex items-center gap-1.5">
                  {duplicateResult.isDuplicate ? (
                    <>
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      Duplicate Dataset Detected
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Unique Content - Ready for Ingestion
                    </>
                  )}
                </div>
                <p className="text-[11px] font-mono">
                  {duplicateResult.isDuplicate
                    ? `Matched existing dataset: ${duplicateResult.matchedDatasetId}`
                    : "No existing version contains this checksum digest."}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDuplicateDialogOpen(false)}
            >
              Close
            </Button>
            <Button
              size="sm"
              onClick={handleRunDuplicateCheck}
              disabled={isChecking || !testChecksum.trim()}
            >
              {isChecking ? "Checking..." : "Execute Duplicate RPC"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dataset Detail Modal */}
      {selectedDataset && (
        <Dialog open={Boolean(selectedDataset)} onOpenChange={() => setSelectedDataset(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">
                {selectedDataset.name}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Dataset ID: <code className="font-mono text-foreground">{selectedDataset.dataset_id}</code>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-muted/40 p-3 rounded-md border border-border">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Domain</span>
                  <span className="font-semibold text-foreground">{selectedDataset.domain}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Origin Source</span>
                  <span className="font-semibold text-foreground">{selectedDataset.source}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Lifecycle Status</span>
                  <Badge variant="success" className="font-mono text-[10px] mt-0.5">
                    {selectedDataset.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Total Versions</span>
                  <span className="font-semibold font-mono text-foreground">{selectedDataset.total_versions}</span>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Description</span>
                <p className="text-foreground leading-relaxed">
                  {selectedDataset.description}
                </p>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Content SHA-256 Fingerprint</span>
                <code className="block p-2 rounded bg-muted/80 font-mono text-[11px] break-all border border-border">
                  {selectedDataset.checksum}
                </code>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedDataset(null)}
              >
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const id = selectedDataset.dataset_id;
                  setSelectedDataset(null);
                  onNavigateToQuery(id);
                }}
              >
                Open in Query Sandbox
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
