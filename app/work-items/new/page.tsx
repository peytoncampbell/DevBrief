"use client";

import { useState } from "react";
import { ExternalLink, PlusCircle } from "lucide-react";
import type { CreateWorkItemResponse } from "@/types/devbrief";

const workItemTypes = ["Bug", "Task", "User Story", "Feature"] as const;

export default function NewWorkItemPage() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<(typeof workItemTypes)[number]>("Task");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("3");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<CreateWorkItemResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createWorkItem() {
    setSaving(true);
    setCreated(null);
    setError(null);
    try {
      const response = await fetch("/api/work-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          type,
          description,
          priority: priority ? Number(priority) : undefined,
          assignedTo
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Unable to create work item.");
      setCreated(body.item as CreateWorkItemResponse);
      setTitle("");
      setDescription("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create work item.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Create</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">New Work Item</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Create an Azure Boards item in the active DevBrief project.
        </p>
      </div>

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Type
              <select
                value={type}
                onChange={(event) => setType(event.target.value as typeof type)}
                className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
              >
                {workItemTypes.map((itemType) => (
                  <option key={itemType}>{itemType}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Priority
              <input
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                type="number"
                min="1"
                max="4"
                className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Assigned to
            <input
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              placeholder="Optional email or display name"
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              className="rounded-md border border-line px-3 py-2 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        {created ? (
          <a
            href={created.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex items-center justify-between rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-800"
          >
            Created work item #{created.id}
            <ExternalLink size={15} aria-hidden />
          </a>
        ) : null}
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}

        <button
          onClick={() => void createWorkItem()}
          disabled={saving || !title}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        >
          <PlusCircle size={16} aria-hidden />
          {saving ? "Creating..." : "Create work item"}
        </button>
      </section>
    </div>
  );
}
