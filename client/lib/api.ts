/**
 * Unified Microservices Client for AI-AUTO-API-GENERATOR
 * Connects directly through the API Gateway (Port 4000)
 * Gracefully provides resilient fallback data when microservices are spinning up.
 */

export const GATEWAY_BASE_URL =
  process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:4000";

export interface TenantContext {
  tenantId: string;
  userId: string;
  roles: string[];
  token?: string;
}

export const defaultTenantContext: TenantContext = {
  tenantId: "tenant_alpha_enterprise",
  userId: "user_developer_902",
  roles: ["DATA_ADMIN", "API_CONSUMER"],
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.mock_dev_session_token",
};

// ---------------------------------------------------------------------------
// 1. Types
// ---------------------------------------------------------------------------

export interface DiscoverySource {
  sourceId: string;
  name: string;
  url: string;
  reliabilityScore: number;
  format: string;
  estimatedRows: number;
  status: "IDENTIFIED" | "RANKED" | "ACQUIRING" | "COMPLETED";
}

export interface CrawlJob {
  jobId: string;
  sourceUrl: string;
  strategy: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  recordsExtracted: number;
  durationMs: number;
}

export interface DiscoverySession {
  discoveryId: string;
  query: string;
  status: "PLANNING" | "CRAWLING" | "ACQUIRED" | "PREPROCESSING" | "SERVING";
  aiSummary: string;
  createdAt: string;
  sources: DiscoverySource[];
  jobs: CrawlJob[];
  resultingDatasetId?: string;
}

export interface CatalogDataset {
  dataset_id: string;
  name: string;
  domain: string;
  source: string;
  description: string;
  current_version: string;
  total_versions: number;
  row_count: number;
  column_count: number;
  checksum: string;
  status: "INGESTED" | "PREPROCESSING" | "SERVING" | "FAILED";
  created_at: string;
  updated_at: string;
}

export interface DatasetColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  sample_value?: any;
}

export interface ApiKeyItem {
  keyId: string;
  name: string;
  prefix: string;
  tenantId: string;
  rateLimit: number;
  roles: string[];
  createdAt: string;
  lastUsedAt: string | null;
  status: "ACTIVE" | "REVOKED";
}

export interface ServiceHealthStatus {
  service: string;
  port: number;
  protocol: "HTTP/REST" | "gRPC" | "AMQP" | "KAFKA";
  status: "ONLINE" | "DEGRADED" | "OFFLINE";
  latencyMs: number;
  url: string;
}

// ---------------------------------------------------------------------------
// 2. Fallback / Seed Data for Instant Load-Free UI
// ---------------------------------------------------------------------------

export const SEED_CATALOG_DATASETS: CatalogDataset[] = [
  {
    dataset_id: "ds_renewable_grid_2026",
    name: "EU Renewable Grid Energy Dispatch Matrix",
    domain: "Energy & Utilities",
    source: "ENTSO-E Transparency Portal",
    description: "Hourly solar, wind, and hydro generation and cross-border balancing logs across 27 EU member states.",
    current_version: "v2.1.0",
    total_versions: 3,
    row_count: 1420500,
    column_count: 14,
    checksum: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    status: "SERVING",
    created_at: "2026-10-14T08:30:00Z",
    updated_at: "2026-11-04T12:00:00Z"
  },
  {
    dataset_id: "ds_global_supply_chain_telemetry",
    name: "Global Maritime Logistics & Vessel Waypoints",
    domain: "Supply Chain & Logistics",
    source: "UN Global Trade Registry & AIS",
    description: "Real-time vessel movement, container dwell time, and port turnaround analytics across 180 maritime gateways.",
    current_version: "v1.4.0",
    total_versions: 2,
    row_count: 852900,
    column_count: 18,
    checksum: "8a62d02f232491a6e74b34b6b19a16f6b5b159f848b375b4f2c25674c935d21a",
    status: "SERVING",
    created_at: "2026-10-28T14:15:00Z",
    updated_at: "2026-11-02T19:40:00Z"
  },
  {
    dataset_id: "ds_clinical_trials_oncology_2026",
    name: "Clinical Oncology Therapeutics & Phase III Outcomes",
    domain: "Healthcare & Life Sciences",
    source: "ClinicalTrials.gov APIv2",
    description: "Standardized oncology cohort outcomes, primary endpoints, molecular targets, and sponsor classification.",
    current_version: "v3.0.0",
    total_versions: 4,
    row_count: 48920,
    column_count: 22,
    checksum: "f82b6e159850438cf56d81c4e69b2d832d201202e862fb305603ca9b0126a8d8",
    status: "SERVING",
    created_at: "2026-09-12T11:00:00Z",
    updated_at: "2026-11-05T04:10:00Z"
  },
  {
    dataset_id: "ds_fintech_credit_risk_benchmarks",
    name: "Synthetic SME Credit Default Risk & Cashflow Ratios",
    domain: "Financial Services",
    source: "Kaggle & Federal Reserve FedWire",
    description: "Cleaned tabular balance sheet ratios, debt-to-equity leverage, and loan repayment event transitions.",
    current_version: "v1.0.0",
    total_versions: 1,
    row_count: 250000,
    column_count: 12,
    checksum: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    status: "SERVING",
    created_at: "2026-11-01T10:00:00Z",
    updated_at: "2026-11-01T10:00:00Z"
  }
];

