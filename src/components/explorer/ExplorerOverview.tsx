"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export default function ExplorerOverview({ title, label = "Overview", children }: { title: string; label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3 sm:px-6 lg:hidden">
        {open ? <span className="font-semibold">{title}</span> : <h1 className="font-semibold">{title}</h1>}
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
          className="flex min-h-9 items-center gap-1 rounded-[var(--radius-control)] px-2 text-sm text-[var(--text-secondary)]">
          {label} <ChevronDown size={14} aria-hidden="true" className={open ? "rotate-180" : undefined} />
        </button>
      </div>
      <div id={id} className={open ? "block" : "hidden lg:block"}>{children}</div>
    </>
  );
}
