import clsx from "clsx";

const statusTone: Record<string, string> = {
  active: "bg-blue-50 text-blue-700 ring-blue-200",
  new: "bg-slate-100 text-slate-700 ring-slate-200",
  "in progress": "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200"
};

export function StatusBadge({ status }: { status: string }) {
  const tone = statusTone[status.toLowerCase()] ?? "bg-slate-100 text-slate-700 ring-slate-200";
  return (
    <span className={clsx("inline-flex items-center rounded px-2 py-1 text-xs font-medium ring-1", tone)}>
      {status}
    </span>
  );
}