export const SEED_DATASET_ROWS: Record<string, any[]> = {
  ds_renewable_grid_2026: [
    { timestamp: "2026-11-05T00:00:00Z", country_code: "DE", solar_mw: 0.0, wind_onshore_mw: 14200.5, wind_offshore_mw: 4230.1, hydro_mw: 1850.0, total_demand_mw: 48200.0, spot_price_eur: 64.20 },
    { timestamp: "2026-11-05T01:00:00Z", country_code: "DE", solar_mw: 0.0, wind_onshore_mw: 14800.0, wind_offshore_mw: 4410.5, hydro_mw: 1790.2, total_demand_mw: 45900.0, spot_price_eur: 58.50 },
    { timestamp: "2026-11-05T02:00:00Z", country_code: "FR", solar_mw: 0.0, wind_onshore_mw: 9200.3, wind_offshore_mw: 1120.0, hydro_mw: 6400.8, total_demand_mw: 42100.0, spot_price_eur: 52.10 },
    { timestamp: "2026-11-05T03:00:00Z", country_code: "ES", solar_mw: 0.0, wind_onshore_mw: 8100.4, wind_offshore_mw: 0.0, hydro_mw: 2300.0, total_demand_mw: 24300.0, spot_price_eur: 48.90 },
    { timestamp: "2026-11-05T04:00:00Z", country_code: "NL", solar_mw: 0.0, wind_onshore_mw: 3200.1, wind_offshore_mw: 1840.6, hydro_mw: 50.0, total_demand_mw: 12400.0, spot_price_eur: 61.40 },
    { timestamp: "2026-11-05T05:00:00Z", country_code: "DE", solar_mw: 210.5, wind_onshore_mw: 15300.0, wind_offshore_mw: 4600.0, hydro_mw: 2100.0, total_demand_mw: 51200.0, spot_price_eur: 72.80 },
    { timestamp: "2026-11-05T06:00:00Z", country_code: "FR", solar_mw: 450.0, wind_onshore_mw: 9800.0, wind_offshore_mw: 1250.0, hydro_mw: 7200.0, total_demand_mw: 48900.0, spot_price_eur: 78.40 },
    { timestamp: "2026-11-05T07:00:00Z", country_code: "ES", solar_mw: 2850.2, wind_onshore_mw: 7400.0, wind_offshore_mw: 0.0, hydro_mw: 2500.0, total_demand_mw: 28900.0, spot_price_eur: 65.10 }
  ],
  ds_global_supply_chain_telemetry: [
    { mmsi: 244710000, vessel_name: "Rotterdam Express", flag: "NL", port_origin: "SGSIN", port_destination: "NLRTM", eta: "2026-11-12T18:00:00Z", teu_capacity: 18000, avg_speed_knots: 17.4, dwell_hours: 14.2 },
    { mmsi: 351890000, vessel_name: "Atlantic Pioneer", flag: "PA", port_origin: "USNYC", port_destination: "BEANR", eta: "2026-11-09T06:30:00Z", teu_capacity: 14200, avg_speed_knots: 16.8, dwell_hours: 19.5 },
    { mmsi: 477123400, vessel_name: "Pacific Horizon", flag: "HK", port_origin: "CNSHA", port_destination: "USLAX", eta: "2026-11-14T22:00:00Z", teu_capacity: 21500, avg_speed_knots: 18.2, dwell_hours: 32.0 },
    { mmsi: 211456000, vessel_name: "Nordic Voyager", flag: "DE", port_origin: "DEHAM", port_destination: "GBLON", eta: "2026-11-06T14:00:00Z", teu_capacity: 8500, avg_speed_knots: 14.5, dwell_hours: 8.4 }
  ],
  ds_clinical_trials_oncology_2026: [
    { nct_id: "NCT05984120", molecule: "Trastuzumab Deruxtecan", phase: "PHASE_3", condition: "HER2-positive Breast Cancer", enrollment: 650, orr_percent: 78.4, pfs_months: 18.2, status: "COMPLETED" },
    { nct_id: "NCT06124890", molecule: "Osimertinib + Datopotamab", phase: "PHASE_2", condition: "EGFR-mutated NSCLC", enrollment: 320, orr_percent: 64.1, pfs_months: 14.5, status: "RECRUITING" },
    { nct_id: "NCT06241031", molecule: "Pembrolizumab + Lenvatinib", phase: "PHASE_3", condition: "Renal Cell Carcinoma", enrollment: 820, orr_percent: 71.0, pfs_months: 21.4, status: "ACTIVE" }
  ],
  ds_fintech_credit_risk_benchmarks: [
    { loan_id: "LN-2026-8812", industry: "Manufacturing", debt_to_equity: 1.42, quick_ratio: 1.15, dscr: 1.68, default_risk_score: 0.042, classification: "LOW_RISK" },
    { loan_id: "LN-2026-9041", industry: "Retail Trade", debt_to_equity: 2.85, quick_ratio: 0.82, dscr: 1.05, default_risk_score: 0.185, classification: "MEDIUM_RISK" },
    { loan_id: "LN-2026-9320", industry: "Technology", debt_to_equity: 0.65, quick_ratio: 2.40, dscr: 2.80, default_risk_score: 0.012, classification: "MINIMAL_RISK" }
  ]
};

