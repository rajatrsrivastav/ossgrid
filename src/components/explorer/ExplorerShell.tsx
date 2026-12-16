"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import DirectoryRows from "./DirectoryRows";
import SearchBar from "@/components/SearchBar";
import dynamic from "next/dynamic";
import { SearchX } from "lucide-react";
import type Fuse from "fuse.js";
import type { ExplorerFilterState, ExplorerOrg, ProgramConfig } from "@/lib/explorer/types";
import { activeFilterCount, allFacetOptions, createExplorerIndex, defaultEmptyState, filterOrgs, searchOrgs } from "@/lib/explorer/filter";
import { useFilterState } from "@/hooks/useFilterState";
import ExplorerFilterDrawer from "@/components/explorer/ExplorerFilterDrawer";
import ExplorerOverview from "@/components/explorer/ExplorerOverview";
import Header from "@/components/Header";
import FacetSidebar from "@/components/explorer/FacetSidebar";
import ExplorerToolbar, { type ViewMode } from "@/components/explorer/ExplorerToolbar";
import WindowedGrid from "@/components/explorer/WindowedGrid";
import OrganizationCard from "@/components/OrganizationCard";
import { openSiteSearch } from "@/components/SiteSearch";
import type { CardRoot } from "@/components/explorer/AnimatedCardGrid";

const AnimatedCardGrid = dynamic(() => import("@/components/explorer/AnimatedCardGrid"));

export function SkeletonCard() {
  return (
    <div className="card flex flex-col gap-3 p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="skeleton h-10 w-10 shrink-0" />
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-4/5" />
      <div className="flex gap-1.5"><div className="skeleton h-6 w-16" /><div className="skeleton h-6 w-14" /></div>
      <div className="skeleton h-8 w-full" />
      <div className="skeleton h-3 w-1/3" />
    </div>
  );
}

export interface ExplorerIntroContext {
  organizations: ExplorerOrg[];
  loading: boolean;
  filters: ExplorerFilterState;
}

interface ExplorerShellProps {
  config: ProgramConfig;
  organizations: ExplorerOrg[];
  loading: boolean;
  /** Program-specific intro (schedule etc.). Rendered above the grid. */
  intro: (ctx: ExplorerIntroContext) => React.ReactNode;
  /** Full-bleed opening band (title, facts), rendered above the padded content. */
  masthead?: (ctx: ExplorerIntroContext) => React.ReactNode;
  /** Program-specific overlays (about modal etc.). */
  overlays?: React.ReactNode;
  /** Pre-built Fuse index for the current organizations, when the program ships one. */
  searchIndex?: Fuse<ExplorerOrg> | null;
  /** Label for the per-org count: "project" (default). */
  unit?: string;
  overviewLabel?: string;
  totalOrganizations?: number;
  loadError?: boolean;
  onRetry?: () => void;
}

