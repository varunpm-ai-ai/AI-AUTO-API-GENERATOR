"use client"

import * as React from "react"
import {
  SEED_CATALOG_DATASETS,
  SEED_DATASET_ROWS,
  queryDataset,
  GATEWAY_BASE_URL,
  defaultTenantContext
} from "@/lib/api"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Terminal,
  Download,
  Filter,
  Check,
  Copy,
  RefreshCw,
  Columns,
  ArrowUpDown,
  FileSpreadsheet,
  Code2,
  Database,
  Clock,
  ExternalLink
} from "lucide-react"

interface QuerySandboxViewProps {
  initialDatasetId?: string;
}

export function QuerySandboxView({ initialDatasetId }: QuerySandboxViewProps) {
  const [selectedDatasetId, setSelectedDatasetId] = React.useState(
    initialDatasetId || SEED_CATALOG_DATASETS[0].dataset_id
  );
  const [activeTab, setActiveTab] = React.useState<"table" | "code" | "schema">("table");
  const [selectedColumns, setSelectedColumns] = React.useState<string[]>([]);
  const [pageSize, setPageSize] = React.useState(10);
  const [rows, setRows] = React.useState<any[]>([]);
  const [totalRows, setTotalRows] = React.useState(0);
  const [columns, setColumns] = React.useState<string[]>([]);
  const [latencyMs, setLatencyMs] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const currentDataset =
    SEED_CATALOG_DATASETS.find((d) => d.dataset_id === selectedDatasetId) ||
    SEED_CATALOG_DATASETS[0];

  // Available column keys for the current dataset
  const availableColumns = React.useMemo(() => {
    const sampleRows = SEED_DATASET_ROWS[selectedDatasetId] || [];
    return sampleRows.length > 0 ? Object.keys(sampleRows[0]) : [];
  }, [selectedDatasetId]);

  // Execute Query
  const runQuery = async () => {
    setIsLoading(true);
    try {
      const res = await queryDataset(selectedDatasetId, {
        columns: selectedColumns.length > 0 ? selectedColumns : undefined,
        pageSize
      });
      setRows(res.rows);
      setTotalRows(res.total);
      setColumns(res.columns);
      setLatencyMs(res.latencyMs);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    setSelectedColumns([]);
  }, [selectedDatasetId]);

  React.useEffect(() => {
    runQuery();
  }, [selectedDatasetId, selectedColumns, pageSize]);

  const toggleColumn = (col: string) => {
    setSelectedColumns((prev) => {
      if (prev.includes(col)) {
        return prev.filter((c) => c !== col);
      } else {
        return [...prev, col];
      }
    });
  };

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(type);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Direct export download simulation
  const handleDownload = (format: string) => {
    const filename = `${currentDataset.dataset_id}.${format}`;
    const jsonStr = JSON.stringify(rows, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Generate code snippets
  const curlSnippet = `curl -X GET "${GATEWAY_BASE_URL}/api/v1/datasets/${selectedDatasetId}/query${
    selectedColumns.length > 0 ? `?columns=${selectedColumns.join(",")}` : ""
  }" \\
  -H "x-tenant-id: ${defaultTenantContext.tenantId}" \\
  -H "Authorization: Bearer YOUR_API_KEY"`;

  const pythonSnippet = `import requests

url = "${GATEWAY_BASE_URL}/api/v1/datasets/${selectedDatasetId}/query"
headers = {
    "x-tenant-id": "${defaultTenantContext.tenantId}",
    "Authorization": "Bearer YOUR_API_KEY"
}
params = {
    "columns": "${selectedColumns.join(",") || "all"}",
    "page_size": ${pageSize}
}

response = requests.get(url, headers=headers, params=params)
data = response.json()
print("Total rows:", data["pagination"]["total_rows"])
print("Rows preview:", data["data"])`;

  const nodeSnippet = `const res = await fetch("${GATEWAY_BASE_URL}/api/v1/datasets/${selectedDatasetId}/query", {
  headers: {
    "x-tenant-id": "${defaultTenantContext.tenantId}",
    "Authorization": "Bearer YOUR_API_KEY"
  }
});
const { data, pagination } = await res.json();
console.log(data);`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Terminal className="h-5 w-5 text-foreground" />
            Dataset Serving & Query Sandbox
          </h1>
          <p className="text-xs text-muted-foreground">
            Execute in-memory DuckDB columnar projections, sort clauses, and generate production API code.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Badge variant="outline" className="font-mono text-xs">
            Port :5005 &amp; Gateway :4000
          </Badge>
          <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
            <Clock className="h-3 w-3" />
            <span>{latencyMs}ms</span>
          </div>
        </div>
      </div>

      {/* Dataset Selector & Controls Card */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Dataset Picker */}
            <div className="flex-1 space-y-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-muted-foreground" />
                Active Target Dataset
              </label>
              <select
                value={selectedDatasetId}
                onChange={(e) => setSelectedDatasetId(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {SEED_CATALOG_DATASETS.map((d) => (
                  <option key={d.dataset_id} value={d.dataset_id}>
                    {d.name} ({d.domain} • {d.current_version})
                  </option>
                ))}
              </select>
            </div>

            {/* Downloads & Refresh */}
            <div className="flex items-end gap-2 pt-2 md:pt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={runQuery}
                disabled={isLoading}
                className="text-xs h-9 gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                <span>Re-query</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload("csv")}
                className="text-xs h-9 gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload("parquet")}
                className="text-xs h-9 gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Parquet</span>
              </Button>
            </div>
          </div>

          {/* Column Projection Selection */}
          <div className="space-y-1.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                <Columns className="h-3.5 w-3.5" />
                Column Projection (Click to filter selected columns):
              </span>
              {selectedColumns.length > 0 && (
                <button
                  onClick={() => setSelectedColumns([])}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline"
                >
                  Reset all ({availableColumns.length})
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {availableColumns.map((col) => {
                const isSelected = selectedColumns.includes(col);
                return (
                  <button
                    key={col}
                    onClick={() => toggleColumn(col)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors border ${
                      isSelected
                        ? "bg-foreground text-background border-foreground font-semibold"
                        : selectedColumns.length === 0
                        ? "bg-muted/60 text-foreground border-border hover:bg-muted"
                        : "bg-background text-muted-foreground border-border hover:bg-muted"
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs: Table Preview vs Developer Code Generation vs Schema */}
      <Tabs defaultValue="table" value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="table" className="text-xs gap-1.5">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Tabular Grid ({rows.length} rows)
            </TabsTrigger>
            <TabsTrigger value="code" className="text-xs gap-1.5">
              <Code2 className="h-3.5 w-3.5" />
              API Code Snippets
            </TabsTrigger>
            <TabsTrigger value="schema" className="text-xs gap-1.5">
              <Columns className="h-3.5 w-3.5" />
              Inferred Schema
            </TabsTrigger>
          </TabsList>

          <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
            Status: SERVING | Partition: DuckDB Arrow
          </span>
        </div>

        {/* Tab 1: Table */}
        <TabsContent value="table" className="pt-2">
          <Card>
            <div className="overflow-x-auto max-h-[460px]">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    {columns.map((col) => (
                      <TableHead key={col} className="font-mono text-xs font-semibold uppercase">
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length || 1} className="text-center py-8 text-muted-foreground">
                        No rows matching active projection.
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((row, idx) => (
                      <TableRow key={idx}>
                        {columns.map((col) => (
                          <TableCell key={col} className="font-mono text-xs py-2">
                            {row[col] !== undefined && row[col] !== null ? String(row[col]) : "-"}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <CardFooter className="flex items-center justify-between border-t border-border py-2.5 px-4 text-xs text-muted-foreground">
              <span>
                Showing {rows.length} of {totalRows} records
              </span>
              <span className="font-mono text-[11px]">
                Engine: DuckDB PyArrow Zero-Copy
              </span>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Tab 2: Code Snippets */}
        <TabsContent value="code" className="pt-2">
          <div className="space-y-4">
            {/* cURL */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-mono font-semibold">
                    cURL (Shell)
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => handleCopy(curlSnippet, "curl")}
                  >
                    {copiedCode === "curl" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCode === "curl" ? "Copied" : "Copy"}</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <pre className="p-3 rounded-md bg-muted/60 font-mono text-xs text-foreground overflow-x-auto border border-border">
                  {curlSnippet}
                </pre>
              </CardContent>
            </Card>

            {/* Python */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-mono font-semibold">
                    Python (requests)
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => handleCopy(pythonSnippet, "python")}
                  >
                    {copiedCode === "python" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCode === "python" ? "Copied" : "Copy"}</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <pre className="p-3 rounded-md bg-muted/60 font-mono text-xs text-foreground overflow-x-auto border border-border">
                  {pythonSnippet}
                </pre>
              </CardContent>
            </Card>

            {/* Node */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-mono font-semibold">
                    JavaScript / TypeScript (Fetch)
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => handleCopy(nodeSnippet, "node")}
                  >
                    {copiedCode === "node" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCode === "node" ? "Copied" : "Copy"}</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <pre className="p-3 rounded-md bg-muted/60 font-mono text-xs text-foreground overflow-x-auto border border-border">
                  {nodeSnippet}
                </pre>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 3: Schema */}
        <TabsContent value="schema" className="pt-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Column Data Types &amp; Inferred Constraints
              </CardTitle>
              <CardDescription className="text-xs">
                Parsed from Parquet metadata via Dataset Serving Service AST validator.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Column Name</TableHead>
                    <TableHead className="text-xs">Inferred Type</TableHead>
                    <TableHead className="text-xs">Nullable</TableHead>
                    <TableHead className="text-xs">Sample Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availableColumns.map((col) => {
                    const sampleVal = rows[0] ? rows[0][col] : "-";
                    const isNum = typeof sampleVal === "number";
                    const isBool = typeof sampleVal === "boolean";
                    const colType = isNum
                      ? Number.isInteger(sampleVal)
                        ? "INTEGER (int64)"
                        : "FLOAT (double)"
                      : isBool
                      ? "BOOLEAN"
                      : "VARCHAR / TEXT";
                    return (
                      <TableRow key={col}>
                        <TableCell className="font-mono text-xs font-semibold">
                          {col}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {colType}
                        </TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className="text-[10px]">
                            Nullable
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-foreground truncate max-w-[200px]">
                          {String(sampleVal)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