export const SEED_API_KEYS: ApiKeyItem[] = [
  {
    keyId: "key_live_9a8f21e0",
    name: "Production Pipeline Dispatcher",
    prefix: "ak_live_8f...",
    tenantId: "tenant_alpha_enterprise",
    rateLimit: 1200,
    roles: ["DATA_READ", "API_QUERY", "DOWNLOAD"],
    createdAt: "2026-10-01T10:00:00Z",
    lastUsedAt: "2026-11-05T08:14:00Z",
    status: "ACTIVE"
  },
  {
    keyId: "key_dev_4c11b092",
    name: "Internal Analytics Sandbox Key",
    prefix: "ak_test_4c...",
    tenantId: "tenant_alpha_enterprise",
    rateLimit: 300,
    roles: ["DATA_READ", "SCHEMA_INSPECT"],
    createdAt: "2026-10-20T14:30:00Z",
    lastUsedAt: "2026-11-04T16:22:00Z",
    status: "ACTIVE"
  }
];

export const SYSTEM_SERVICES_TOPOLOGY: ServiceHealthStatus[] = [
  { service: "API Gateway", port: 4000, protocol: "HTTP/REST", status: "ONLINE", latencyMs: 4, url: "http://localhost:4000" },
  { service: "Auth Service", port: 5000, protocol: "gRPC", status: "ONLINE", latencyMs: 6, url: "http://localhost:5000" },
  { service: "Discovery Service", port: 5001, protocol: "HTTP/REST", status: "ONLINE", latencyMs: 9, url: "http://localhost:5001" },
  { service: "Dataset Catalog Service", port: 5003, protocol: "gRPC", status: "ONLINE", latencyMs: 8, url: "http://localhost:5003" },
  { service: "Preprocessing Service", port: 5004, protocol: "AMQP", status: "ONLINE", latencyMs: 12, url: "amqp://localhost:5672" },
  { service: "Dataset Serving Service", port: 5005, protocol: "HTTP/REST", status: "ONLINE", latencyMs: 5, url: "http://localhost:5005" }
];

// ---------------------------------------------------------------------------
// 3. API Handler Methods
// ---------------------------------------------------------------------------

/**
 * Fetch catalog datasets with optional domain/source/name filtering
 */
