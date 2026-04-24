import Link from "next/link";
import { FolderKanban, PlusCircle, Settings, LayoutDashboard } from "lucide-react";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-md bg-ink text-sm font-semibold text-white">DB</div>
            <div>
              <p className="text-base font-semibold leading-tight text-ink">DevBrief</p>
              <p className="text-xs text-muted">Engineering command center</p>
            </div>
          </Link>
          <nav className="flex items-center gap-1 rounded-md border border-line bg-white p-1 text-sm shadow-sm">
            <Link
              href="/"
              className="flex items-center gap-2 rounded px-3 py-2 text-slate-700 transition hover:bg-slate-100"
            >
              <LayoutDashboard size={16} aria-hidden />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link
              href="/settings"
              className="flex items-center gap-2 rounded px-3 py-2 text-slate-700 transition hover:bg-slate-100"
            >
              <Settings size={16} aria-hidden />
              <span className="hidden sm:inline">Settings</span>
            </Link>
            <Link
              href="/projects"
              className="flex items-center gap-2 rounded px-3 py-2 text-slate-700 transition hover:bg-slate-100"
            >
              <FolderKanban size={16} aria-hidden />
              <span className="hidden sm:inline">Projects</span>
            </Link>
            <Link
              href="/work-items/new"
              className="flex items-center gap-2 rounded bg-ink px-3 py-2 text-white transition hover:bg-slate-700"
            >
              <PlusCircle size={16} aria-hidden />
              <span className="hidden sm:inline">New</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
