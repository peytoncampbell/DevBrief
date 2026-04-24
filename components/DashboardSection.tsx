import type { ScoredAttentionItem } from "@/types/devbrief";
import { ItemCard } from "./ItemCard";

export function DashboardSection({
  title,
  description,
  items,
  compact = false
}: {
  title: string;
  description: string;
  items: ScoredAttentionItem[];
  compact?: boolean;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        <span className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-line">
          {items.length}
        </span>
      </div>
      {items.length ? (
        <div className="grid gap-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} compact={compact} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-sm text-muted">
          Nothing needs attention in this section.
        </div>
      )}
    </section>
  );
}