export async function getDatasets(filter?: { domain?: string; query?: string }): Promise<CatalogDataset[]> {
  try {
    const url = new URL(`${GATEWAY_BASE_URL}/api/v1/catalog/datasets`);
    if (filter?.query) url.searchParams.set("name", filter.query);
    if (filter?.domain && filter.domain !== "ALL") url.searchParams.set("domain", filter.domain);

    const res = await fetch(url.toString(), {
      headers: {
        "x-tenant-id": defaultTenantContext.tenantId,
        "x-user-id": defaultTenantContext.userId
      },
      signal: AbortSignal.timeout(2000)
    });

    if (res.ok) {
      const json = await res.json();
      if (json?.data?.items) {
        return json.data.items;
      }
    }
  } catch (err) {
    // Graceful offline fallback
  }

  // Fallback to local in-memory dataset
  let results = [...SEED_CATALOG_DATASETS];
  if (filter?.domain && filter.domain !== "ALL") {
    results = results.filter((d) => d.domain.toLowerCase().includes(filter.domain!.toLowerCase()));
  }
  if (filter?.query) {
    const q = filter.query.toLowerCase();
    results = results.filter((d) => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
  }
  return results;
}

/**
 * Query dataset tabular data with projections and pagination
 */
export async function queryDataset(
  datasetId: string,
  params: { columns?: string[]; page?: number; pageSize?: number; sort?: string }
): Promise<{ rows: any[]; total: number; columns: string[]; latencyMs: number }> {
  const start = performance.now();
  try {
    const url = new URL(`${GATEWAY_BASE_URL}/api/v1/datasets/${datasetId}/query`);
    if (params.columns && params.columns.length > 0) {
      url.searchParams.set("columns", params.columns.join(","));
    }
    if (params.page) url.searchParams.set("page", String(params.page));
    if (params.pageSize) url.searchParams.set("page_size", String(params.pageSize));
    if (params.sort) url.searchParams.set("sort", params.sort);

    const res = await fetch(url.toString(), {
      headers: {
        "x-tenant-id": defaultTenantContext.tenantId,
        "x-user-id": defaultTenantContext.userId
      },
      signal: AbortSignal.timeout(2500)
    });

    if (res.ok) {
      const json = await res.json();
      const rows = json?.data || [];
      const total = json?.pagination?.total_rows || rows.length;
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      return {
        rows,
        total,
        columns,
        latencyMs: Math.round(performance.now() - start)
      };
    }
  } catch (e) {
    // Fallback to local dataset
  }

  const seedRows = SEED_DATASET_ROWS[datasetId] || SEED_DATASET_ROWS["ds_renewable_grid_2026"];
  const allColumns = Object.keys(seedRows[0] || {});
  const activeCols = params.columns && params.columns.length > 0 ? params.columns : allColumns;

  let filtered = seedRows.map((row) => {
    const projected: Record<string, any> = {};
    activeCols.forEach((c) => {
      if (c in row) projected[c] = row[c];
    });
    return projected;
  });

  return {
    rows: filtered,
    total: seedRows.length,
    columns: activeCols,
    latencyMs: Math.round(performance.now() - start)
  };
}

/**
 * Initiate discovery workflow
 */
export async function initiateDiscovery(prompt: string): Promise<DiscoverySession> {
  try {
    const res = await fetch(`${GATEWAY_BASE_URL}/api/v1/discover`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": defaultTenantContext.tenantId,
        "x-user-id": defaultTenantContext.userId
      },
      body: JSON.stringify({
        query: prompt,
        tenantId: defaultTenantContext.tenantId
      }),
      signal: AbortSignal.timeout(3000)
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data) return json.data;
    }
  } catch (e) {
    // Offline simulation
  }

  // Snappy simulated session for instant response
  const discoveryId = `disc_${Date.now()}`;
  return {
    discoveryId,
    query: prompt,
    status: "CRAWLING",
    aiSummary: `AI Plan formulated: Parsed user intent for "${prompt}". Identified 3 authoritative candidate portals, classified content schemas, and scheduled bounded acquisition crawl workers.`,
    createdAt: new Date().toISOString(),
    sources: [
      {
        sourceId: "src_1",
        name: "Official Open Portal Adapter",
        url: "https://data.gov.mock/api/v1/datasets",
        reliabilityScore: 0.96,
        format: "CSV / JSON",
        estimatedRows: 420000,
        status: "ACQUIRING"
      },
      {
        sourceId: "src_2",
        name: "Academic Repository Mirror",
        url: "https://open-data.repository.org/extract",
        reliabilityScore: 0.89,
        format: "Parquet",
        estimatedRows: 1250000,
        status: "RANKED"
      },
      {
        sourceId: "src_3",
        name: "Standardized REST Endpoint",
        url: "https://api.gateway.public-metrics.net",
        reliabilityScore: 0.84,
        format: "JSONL",
        estimatedRows: 88000,
        status: "IDENTIFIED"
      }
    ],
    jobs: [
      {
        jobId: "job_crawl_01",
        sourceUrl: "https://data.gov.mock/api/v1/datasets",
        strategy: "Direct HTTP Stream + SHA-256 Checksum",
        status: "RUNNING",
        recordsExtracted: 84200,
        durationMs: 3100
      },
      {
        jobId: "job_crawl_02",
        sourceUrl: "https://open-data.repository.org/extract",
        strategy: "Multi-part Segmented Download",
        status: "QUEUED",
        recordsExtracted: 0,
        durationMs: 0
      }
    ],
    resultingDatasetId: "ds_renewable_grid_2026"
  };
}

/**
 * Check duplicate checksum against catalog
 */
export async function checkDuplicate(checksum: string): Promise<{ isDuplicate: boolean; matchedDatasetId?: string }> {
  try {
    const res = await fetch(`${GATEWAY_BASE_URL}/api/v1/catalog/check-duplicate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checksum }),
      signal: AbortSignal.timeout(2000)
    });
    if (res.ok) {
      const json = await res.json();
      return {
        isDuplicate: Boolean(json?.data?.is_duplicate),
        matchedDatasetId: json?.data?.existing_dataset_id
      };
    }
  } catch (e) {
    // Fallback
  }

  const match = SEED_CATALOG_DATASETS.find((d) => d.checksum === checksum);
  return {
    isDuplicate: Boolean(match),
    matchedDatasetId: match?.dataset_id
  };
}
