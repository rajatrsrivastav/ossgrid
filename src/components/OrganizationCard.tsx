"use client";

import ActivityStrip from "./ActivityStrip";
import { useMemo } from "react";
import Link from "next/link";
import OrganizationLogo from "./OrganizationLogo";
import { ArrowUpRight } from "lucide-react";
import type { ExplorerOrg } from "@/lib/explorer/types";
import { truncate, sanitizeDescription, cn } from "@/lib/utils";

interface OrganizationCardProps {
  org: ExplorerOrg;
  /** Years to plot in the activity strip, oldest first. Defaults to the last five years in the org data. */
  years?: number[];
  /** CSS variable holding the program colour. */
  accentVar?: string;
  /** Root element. ExplorerShell passes a framer-motion article when the program animates cards. */
  Root?: React.ComponentType<{ className?: string; style?: React.CSSProperties; children?: React.ReactNode }>;
  /** Label for the per-year counts, e.g. "project". */
  unit?: string;
  isSelected?: boolean;
}

const NOISE = ["understanding", "familiarity", "experience", "knowledge", "ability", "optional", "concepts", "basic", "e2e", "pipelines", "http", ".md"];

function getListingTechnologies(technologies: string[], maxCount: number) {
  if (!technologies?.length) return { visible: [] as string[], extraCount: 0 };
  const clean = technologies.filter((t) => {
    if (!t || t.length > 22) return false;
    const lower = t.toLowerCase();
    return !NOISE.some((n) => lower.includes(n)) && !lower.startsWith("(");
  });
  const visible = clean.slice(0, maxCount);
  return { visible, extraCount: Math.max(technologies.length - visible.length, 0) };
}

export default function OrganizationCard({ org, years, accentVar = "--program-lfx", Root = "article" as unknown as NonNullable<OrganizationCardProps["Root"]>, unit = "project", isSelected = false }: OrganizationCardProps) {
  const { visible: visibleTech, extraCount } = useMemo(() => getListingTechnologies(org.technologies, 3), [org.technologies]);

  const plotYears = useMemo(() => {
    if (years?.length) return years;
    const max = Math.max(...org.years, new Date().getFullYear());
    return Array.from({ length: 5 }, (_, i) => max - 4 + i);
  }, [years, org.years]);

  const yearlyCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    plotYears.forEach((y) => (counts[y] = org.yearlyCounts[y] || 0));
    return counts;
  }, [org.yearlyCounts, plotYears]);
  const yearSpan = org.years.length === 1 ? String(org.years[0]) : org.years.length ? `${Math.min(...org.years)}–${Math.max(...org.years)}` : "";

  const description = truncate(sanitizeDescription(org.description, org.name), 140);
  const plural = `${unit}s`;

  const className = cn(
    "card card-interactive group relative flex flex-col p-5",
    "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[var(--accent)]",
    isSelected && "card-selected"
  );
  const style = { "--program-color": `var(${accentVar})` } as React.CSSProperties;

  const body = (
    <>
      {/* Identity */}
      <div className="flex items-center gap-3">
        <OrganizationLogo name={org.name} src={org.logoUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold leading-tight text-[var(--text-primary)]">
            <Link
              href={org.href}
              prefetch={false}
              className="after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none"
            >
              {org.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
            {org.category}
            {yearSpan && <span className="num"> · {yearSpan}</span>}
            {org.badge && <span className="ml-1.5 font-medium text-[var(--program-color)]">· {org.badge}</span>}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>

      {/* Tech */}
      <ul className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Technologies">
        {visibleTech.map((tech) => (
          <li key={tech} className="chip chip-mono max-w-[140px]" title={tech}>
            <span>{tech}</span>
          </li>
        ))}
        {extraCount > 0 && (
          <li className="chip chip-quiet chip-mono" title={`${extraCount} more technologies`}>
            <span>+{extraCount}</span>
          </li>
        )}
      </ul>

      {/* Activity strip: projects per year, interactive. */}
      {org.showCount !== false && plotYears.length > 1 && <ActivityStrip years={plotYears} counts={yearlyCounts} total={org.projectCount} activeYears={org.years.length} unit={unit} />}

      <div className="mt-auto pt-4">
        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs">
          <span className="text-[var(--text-secondary)]">
            {org.showCount !== false && (
              <>
                <strong className="font-semibold text-[var(--text-primary)]">{org.projectCount}</strong>{" "}
                {org.projectCount === 1 ? unit : plural}{plotYears.length > 1 && " · "}
              </>
            )}
            {plotYears.length > 1 && <span className="text-[var(--text-muted)]">{org.years.length} {org.years.length === 1 ? "year" : "years"}</span>}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]">
            View details <ArrowUpRight size={13} aria-hidden="true" />
          </span>
        </div>


      </div>
    </>
  );

  return (
    <Root className={className} style={style}>
      {body}
    </Root>
  );
}
