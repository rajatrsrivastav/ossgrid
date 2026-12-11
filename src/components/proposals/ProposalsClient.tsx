"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, SearchX } from "lucide-react";
import Fuse from "fuse.js";
import type { ProposalRecord } from "@/lib/types";
import type { ExplorerFilterState, FacetDefinition } from "@/lib/explorer/types";
import { activeFilterCount, allFacetOptions, filterOrgs } from "@/lib/explorer/filter";
import { useFilterState } from "@/hooks/useFilterState";
import ExplorerFilterDrawer from "@/components/explorer/ExplorerFilterDrawer";
import ExplorerOverview from "@/components/explorer/ExplorerOverview";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import { openSiteSearch } from "@/components/SiteSearch";
import PageMasthead from "@/components/PageMasthead";
import FacetSidebar from "@/components/explorer/FacetSidebar";

type ProposalItem = ProposalRecord & { orgLabel: string };

interface ProposalsClientProps {
  proposals: ProposalRecord[];
  orgNames: Record<string, string>;
}

const FORMAT_LABEL: Record<ProposalRecord["format"], string> = { pdf: "PDF", md: "Markdown", docx: "Word", link: "Link" };

export default function ProposalsClient({ proposals, orgNames }: ProposalsClientProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const config = useMemo(() => {
    const facets: FacetDefinition[] = [
      { id: "years", label: "Year", urlKey: "years", match: "any", sort: "valueDesc", mono: true, initialLimit: 8, expandedLimit: 30 },
      { id: "status", label: "Status", urlKey: "status", match: "any", options: [{ value: "accepted", label: "Accepted" }, { value: "rejected", label: "Rejected" }, { value: "unknown", label: "Not recorded" }] },
      { id: "orgs", label: "Organization", urlKey: "orgs", match: "any", searchable: true, searchPlaceholder: "Search organizations", initialLimit: 10, expandedLimit: 200, listClassName: "max-h-64", formatLabel: (v) => orgNames[v] || v },
      { id: "format", label: "Format", urlKey: "format", match: "any", options: [{ value: "pdf", label: "PDF" }, { value: "md", label: "Markdown" }, { value: "docx", label: "Word" }, { value: "link", label: "External link" }] },
      { id: "repo", label: "Source archive", urlKey: "repo", match: "any", defaultOpen: false, initialLimit: 10, expandedLimit: 20 },
    ];
    return { facets, quickFilters: [] };
  }, [orgNames]);
  const { filters, setFilters, clearFilters, initialized } = useFilterState(config);

  const items = useMemo(() => proposals.map((p) => ({
    ...p,
    id: p.id,
    orgLabel: p.orgId ? orgNames[p.orgId] || p.orgName : p.orgName || "Organization not recorded",
    facets: { years: p.year ? [String(p.year)] : [], status: [p.status], orgs: p.orgId ? [p.orgId] : [], format: [p.format], repo: [p.sourceRepo] },
  })), [proposals, orgNames]);

  const fuse = useMemo(() => new Fuse(items, { keys: [{ name: "title", weight: 3 }, { name: "orgLabel", weight: 2 }, { name: "author", weight: 1 }], threshold: 0.35, ignoreLocation: true, minMatchCharLength: 2 }), [items]);

  const results = useMemo(() => {
    if (!initialized) return items;
    let list = items;
    if (filters.search.trim().length >= 2) list = fuse.search(filters.search.trim()).map((r) => r.item);
    return filterOrgs(list, filters, config);
  }, [items, filters, fuse, config, initialized]);

  const options = useMemo(() => allFacetOptions(config, items, results), [config, items, results]);
  const active = activeFilterCount(filters);
  const years = useMemo(() => items.map((i) => i.year).filter((y): y is number => !!y), [items]);
  const yearMin = years.length ? Math.min(...years) : 0, yearMax = years.length ? Math.max(...years) : 0;
  const repos = useMemo(() => [...new Set(proposals.map((p) => p.sourceRepo))], [proposals]);

  const sidebar = (isMobile: boolean) => (
    <FacetSidebar facets={config.facets} options={options} filters={filters} activeCount={active} onFilterChange={setFilters} onClearAll={clearFilters} isMobile={isMobile} onClose={() => setFiltersOpen(false)} />
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      <Header />
      <main id="main" className="flex w-full flex-1 flex-col">
      <ExplorerOverview title="Public GSoC proposals">
      <PageMasthead
        art="gsoc"
        crumbs={[{ label: "Home", href: "/" }, { label: "Proposals library" }]}
        label="Proposals library"
        title={<>Public GSoC proposals, {yearMin} to {yearMax}</>}
        lede={<p>{proposals.length.toLocaleString("en-US")} proposals that contributors chose to publish, indexed from {repos.length} community archives on GitHub. Every row links to the original file; OSSGrid never stores a copy.</p>}
      >
        <p className="max-w-2xl border-l-2 border-[var(--cine-line-strong)] pl-4 text-sm leading-relaxed text-[var(--cine-fg)]">
          Read these to learn structure: how a problem is framed, how a schedule is laid out, what a mentor could check each week. Do not copy them. Programs screen for it, and your own merged work matters more.
        </p>
      </PageMasthead>
      </ExplorerOverview>
      <div className="og-wrap flex-1 py-8">

        <div className="flex flex-col items-start gap-4 lg:flex-row">
          <div className="w-full min-w-0 flex-1">
            <div className="og-directory-toolbar mb-6 border-y border-[var(--og-line)] py-3">
              <div className="mb-3 max-w-xl">
                <SearchBar value={filters.search} onChange={(search) => setFilters((prev: ExplorerFilterState) => ({ ...prev, search }))} onCommandPaletteOpen={openSiteSearch} placeholder="Search proposals by title, org or author" ariaLabel="Search proposals by title, organization or author" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="num min-w-0 text-sm font-semibold [overflow-wrap:anywhere]" aria-live="polite">{results.length} {results.length === 1 ? "proposal" : "proposals"}{filters.search ? <span className="font-normal text-[var(--text-secondary)]"> matching &ldquo;{filters.search}&rdquo;</span> : null}</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setFiltersOpen(true)} className="btn btn-secondary btn-sm min-h-11">Filters{active ? ` (${active})` : ""}</button>
                {active > 0 && <button type="button" onClick={clearFilters} className="btn btn-ghost btn-sm">Clear ({active})</button>}
              </div>
            </div>

            </div>

            {results.length === 0 ? (
              <div className="card flex flex-col items-center px-6 py-16 text-center">
                <SearchX size={24} className="mb-3 text-[var(--text-muted)]" aria-hidden="true" />
                <p className="text-base font-semibold">No proposal matches these filters.</p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">Try another year or clear the organization filter.</p>
                <button type="button" onClick={clearFilters} className="btn btn-secondary mt-5">Clear all filters</button>
              </div>
            ) : (
              <ProposalGroups key={JSON.stringify(filters)} results={results} />
            )}

            <p className="mt-8 text-center text-xs text-[var(--text-muted)]">
              Indexed from {repos.map((r, i) => (<span key={r}>{i > 0 && ", "}<a href={`https://github.com/${r}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--text-primary)]">{r}</a></span>))}. Each archive keeps its own licence; OSSGrid links out and stores nothing.
            </p>
          </div>
        </div>
      </div>

      </main>

      {filtersOpen && (
        <ExplorerFilterDrawer
          onClose={() => setFiltersOpen(false)}
          resultLabel={`${results.length} ${results.length === 1 ? "proposal" : "proposals"}`}
        >
          {sidebar(true)}
        </ExplorerFilterDrawer>
      )}
    </div>
  );
}


const pageSize = 50;

function ProposalGroups({ results }: { results: ProposalItem[] }) {
  const [limit, setLimit] = useState(pageSize);
  const groups = new Map<number, ProposalItem[]>();
  for (const proposal of [...results].sort((a, b) => (b.year ?? 0) - (a.year ?? 0)).slice(0, limit)) {
    const year = proposal.year ?? 0;
    const group = groups.get(year) ?? [];
    group.push(proposal);
    groups.set(year, group);
  }
  return (
    <>
      {[...groups].map(([year, group]) => (
        <section key={year} className="mt-7">
          <h2>{year || "Year unavailable"}</h2>
              <ul className="og-inner-rows mt-3 border-t border-[var(--og-line)]">
                {group.map((p) => (
                  <li key={p.id} className="relative flex items-start gap-3 py-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-[var(--accent)]">
                    <FileText size={16} className="mt-0.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="block min-h-6 py-0.5 text-sm font-semibold text-[var(--text-primary)] hover:underline">
                        {p.title} <ExternalLink size={12} className="ml-0.5 inline text-[var(--text-muted)]" aria-hidden="true" />
                      </a>
                      <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                        {p.orgId ? <Link href={`/gsoc/${p.orgId}`} className="underline underline-offset-4 hover:text-[var(--text-primary)]">{p.orgLabel}</Link> : p.orgLabel}{p.author ? ` · ${p.author}` : ""} · {FORMAT_LABEL[p.format]}
                      </span>
                    </span>
                    {p.status !== "accepted" && <span className="shrink-0 text-xs text-[var(--og-fg-3)]">{p.status === "rejected" ? "Rejected" : "Status unavailable"}</span>}
                  </li>
                ))}
              </ul>
        </section>
      ))}
      {limit < results.length && <button type="button" onClick={() => setLimit(limit + pageSize)} className="btn btn-secondary mt-6">Show more proposals</button>}
    </>
  );
}
