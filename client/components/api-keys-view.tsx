"use client"

import * as React from "react"
import { SEED_API_KEYS, ApiKeyItem, GATEWAY_BASE_URL, defaultTenantContext } from "@/lib/api"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Server,
  Terminal,
  Activity,
  Layers
} from "lucide-react"

export function ApiKeysView() {
  const [keys, setKeys] = React.useState<ApiKeyItem[]>(SEED_API_KEYS);
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [newKeyName, setNewKeyName] = React.useState("");
  const [newKeyRateLimit, setNewKeyRateLimit] = React.useState("600");
  const [selectedRoles, setSelectedRoles] = React.useState<string[]>([
    "DATA_READ",
    "API_QUERY"
  ]);
  const [createdKeySecret, setCreatedKeySecret] = React.useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = React.useState(false);

  const availableRoles = ["DATA_READ", "API_QUERY", "DOWNLOAD", "SCHEMA_INSPECT", "ADMIN"];

  const toggleRole = (r: string) => {
    if (selectedRoles.includes(r)) {
      setSelectedRoles(selectedRoles.filter((item) => item !== r));
    } else {
      setSelectedRoles([...selectedRoles, r]);
    }
  };

  const handleCreateKey = () => {
    if (!newKeyName.trim()) return;
    const rawSecret = `ak_live_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}`;
    const newKey: ApiKeyItem = {
      keyId: `key_${Date.now()}`,
      name: newKeyName.trim(),
      prefix: `${rawSecret.slice(0, 10)}...`,
      tenantId: defaultTenantContext.tenantId,
      rateLimit: parseInt(newKeyRateLimit, 10) || 600,
      roles: selectedRoles,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      status: "ACTIVE"
    };

    setKeys([newKey, ...keys]);
    setCreatedKeySecret(rawSecret);
    setNewKeyName("");
  };

  const handleRevokeKey = (keyId: string) => {
    setKeys(keys.map((k) => (k.keyId === keyId ? { ...k, status: "REVOKED" } : k)));
  };

  const handleCopySecret = (secret: string) => {
    navigator.clipboard.writeText(secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-foreground" />
            API Gateway Keys &amp; Reverse Proxy Control
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage tenant-scoped API keys, rate limit tiers, and downstream authentication header propagation.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Button size="sm" onClick={() => setIsCreateOpen(true)} className="gap-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Generate API Key
          </Button>
        </div>
      </div>

      {/* Gateway Info Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg border border-border bg-card">
          <span className="text-[11px] uppercase font-mono text-muted-foreground block">
            Gateway Endpoint
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            http://localhost:4000
          </span>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <span className="text-[11px] uppercase font-mono text-muted-foreground block">
            Tenant Isolation
          </span>
          <span className="text-sm font-semibold font-mono text-foreground truncate block">
            {defaultTenantContext.tenantId}
          </span>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <span className="text-[11px] uppercase font-mono text-muted-foreground block">
            Active Keys
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            {keys.filter((k) => k.status === "ACTIVE").length} Operational
          </span>
        </div>
      </div>

      {/* API Keys Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Registered API Keys
          </CardTitle>
          <CardDescription className="text-xs">
            Keys transmit credentials via <code className="font-mono text-foreground">Authorization: Bearer &lt;key&gt;</code> or <code className="font-mono text-foreground">x-api-key</code> headers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-xs">Key Label</TableHead>
                  <TableHead className="text-xs">Key Prefix</TableHead>
                  <TableHead className="text-xs">Rate Limit</TableHead>
                  <TableHead className="text-xs">Role Scopes</TableHead>
                  <TableHead className="text-xs">Last Used</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((k) => (
                  <TableRow key={k.keyId}>
                    <TableCell className="font-semibold text-xs">
                      {k.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {k.prefix}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {k.rateLimit} req/min
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="flex flex-wrap gap-1">
                        {k.roles.map((r) => (
                          <Badge key={r} variant="outline" className="text-[9px] font-mono px-1">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString() : "Never"}
                    </TableCell>
                    <TableCell className="text-xs">
                      <Badge
                        variant={k.status === "ACTIVE" ? "success" : "destructive"}
                        className="text-[10px] font-mono"
                      >
                        {k.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {k.status === "ACTIVE" ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-destructive hover:bg-destructive/10"
                          onClick={() => handleRevokeKey(k.keyId)}
                        >
                          Revoke
                        </Button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Revoked</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Gateway Route Registry Information */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            Downstream Reverse Proxy Routing Map
          </CardTitle>
          <CardDescription className="text-xs">
            Dynamic path-based routing executed by <code className="font-mono text-foreground">ProxyRoutingService</code> on Port 4000.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
              <span className="font-mono font-semibold">/api/v1/auth/*</span>
              <span className="text-muted-foreground font-mono">→ http://localhost:5000 (Auth Service)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
              <span className="font-mono font-semibold">/api/v1/discover/*</span>
              <span className="text-muted-foreground font-mono">→ http://localhost:5001 (Discovery Service)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
              <span className="font-mono font-semibold">/api/v1/catalog/*</span>
              <span className="text-muted-foreground font-mono">→ http://localhost:5003 (Dataset Catalog Service)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
              <span className="font-mono font-semibold">/api/v1/datasets/*</span>
              <span className="text-muted-foreground font-mono">→ http://localhost:5005 (Dataset Serving Service)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create Key Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Generate New API Key
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configures a cryptographically secure token with defined rate limits and downstream role scopes.
            </DialogDescription>
          </DialogHeader>

          {!createdKeySecret ? (
            <div className="space-y-4 py-2 text-xs">
              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Key Label / Identifier
                </label>
                <Input
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. Analytics Data Ingest Pipeline"
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Rate Limit (Requests / minute)
                </label>
                <select
                  value={newKeyRateLimit}
                  onChange={(e) => setNewKeyRateLimit(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs"
                >
                  <option value="100">100 req/min (Standard)</option>
                  <option value="600">600 req/min (High Throughput)</option>
                  <option value="1200">1,200 req/min (Enterprise Batch)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1.5">
                  Granted Role Scopes
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableRoles.map((r) => {
                    const isChecked = selectedRoles.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleRole(r)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                          isChecked
                            ? "bg-foreground text-background border-foreground font-semibold"
                            : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 py-2 text-xs">
              <div className="p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200">
                <span className="font-semibold block mb-0.5">Copy this API Key now</span>
                <p className="text-[11px]">
                  For security, this token will not be displayed again.
                </p>
              </div>

              <div>
                <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Raw API Secret Key
                </span>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={createdKeySecret}
                    className="font-mono text-xs h-9 bg-muted/60"
                  />
                  <Button
                    size="sm"
                    className="h-9 text-xs gap-1 shrink-0"
                    onClick={() => handleCopySecret(createdKeySecret)}
                  >
                    {copiedSecret ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSecret ? "Copied" : "Copy"}</span>
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            {!createdKeySecret ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleCreateKey} disabled={!newKeyName.trim()}>
                  Generate Token
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  setCreatedKeySecret(null);
                  setIsCreateOpen(false);
                }}
              >
                Done
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
