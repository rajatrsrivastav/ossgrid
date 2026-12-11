"use client";

import Header from "@/components/Header";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CinematicHero from "@/components/home/CinematicHero";
import Programs from "@/components/home/story/Programs";
import Explore from "@/components/home/story/Explore";
import Ecosystem from "@/components/home/story/Ecosystem";
import Playbook from "@/components/home/story/Playbook";
import FinalCta from "@/components/home/story/FinalCta";
import FirstTimerFAQ from "@/components/FirstTimerFAQ";
import type { HomeData } from "@/lib/home-data";

const waysToGetInvolved = [
  { href: "/community", label: "Community", description: "Meet contributors and partner communities." },
  { href: "/events", label: "Events and hackathons", description: "Find community events and buildathons." },
  { href: "/guide", label: "Contributor playbook", description: "Learn to find an issue and make your first contribution." },
  { href: "/#programs", label: "Mentorship programs", description: "Explore GSoC, LFX, and Summer of Bitcoin." },
];

export default function HomePageClient({ data }: { data: HomeData }) {
  const span = Array.from({ length: data.combined.yearMax - data.combined.yearMin + 1 }, (_, i) => data.combined.yearMin + i);
  return (
    <>
      <Header variant="simple" overlay />
      <main id="main" className="-mt-16 flex w-full flex-1 flex-col bg-[var(--bg-base)]">
        <CinematicHero staged={data.hero.staged} lqip={data.hero.lqip} />
        <section id="get-involved" aria-labelledby="get-involved-title" className="cine cine-section scroll-mt-16">
          <div className="cine-wrap">
            <h2 id="get-involved-title" className="font-display cine-h2">Find your next step.</h2>
            <ul className="font-ui mt-8 grid gap-px overflow-hidden rounded border border-[var(--cine-line)] bg-[var(--cine-line)] sm:grid-cols-2 xl:grid-cols-4">
              {waysToGetInvolved.map(({ href, label, description }) => (
                <li key={href} className="bg-[var(--cine-bg)]">
                  <Link href={href} className="group flex h-full flex-col gap-3 p-6 hover:bg-[var(--cine-raised)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--cine-accent)]">
                    <span className="flex items-center justify-between gap-2 text-base font-semibold text-[var(--cine-fg)]">
                      {label}
                      <ArrowRight size={16} className="shrink-0 text-[var(--cine-fg-3)] group-hover:text-[var(--cine-fg)]" aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-relaxed text-[var(--cine-fg-2)]">{description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Programs exhibits={data.exhibits} chapters={data.chapters} />
        <Explore insights={data.explore.insights} topTech={data.explore.topTech} showcase={data.showcase} span={span} />
        <Ecosystem {...data.ecosystem} orgCount={data.combined.orgCount} />
        <Playbook />
        <FirstTimerFAQ />
        <FinalCta />
      </main>
    </>
  );
}
