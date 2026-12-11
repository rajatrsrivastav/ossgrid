"use client";

import { useMemo } from "react";
import ExplorerShell from "@/components/explorer/ExplorerShell";
import PageMasthead from "@/components/PageMasthead";
import ApplicantGuide from "./ApplicantGuide";
import { getProgram } from "@/data/programs";
import type { ExplorerOrg, ProgramConfig } from "@/lib/explorer/types";
import { bitcoinYear, bitcoinGuide, bitcoinArchive, bitcoinAnnouncement, type BitcoinOrganization } from "@/lib/summer-of-bitcoin";

const program = getProgram("summer-of-bitcoin")!;
const config: ProgramConfig = {
  id: program.id,
  name: program.name,
  accentVar: program.accentVar,
  dataUrl: program.dataFile!,
  facets: [
    { id: "track", label: "Idea track", urlKey: "track", match: "any", defaultOpen: true, isCategory: true, hidden: true },
    { id: "tech", label: "Technologies", urlKey: "tech", match: "any", searchable: true, initialLimit: 7 },
  ],
  sortOptions: [
    { id: "relevance", label: "Relevance" },
    { id: "name", label: "Name", compare: (a, b) => a.name.localeCompare(b.name) },
  ],
  categoryTabs: ["Developer", "Designer"].map((track) => ({ id: track, label: track })),
  searchPlaceholder: "Search organizations, technologies, or ideas",
  searchAriaLabel: "Search Summer of Bitcoin organizations",
  searchKeys: [
    { name: "name", weight: 3 },
    { name: "technologies", weight: 1 },
    { name: "search.projectTitles", weight: 1 },
  ],
  attribution: {
    text: "2026 participation and project ideas are sourced from",
    links: program.dataSources.map((source) => ({ label: source.label, href: source.url })),
    suffix: ".",
  },
  searchDebounceMs: 0,
  virtualizeAbove: 100,
  animateCards: false,
  plotYears: () => [bitcoinYear],
};

function toExplorerOrg(record: BitcoinOrganization): ExplorerOrg {
  const ideas = record.ideas ?? [];
  const technologies = record.technologies ?? [];
  return {
    id: record.slug,
    name: record.name,
    href: `/summer-of-bitcoin/${record.slug}`,
    logoUrl: record.logoUrl ?? "",
    description: record.summary ?? (ideas.length ? `2026 published project idea: ${ideas[0].title}` : ""),
    category: "Summer of Bitcoin",
    years: [bitcoinYear],
    technologies,
    projectCount: ideas.length,
    yearlyCounts: { [bitcoinYear]: ideas.length },
    facets: { track: [...new Set(ideas.map((idea) => idea.track))], tech: technologies },
    search: { projectTitles: ideas.map((idea) => idea.title), mentorNames: [], topics: [] },
    links: record.profileUrl ? [{ label: "Official profile", href: record.profileUrl }] : [],
    showCount: ideas.length > 0,
  };
}

export default function BitcoinExplorer({ records }: { records: BitcoinOrganization[] }) {
  const organizations = useMemo(() => records.map(toExplorerOrg), [records]);
  return (
    <ExplorerShell
      config={config}
      organizations={organizations}
      loading={false}
      overviewLabel="New to Summer of Bitcoin?"
      unit="project idea"
      masthead={() => (
        <PageMasthead
          art="sob"
          label="2026 cohort"
          crumbs={[{ label: "Home", href: "/" }, { label: "Programs", href: "/programs" }, { label: program.name }]}
          title="Summer of Bitcoin."
          lede={<p>Explore the organizations selected for the 2026 cohort and browse their published ideas. Use the student guide to prepare for a future round.</p>}
          aside={
            <dl className="cine-numbers border-y border-[var(--cine-line)] py-4">
              {[
                { label: "Participating organizations", value: records.length },
                { label: "Selected contributors", value: 50 },
              ].map(({ label, value }) => (
                <div key={label} className="px-3">
                  <dt className="text-sm text-[var(--text-secondary)]">{label}</dt>
                  <dd className="font-display">{value}</dd>
                </div>
              ))}
            </dl>
          }
        >
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-primary btn-sm" href="#grid">Browse organizations</a>
            <a className="btn btn-secondary btn-sm" href={bitcoinGuide}>Student guide</a>
            <a className="btn btn-secondary btn-sm" href={bitcoinArchive}>Past cohorts</a>
            <a className="btn btn-secondary btn-sm" href={bitcoinAnnouncement}>2026 cohort announcement</a>
          </div>
        </PageMasthead>
      )}
      intro={() => <ApplicantGuide />}
    />
  );
}