export default function ExplorerShell({ config, organizations, loading, intro, masthead, overlays, searchIndex: providedIndex, unit = "project", overviewLabel, totalOrganizations, loadError, onRetry }: ExplorerShellProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [sortBy, setSortBy] = useState<string>(config.sortOptions[0]?.id ?? "relevance");
  const searchRef = useRef<HTMLDivElement>(null);

  const { filters, setFilters, clearFilters, initialized } = useFilterState(config);

  // Debounced search input: the field updates immediately, filtering waits config.searchDebounceMs.
  const [searchInput, setSearchInput] = useState(filters.search);
  const [prevSearch, setPrevSearch] = useState(filters.search);
  if (filters.search !== prevSearch) {
    // Committed search changed elsewhere (URL init, clear): mirror it into the field.
    setPrevSearch(filters.search);
    setSearchInput(filters.search);
  }
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSearchChange = useCallback((q: string) => {
    setSearchInput(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const commit = () => setFilters((prev) => ({ ...prev, search: q }));
    if (config.searchDebounceMs > 0) debounceRef.current = setTimeout(commit, config.searchDebounceMs);
    else commit();
  }, [config.searchDebounceMs, setFilters]);
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && target instanceof HTMLElement && !target.closest("input, textarea, select, [contenteditable], dialog")) {
        e.preventDefault();
        searchRef.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const builtIndex = useMemo(
    () => (providedIndex === undefined && organizations.length ? createExplorerIndex(organizations, config.searchKeys) : null),
    [providedIndex, organizations, config.searchKeys]
  );
  const searchIndex = providedIndex ?? builtIndex;

  const plotYears = useMemo(() => {
    if (config.plotYears) return config.plotYears(organizations);
    const max = organizations.reduce((m, o) => Math.max(m, ...o.years), 0) || new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => max - 4 + i);
  }, [organizations, config]);

  const filteredOrgs = useMemo(() => {
    if (!initialized) return organizations;
    let result = organizations;
    if (filters.search && searchIndex) result = searchOrgs(searchIndex, filters.search);
    result = filterOrgs(result, filters, config);
    const sort = config.sortOptions.find((s) => s.id === sortBy);
    if (sort?.compare) result = [...result].sort(sort.compare);
    return result;
  }, [organizations, filters, searchIndex, initialized, sortBy, config]);

  const facetOptions = useMemo(() => allFacetOptions(config, organizations, filteredOrgs), [config, organizations, filteredOrgs]);
  const quickFilterCounts = useMemo(
    () => Object.fromEntries((config.quickFilters || []).map((q) => [q.id, organizations.filter(q.predicate).length])),
    [config.quickFilters, organizations]
  );
  const activeCount = activeFilterCount(filters);
  const categoryFacet = config.facets.find((f) => f.isCategory);
  const tech = config.facets.find(f => f.urlKey === "tech");
  const total = totalOrganizations ?? organizations.length;
  const activeChips = [
    ...config.facets.flatMap((facet) => (filters.facets[facet.id] ?? []).map((value) => ({
      key: `${facet.id}:${value}`,
      label: facetOptions[facet.id]?.find((option) => option.value === value)?.label ?? value,
      remove: () => setFilters((prev) => ({ ...prev, facets: { ...prev.facets, [facet.id]: prev.facets[facet.id].filter((v) => v !== value) } })),
    }))),
    ...filters.quickFilters.map((id) => ({
      key: id,
      label: config.quickFilters?.find((filter) => filter.id === id)?.label ?? id,
      remove: () => setFilters((prev) => ({ ...prev, quickFilters: prev.quickFilters.filter((f) => f !== id) })),
    })),
  ];
  const selectedCategory = categoryFacet ? filters.facets[categoryFacet.id]?.[0] || null : null;

  const resetAll = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    clearFilters();
    setSearchInput("");
  };

  const empty = (config.emptyState ?? defaultEmptyState)(filters, config.facets);
  const windowed = filteredOrgs.length > config.virtualizeAbove;

  const sidebar = (isMobile: boolean) => (
    <FacetSidebar
      facets={config.facets}
      quickFilters={config.quickFilters}
      quickFilterCounts={quickFilterCounts}
      options={facetOptions}
      filters={filters}
      activeCount={activeCount}
      onFilterChange={setFilters}
      onClearAll={resetAll}
      isMobile={isMobile}
      onClose={() => setFiltersOpen(false)}
    />
  );

  const renderCard = (org: ExplorerOrg, Root?: CardRoot) => (
    <OrganizationCard key={org.id} org={org} years={plotYears} accentVar={config.accentVar} Root={Root} unit={unit} />
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-base)] text-[var(--text-primary)]" style={{ "--program-color": `var(${config.accentVar})` } as React.CSSProperties}>
      <Header />

      <main id="main" data-program={config.id} className="og-directory flex w-full flex-1 flex-col">
      <ExplorerOverview title={config.name} label={overviewLabel}>
        {masthead?.({ organizations, loading, filters })}
        <details className="og-wrap pt-4">
          <summary className="cursor-pointer text-sm font-medium text-[var(--text-secondary)]">Program dates and timeline</summary>
          {intro({ organizations, loading, filters })}
        </details>
      </ExplorerOverview>
      <div className="og-wrap flex-1 py-8">

        {/* Grid */}
        <section id="grid" aria-labelledby="grid-heading" className="scroll-mt-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 id="grid-heading">{total ? `${total.toLocaleString("en-US")} organizations.` : "Browse organizations."}</h2>
            <p className="text-sm text-[var(--og-fg-2)]">Search by name, technology, or project.</p>
          </div>
          <div className="og-directory-toolbar border-y border-[var(--og-line)] pt-3">
            <div ref={searchRef} className="mb-2 max-w-xl">
              <SearchBar value={searchInput} onChange={onSearchChange} onCommandPaletteOpen={openSiteSearch} placeholder={config.searchPlaceholder} ariaLabel={config.searchAriaLabel} />
            </div>

            {tech && !filters.facets[tech.id]?.length && facetOptions[tech.id]?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 py-3 text-xs">
                <span className="mr-1 text-[var(--text-muted)]">Find your stack</span>
                {facetOptions[tech.id].filter(option => option.count > 0).slice(0, 6).map(option => (
                  <button key={option.value} type="button"
                    className="rounded-full border border-[var(--og-line)] px-3 py-1.5 hover:border-current"
                    onClick={() => setFilters(prev => ({ ...prev, facets: { ...prev.facets, [tech.id]: [option.value] } }))}>
                    {option.label} <span className="num ml-1 text-[var(--text-muted)]">{option.count}</span>
                  </button>
                ))}
              </div>
            )}
          <ExplorerToolbar
            tabs={config.categoryTabs}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              if (!categoryFacet) return;
              setFilters({ ...filters, facets: { ...filters.facets, [categoryFacet.id]: cat ? [cat] : [] } });
            }}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortOptions={config.sortOptions}
            sortBy={sortBy}
            onSortChange={setSortBy}
            resultCount={activeCount || filters.search ? filteredOrgs.length : total}
            searchQuery={filters.search}
            activeFilterCount={activeCount}
            onResetFilters={resetAll}
            onOpenMobileFilters={() => setFiltersOpen(true)}
          />

            {activeChips.length > 0 && <ul className="flex flex-wrap gap-2 pb-3" aria-label="Active filters">
              {activeChips.map(({key, label, remove}) => (
                <li key={key}><button type="button" onClick={remove} aria-label={`Remove ${label} filter`} className="chip min-h-9">{label} ×</button></li>
              ))}
            </ul>}
          </div>
          <div className="w-full min-w-0 pt-4">
              {loadError && <div role="status" className="mb-4 flex flex-wrap items-center gap-3 border-l-2 border-[var(--program-color)] px-4">
                <p className="text-sm">The full directory could not load. Results on this page are limited.</p>
                {onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Retry</button>}
              </div>}
              {loading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : filteredOrgs.length === 0 ? (
                <div className="card flex flex-col items-center px-6 py-16 text-center [overflow-wrap:anywhere]">
                  <SearchX size={24} className="mb-3 text-[var(--text-muted)]" aria-hidden="true" />
                  <p className="text-base font-semibold text-[var(--text-primary)]">{empty.hint}</p>
                  <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">{empty.advice}</p>
                  <button type="button" onClick={resetAll} className="btn btn-secondary mt-5">Clear all filters</button>
                </div>
              ) : viewMode === "grid" ? (
                windowed ? (
                  <WindowedGrid items={filteredOrgs} renderItem={(org) => renderCard(org)} />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {config.animateCards ? (
                      <AnimatedCardGrid items={filteredOrgs} renderCard={renderCard} />
                    ) : (
                      filteredOrgs.map((org) => renderCard(org))
                    )}
                  </div>
                )
              ) : (
                <DirectoryRows key={JSON.stringify([filters, sortBy])} organizations={filteredOrgs} years={plotYears} unit={unit} search={filters.search} />
              )}

              <p className="mt-8 text-xs text-[var(--text-muted)]">
                {config.attribution.text}{" "}
                {config.attribution.links.map((l, i) => (
                  <span key={l.href}>
                    {i > 0 && " and "}
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--text-primary)]">
                      {l.label}
                    </a>
                  </span>
                ))}
                {config.attribution.suffix}
              </p>
          </div>
        </section>
      </div>

      </main>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <ExplorerFilterDrawer
          onClose={() => setFiltersOpen(false)}
          resultLabel={`${filteredOrgs.length} ${filteredOrgs.length === 1 ? "organization" : "organizations"}`}
        >
          {sidebar(true)}
        </ExplorerFilterDrawer>
      )}

      {overlays}
    </div>
  );
}
