"use client"

import * as React from "react"
import { Navbar } from "@/components/navbar"
import { Sidebar, NavigationTab } from "@/components/sidebar"
import { DiscoveryView } from "@/components/discovery-view"
import { CatalogView } from "@/components/catalog-view"
import { QuerySandboxView } from "@/components/query-sandbox-view"
import { ApiKeysView } from "@/components/api-keys-view"
import { SystemHealthView } from "@/components/system-health-view"
import { SEED_CATALOG_DATASETS } from "@/lib/api"

export default function Home() {
  const [activeTab, setActiveTab] = React.useState<NavigationTab>("discovery");
  const [targetDatasetId, setTargetDatasetId] = React.useState<string>(
    SEED_CATALOG_DATASETS[0].dataset_id
  );
  const [gatewayOnline, setGatewayOnline] = React.useState(true);

  const handleNavigateToQuery = (datasetId: string) => {
    setTargetDatasetId(datasetId);
    setActiveTab("query");
  };

  const handleNavigateToCatalog = () => {
    setActiveTab("catalog");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Bar */}
      <Navbar
        activeView={activeTab}
        onSelectView={(v) => setActiveTab(v as NavigationTab)}
        gatewayOnline={gatewayOnline}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          datasetCount={SEED_CATALOG_DATASETS.length}
        />

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {activeTab === "discovery" && (
            <DiscoveryView
              onNavigateToCatalog={handleNavigateToCatalog}
              onNavigateToQuery={handleNavigateToQuery}
            />
          )}

          {activeTab === "catalog" && (
            <CatalogView onNavigateToQuery={handleNavigateToQuery} />
          )}

          {activeTab === "query" && (
            <QuerySandboxView initialDatasetId={targetDatasetId} />
          )}

          {activeTab === "keys" && <ApiKeysView />}

          {activeTab === "health" && <SystemHealthView />}
        </main>
      </div>
    </div>
  );
}
