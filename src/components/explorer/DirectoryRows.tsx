"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, PanelRight, X } from "lucide-react";
import OrganizationLogo from "@/components/OrganizationLogo";
import { sanitizeDescription } from "@/lib/utils";
import type { ExplorerOrg } from "@/lib/explorer/types";

const batchSize = 40;

export default function DirectoryRows({ organizations, years, unit, search }: {
  organizations: ExplorerOrg[];
  years: number[];
  unit: string;
  search: string;
}) {
  const [limit, setLimit] = useState(batchSize);
  const [selection, setSelection] = useState<string | null>(null);
  const visible = organizations.slice(0, limit);
  const preview = visible.find((org) => org.id === selection);

  return (
    <>
      <div className="og-columns" aria-hidden="true">
        <span>Organization</span><span className="hidden md:block">Category</span>
        <span className="hidden md:block">Participation</span><span>{unit === "project" ? "Projects" : "Ideas"}</span>
      </div>
      <ul aria-label="Organizations">
        {visible.map((org) => {
          const description = sanitizeDescription(org.description, org.name);
          return <li key={org.id} className="og-row">
            <Link href={org.href} prefetch={false} className="flex min-w-0 items-center gap-3 py-3">
              <OrganizationLogo name={org.name} src={org.logoUrl} size={40} />
              <span className="min-w-0">
                <span className="og-row-title block truncate">{org.name}</span>
                {description && <span className="mt-0.5 block truncate text-xs text-[var(--og-fg-2)]">{description}</span>}
                {org.technologies.length > 0 && <span className="mt-0.5 block truncate font-mono text-[11px] text-[var(--og-fg-3)]">
                  {org.technologies.slice(0, 4).map((tech, index) => <span key={tech} className={search && tech.toLowerCase().includes(search.toLowerCase()) ? "text-[var(--og-fg)]" : undefined}>{index > 0 && " · "}{tech}</span>)}
                </span>}
              </span>
            </Link>
            <span className="hidden truncate text-sm text-[var(--og-fg-2)] md:block">{org.facets.track?.join(" · ") || org.category}</span>
            <span className="hidden flex-wrap gap-1 md:flex" role="img" aria-label={org.years.length ? `Participation: ${[...org.years].sort().join(", ")}` : "Participation data unavailable"}>
              {years.map((year) => <span key={year} aria-hidden="true" title={String(year)} className="size-2.5 rounded-[2px]" style={{background: org.years.includes(year) ? "var(--program-color)" : "var(--og-line-soft)"}} />)}
            </span>
            <span className="font-display text-2xl tabular-nums" aria-label={org.showCount === false ? "Count unavailable" : `${org.projectCount} ${org.projectCount === 1 ? unit : `${unit}s`}`}>{org.showCount === false ? "—" : org.projectCount}</span>
            <button type="button" onClick={() => setSelection(org.id)} className="icon-btn min-h-11 min-w-10" aria-label={`Preview ${org.name}`}>
              <PanelRight size={17} aria-hidden="true" />
            </button>
          </li>;
        })}
      </ul>
      {limit < organizations.length && (
        <button type="button" onClick={() => setLimit(limit + batchSize)} className="btn btn-secondary mt-6">
          Show {Math.min(batchSize, organizations.length - limit)} more organizations
        </button>
      )}
      {preview && <dialog
        ref={(dialog) => { if (dialog && !dialog.open) dialog.showModal(); }}
        onClose={() => setSelection(null)}
        onClick={(event) => { if (event.currentTarget === event.target) event.currentTarget.close(); }}
        aria-labelledby="organization-preview-title"
        className="fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full max-w-[480px] bg-[var(--og-bg)] text-[var(--og-fg)] backdrop:bg-black/60"
      >
        <div className="min-h-full border-t-2 border-[var(--program-color)] p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <OrganizationLogo name={preview.name} src={preview.logoUrl} size={48} />
            <button type="button" className="icon-btn min-h-11 min-w-11" onClick={(event) => event.currentTarget.closest("dialog")?.close()} aria-label="Close preview"><X size={18} /></button>
          </div>
          <h2 id="organization-preview-title" className="mt-5">{preview.name}</h2>
          <p className="mt-3 text-[var(--og-fg-2)]">{preview.description}</p>
          {preview.technologies.length > 0 && <p className="mt-4 text-sm text-[var(--og-fg-3)]">{preview.technologies.slice(0, 8).join(" · ")}</p>}
          {preview.search.projectTitles.length > 0 && (
            <section className="mt-7" aria-label="Project highlights">
              <h3 className="text-xl">Project highlights</h3>
              <ul className="mt-2 divide-y divide-[var(--og-line-soft)] border-t border-[var(--og-line-soft)]">
                {[...new Set(preview.search.projectTitles)].slice(0, 5).map((title) => <li key={title} className="py-2.5 text-sm">{title}</li>)}
              </ul>
            </section>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={preview.href} prefetch={false} className="btn btn-primary" onClick={() => setSelection(null)}>Open organization <ArrowRight size={15} aria-hidden="true" /></Link>
            {preview.links?.map(({label, href}) => <a key={href} href={href} className="text-sm underline underline-offset-4">{label}</a>)}
          </div>
        </div>
      </dialog>}
    </>
  );
}
