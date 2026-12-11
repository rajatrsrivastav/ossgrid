import type { Metadata } from "next";
import HomePageClient from "@/components/home/HomePageClient";
import { safeJsonLd } from "@/lib/seo";
import { getHomeData } from "@/lib/home-data";
import { PROGRAMS, getProgram, lfxCalendar } from "@/data/programs";
import { siteDescription as description, siteTitle as title } from "@/data/site";

const gsocP = getProgram("gsoc")!;
const lfxP = getProgram("lfx")!;
/** Plain-text versions of the home FAQ, for structured data. Same facts and sources as the page. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    { q: "Which program should I start with?", a: `If you can give a summer and you are new to open source, start with ${gsocP.name} (${gsocP.facts.eligibility.value.toLowerCase()}). If you want a term at any time of year, ${lfxP.name} runs ${lfxP.facts.cadence.value.toLowerCase()}.` },
    { q: "How is LFX different from GSoC?", a: `Both pay a stipend for a term of mentored open-source work. LFX is run by ${lfxP.runBy} and pays ${lfxP.facts.stipend.value}. GSoC is run by ${gsocP.runBy}, happens ${gsocP.facts.cadence.value.toLowerCase()} and pays ${gsocP.facts.stipend.value} depending on project size and country.` },
    { q: "How many projects can I apply to?", a: `GSoC: up to three proposals, and only one can be accepted. LFX: up to ${lfxCalendar.applicationsPerTerm} applications per term, and you can only join one.` },
    { q: "What matters most for getting accepted?", a: "Showing up in the project's chat weeks before the deadline and getting one or two real fixes merged. Mentors pick people they have already worked with." },
    { q: "Where do I apply for mentorship?", a: `Apply directly on the official website of the program you choose, such as ${PROGRAMS.map((p) => p.name).join(", ")}.` },
  ].map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://www.ossgrid.tech" },
  openGraph: { type: "website", siteName: "OSSGrid", title, description, url: "https://www.ossgrid.tech" },
  twitter: { card: "summary_large_image", title, description },
};

const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://www.ossgrid.tech/#webpage",
  url: "https://www.ossgrid.tech",
  name: title,
  description,
  isPartOf: { "@type": "WebSite", "@id": "https://www.ossgrid.tech/#website", name: "OSSGrid", url: "https://www.ossgrid.tech" },
  about: [{ "@type": "Thing", name: "Open-source software" }, ...PROGRAMS.map((p) => ({ "@type": "Thing", name: p.name, url: p.officialUrl }))],
};

export default function HomePage() {
  const data = getHomeData();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(homeJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <HomePageClient data={data} />
    </>
  );
}
