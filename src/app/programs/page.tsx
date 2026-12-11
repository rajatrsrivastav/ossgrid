import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import PageMasthead from "@/components/PageMasthead";
import { livePrograms, comingSoonPrograms } from "@/data/programs";

export const metadata: Metadata = {
  title: "Mentorship programs",
  description: "Explore open-source mentorship programs, their organizations, and official applicant information.",
  alternates: { canonical: "/programs" },
};

export default function ProgramsPage() {
  return <>
    <Header />
    <main id="main">
      <PageMasthead title="Mentorship programs." crumbs={[{ label: "Home", href: "/" }, { label: "Programs" }]}
        lede={<p>Explore past project work, compare program requirements, and find official application resources.</p>} />
      <div className="og-wrap space-y-12 py-10">
        {[{ heading: "Browse the directories.", programs: livePrograms() }, { heading: "Program previews.", programs: comingSoonPrograms() }].map(({ heading, programs }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <ul className="og-inner-rows mt-5 border-t border-[var(--og-line)]">
              {programs.map((program) => (
                <li key={program.id}>
                  <Link href={program.dashboardPath ?? `/programs/${program.id}`} className="group flex items-center justify-between gap-5 py-5 hover:bg-[var(--og-hover)]">
                    <span className="flex min-w-0 items-start gap-3">
                      <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full" style={{ background: `var(${program.accentVar})` }} />
                      <span><span className="og-row-title block">{program.name}</span><span className="mt-1 block text-sm text-[var(--og-fg-2)]">{program.oneLiner}</span></span>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  </>;
}
