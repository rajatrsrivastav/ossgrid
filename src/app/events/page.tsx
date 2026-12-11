import type { Metadata } from "next";
import Header from "@/components/Header";
import PageMasthead from "@/components/PageMasthead";
import EventCard from "@/components/events/EventCard";
import { getAllEvents } from "@/lib/events-data";
import { safeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Events and hackathons",
  description:
    "OSS Grid community events and hackathons, including the Eagle Buildathon.",
  alternates: { canonical: "/events" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.ossgrid.tech" },
    { "@type": "ListItem", position: 2, name: "Events", item: "https://www.ossgrid.tech/events" },
  ],
};

export default function EventsPage() {
  const all = getAllEvents();
  const upcoming = all.filter((event) => event.status !== "past");
  const past = all.filter((event) => event.status === "past").reverse();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <Header />
      <main className="flex w-full flex-1 flex-col">
        <PageMasthead
          crumbs={[{ label: "Home", href: "/" }, { label: "Events" }]}
          label="Events"
          title="Community events and hackathons"
          lede={<p>Official OSS Grid events, schedules, and announcements.</p>}
        />
        <div className="og-wrap flex-1 py-12">
          <section aria-labelledby="events-all">
            <h2 id="events-all" className="display text-2xl font-semibold text-[var(--text-primary)] md:text-3xl">
              Events
            </h2>
            {upcoming.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--text-secondary)]">No upcoming events are listed.</p>
            ) : (
              <ul className="og-inner-rows mt-6 border-t border-[var(--og-line)]">
                {upcoming.map((event) => (
                  <li key={event.slug}>
                    <EventCard event={event} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          {past.length > 0 && (
            <details className="mt-10 border-y border-[var(--og-line)]">
              <summary className="cursor-pointer py-4 font-display text-2xl font-semibold">Past events ({past.length})</summary>
              <ul className="og-inner-rows">
                {past.map((event) => <li key={event.slug}><EventCard event={event} /></li>)}
              </ul>
            </details>
          )}
        </div>
      </main>
    </>
  );
}
