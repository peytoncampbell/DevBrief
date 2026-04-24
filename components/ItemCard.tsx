import { ArrowUpRight, GitPullRequest, ListChecks } from "lucide-react";
import type { ScoredAttentionItem } from "@/types/devbrief";
import { StatusBadge } from "./StatusBadge";

function formatUpdated(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(date));
}

export function ItemCard({ item, compact = false }: { item: ScoredAttentionItem; compact?: boolean }) {
  const Icon = item.type === "Pull Request" ? GitPullRequest : ListChecks;

  return (
    <article className="group rounded-lg border border-line bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-soft">
      <div className="flex items-start gap-3">
        <div className="mt-1 grid size-9 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-700">
          <Icon size={18} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white">{item.reason}</span>
            <StatusBadge status={item.status} />
          </div>
          <h3 className="mt-3 text-sm font-semibold leading-5 text-ink sm:text-base">{item.title}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span>{item.type}</span>
            <span>{item.source}</span>
            {item.repositoryName ? <span>{item.repositoryName}</span> : null}
            <span>Updated {formatUpdated(item.lastUpdatedAt)}</span>
          </div>
          {!compact ? (
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500">Priority score {item.score}</span>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-line px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Open
                <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
