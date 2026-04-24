"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FolderKanban, Save } from "lucide-react";
import type { ProjectResponse } from "@/types/devbrief";

type FormState = {
  id?: string;
  name: string;
  organization: string;
  project: string;
  userIdentity: string;
  personalAccessToken: string;
};

const emptyForm: FormState = {
  name: "",
  organization: "",
  project: "",
  userIdentity: "",
  personalAccessToken: ""
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects() {
    const response = await fetch("/api/projects", { cache: "no-store" });
    const body = (await response.json()) as { projects: ProjectResponse[] };
    setProjects(body.projects);
    setLoading(false);
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  function editProject(project: ProjectResponse) {
    setForm({
      id: project.id,
      name: project.name,
      organization: project.organization,
      project: project.project,
      userIdentity: project.userIdentity,
      personalAccessToken: ""
    });
  }

  async function saveProject() {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, setActive: true })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Unable to save project.");
      setForm(emptyForm);
      setMessage("Project saved and activated.");
      await loadProjects();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function activateProject(id: string) {
    await fetch("/api/project-active", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    await loadProjects();
  }

  const disabled = saving || !form.name || !form.organization || !form.project || !form.userIdentity || (!form.id && !form.personalAccessToken);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        <div>
          <p className="text-sm font-medium text-accent">Workspaces</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">Projects</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Each DevBrief project maps to one Azure DevOps organization and project connection.
          </p>
        </div>

        {loading ? (
          <div className="h-48 animate-pulse rounded-lg bg-white ring-1 ring-line" />
        ) : projects.length ? (
          <div className="grid gap-3">
            {projects.map((project) => (
              <article key={project.id} className="rounded-lg border border-line bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{project.name}</h2>
                      {project.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                          <CheckCircle2 size={13} aria-hidden />
                          Active
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      {project.organization}/{project.project} · {project.userIdentity}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      PAT {project.hasPersonalAccessToken ? "saved locally" : "missing"} · Updated{" "}
                      {new Date(project.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      onClick={() => editProject(project)}
                      className="rounded-md border border-line px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    {!project.isActive ? (
                      <button
                        onClick={() => void activateProject(project.id)}
                        className="rounded-md bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        Activate
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-muted">
            No projects yet. Add your first Azure DevOps connection.
          </div>
        )}
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <FolderKanban size={18} aria-hidden />
          <h2 className="font-semibold text-ink">{form.id ? "Edit project" : "New project"}</h2>
        </div>
        <div className="mt-5 grid gap-4">
          {(["name", "organization", "project", "userIdentity"] as const).map((field) => (
            <label key={field} className="grid gap-2 text-sm font-medium text-slate-700">
              {field === "userIdentity" ? "User email or display name" : field[0].toUpperCase() + field.slice(1)}
              <input
                value={form[field]}
                onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
              />
            </label>
          ))}
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Personal Access Token
            <input
              value={form.personalAccessToken}
              onChange={(event) => setForm({ ...form, personalAccessToken: event.target.value })}
              type="password"
              placeholder={form.id ? "Leave blank to keep existing token" : "Paste PAT"}
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>
        {message ? <p className="mt-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p> : null}
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}
        <button
          onClick={() => void saveProject()}
          disabled={disabled}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save size={16} aria-hidden />
          {saving ? "Saving..." : "Save and activate"}
        </button>
      </section>
    </div>
  );
}
