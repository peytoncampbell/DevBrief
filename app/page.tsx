"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw, RotateCw } from "lucide-react";
import { DailySummary } from "@/components/DailySummary";
import { DashboardSection } from "@/components/DashboardSection";
import type { DashboardData } from "@/types/devbrief";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load dashboard data.");
      setData((await response.json()) as DashboardData);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  async function syncDashboard() {
    setSyncing(true);
    setError(null);
    try {
      const response = await fetch("/api/sync", { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Unable to sync Azure DevOps data.");
      await loadDashboard();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sync Azure DevOps data.");
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-lg bg-white ring-1 ring-line" />
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-lg bg-white ring-1 ring-line" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-800">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle size={18} aria-hidden />
          Dashboard unavailable
        </div>
        <p className="mt-2 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent">Today&apos;s Focus</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">What needs attention now</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            DevBrief ranks Azure DevOps work by review waits, priority, recent changes, assignment, and stale age.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => void syncDashboard()}
            disabled={syncing}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:bg-slate-300"
          >
            <RotateCw size={16} aria-hidden />
            {syncing ? "Syncing..." : "Sync Azure"}
          </button>
          <button
            onClick={() => void loadDashboard()}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            <RefreshCw size={16} aria-hidden />
            Refresh
          </button>
        </div>
      </div>

      {data.activeProject || data.lastSync ? (
        <div className="grid gap-3 rounded-lg border border-line bg-white p-4 text-sm text-slate-700 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Active project</p>
            <p className="mt-1 font-medium">{data.activeProject?.name ?? "None"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Data source</p>
            <p className="mt-1 font-medium">{data.isMock ? "Mock fallback" : "SQLite cache"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Last sync</p>
            <p className="mt-1 font-medium">
              {data.lastSync ? `${data.lastSync.status} · ${new Date(data.lastSync.completedAt).toLocaleString()}` : "Never"}
            </p>
          </div>
        </div>
      ) : null}

      {data.error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {data.error}
        </div>
      ) : null}

      {!data.settingsConfigured ? (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          Add Azure DevOps settings when you are ready. The dashboard is currently using polished mock data.
        </div>
      ) : null}

      <DailySummary summary={data.summary} isMock={data.isMock} />

      <DashboardSection
        title="Today's Focus"
        description="Highest scoring items across work and pull requests."
        items={data.todayFocus}
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <DashboardSection
          title="Assigned Work Items"
          description="Active Azure Boards items assigned to you."
          items={data.assignedWorkItems}
          compact
        />
        <DashboardSection
          title="PRs Waiting For My Review"
          description="Active pull requests where your review is still pending."
          items={data.prsWaitingForReview}
          compact
        />
        <DashboardSection
          title="PRs Created By Me"
          description="Open pull requests created by the configured user."
          items={data.prsCreatedByMe}
          compact
        />
        <DashboardSection
          title="Recently Updated Items"
          description="Items changed within the last two days."
          items={data.recentlyUpdated}
          compact
        />
      </div>
    </div>
  );
}
