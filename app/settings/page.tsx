"use client";

import { useEffect, useState } from "react";
import { PlugZap, Save } from "lucide-react";
import type { SettingsResponse } from "@/types/devbrief";

type FormState = {
  organization: string;
  project: string;
  userIdentity: string;
  personalAccessToken: string;
};

const initialForm: FormState = {
  organization: "",
  project: "",
  userIdentity: "",
  personalAccessToken: ""
};

export default function SettingsPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [hasToken, setHasToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      const response = await fetch("/api/settings", { cache: "no-store" });
      const settings = (await response.json()) as SettingsResponse;
      setForm({
        organization: settings.organization,
        project: settings.project,
        userIdentity: settings.userIdentity,
        personalAccessToken: ""
      });
      setHasToken(settings.hasPersonalAccessToken);
      setLoading(false);
    }

    void loadSettings();
  }, []);

  async function save() {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Unable to save settings.");
      setHasToken(true);
      setForm((current) => ({ ...current, personalAccessToken: "" }));
      setMessage("Settings saved locally. Refresh the dashboard to load Azure DevOps data.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function testConnection() {
    setTesting(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/azure/test-connection", { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Connection test failed.");
      setMessage(`Connection succeeded for ${body.organization}/${body.project}.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Connection test failed.");
    } finally {
      setTesting(false);
    }
  }

  const disabled = saving || !form.organization || !form.project || !form.userIdentity || !form.personalAccessToken;

  if (loading) {
    return <div className="h-80 animate-pulse rounded-lg bg-white ring-1 ring-line" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Local settings</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">Connect Azure DevOps</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Settings are stored in your local `.devbrief/devbrief.sqlite` database for development. The stored PAT is never
          returned to the browser. The Projects page is the primary workspace manager.
        </p>
      </div>

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Organization name
            <input
              value={form.organization}
              onChange={(event) => setForm({ ...form, organization: event.target.value })}
              placeholder="contoso"
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Project name
            <input
              value={form.project}
              onChange={(event) => setForm({ ...form, project: event.target.value })}
              placeholder="Engineering"
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            User email or display name
            <input
              value={form.userIdentity}
              onChange={(event) => setForm({ ...form, userIdentity: event.target.value })}
              placeholder="you@example.com"
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Personal Access Token
            <input
              value={form.personalAccessToken}
              onChange={(event) => setForm({ ...form, personalAccessToken: event.target.value })}
              placeholder={hasToken ? "A token is saved locally. Enter a new one to replace it." : "Paste PAT"}
              type="password"
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        {message ? <p className="mt-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p> : null}
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => void save()}
            disabled={disabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
          >
            <Save size={16} aria-hidden />
            {saving ? "Saving..." : "Save settings"}
          </button>
          <button
            onClick={() => void testConnection()}
            disabled={testing || !hasToken}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400 sm:w-auto"
          >
            <PlugZap size={16} aria-hidden />
            {testing ? "Testing..." : "Test connection"}
          </button>
        </div>
      </section>
    </div>
  );
}
