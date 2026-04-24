import { Sparkles } from "lucide-react";

export function DailySummary({ summary, isMock }: { summary: string; isMock: boolean }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-md bg-blue-50 text-accent">
          <Sparkles size={18} aria-hidden />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Daily summary</h2>
            {isMock ? (
              <span className="rounded bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                Mock data
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-base leading-7 text-ink">{summary}</p>
        </div>
      </div>
    </section>
  );
}
