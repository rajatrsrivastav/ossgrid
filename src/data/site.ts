import { livePrograms, type Program } from "./programs";

export const siteTagline = "For open source. By open source.";
export const siteTitle = `OSSGrid | ${siteTagline}`;
export const siteDescription = "A community-built home for open-source projects, contributor guides, events, and mentorship opportunities.";

/** Tool pages that are not programs. `enabled` flips when the route ships. */
export interface ToolPage { id: "proposals" | "guide"; label: string; href: string; verb: string; enabled: boolean }

export const TOOL_PAGES: ToolPage[] = [
  { id: "proposals", label: "Proposals", href: "/proposals", verb: "Read proposals", enabled: true },
  { id: "guide", label: "Playbook", href: "/guide", verb: "Read the playbook", enabled: true },
];

export const enabledTools = () => TOOL_PAGES.filter((t) => t.enabled);

export interface NavLink { label: string; href: string; external?: boolean }

/** Header navigation: Programs anchor, one link per live program, tools, playbook, FAQ. */
export function headerLinks(): NavLink[] {
  const programs = livePrograms().map((p) => ({ label: p.shortName, href: p.dashboardPath! }));
  const tools = enabledTools().filter((t) => t.id !== "guide").map((t) => ({ label: t.label, href: t.href }));
  const guide = TOOL_PAGES.find((t) => t.id === "guide");
  return [
    { label: "Programs", href: "/#programs" },
    ...programs,
    ...tools,
    { label: "Playbook", href: guide?.enabled ? guide.href : "/#playbook" },
    { label: "FAQ", href: "/#faq" },
    { label: "Community", href: "/community" },
    { label: "Events", href: "/events" },
  ];
}

/** Footer link groups. Generated from the registry so a new live program appears automatically. */
export function footerGroups(): { title: string; links: NavLink[] }[] {
  const guide = TOOL_PAGES.find((t) => t.id === "guide");
  return [
    {
      title: "Programs",
      links: [
        ...livePrograms().map((p) => ({ label: `${p.shortName} organizations`, href: p.dashboardPath! })),
        { label: "All programs", href: "/#programs" },
      ],
    },
    {
      title: "Resources",
      links: [
        ...enabledTools().filter((t) => t.id !== "guide").map((t) => ({ label: t.label, href: t.href })),
        { label: "Contributor playbook", href: guide?.enabled ? guide.href : "/#playbook" },
        { label: "FAQ", href: "/#faq" },
        { label: "Events", href: "/events" },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "Community hub", href: "/community" },
        { label: "Find a project", href: "/contribute" },
        { label: "Source on GitHub", href: "https://github.com/rajatrsrivastav/ossgrid", external: true },
      ],
    },
  ];
}

/** Flat list of every footer link (kept for callers that want one list). */
export function footerLinks(): NavLink[] {
  return footerGroups().flatMap((g) => g.links);
}

/** "GSoC data from a, b and c." for each live program, from its registry dataSources. */
export function attributionSentences(programs: Program[] = livePrograms()): { program: Program; sources: Program["dataSources"] }[] {
  return programs.map((p) => ({ program: p, sources: p.dataSources }));
}

export function trademarkLine(programs: Program[]): string {
  const names = [...new Set(programs.flatMap((p) => [p.name, p.runBy]))];
  return `${names.join(", ")} and CNCF are trademarks of their owners. OSSGrid is not affiliated with any of them.`;
}
