import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import PageMasthead from "@/components/PageMasthead";
import SiteSearchButton from "@/components/SiteSearchButton";
import { livePrograms } from "@/data/programs";

export const metadata = {
  title: "Page not found",
  description: "That organization or page does not exist.",
};

export default function NotFound() {
  return <>
    <Header />
    <main id="main" className="flex-1">
      <PageMasthead label="404" title="Page not found." lede={<p>Search OSSGrid or browse one of the program directories.</p>}>
        <div className="flex flex-wrap gap-3">
          <SiteSearchButton />
          <Link href="/programs" className="btn btn-secondary">Browse programs</Link>
        </div>
      </PageMasthead>
      <section className="og-wrap py-10" aria-labelledby="directories">
        <h2 id="directories">Organizations by program.</h2>
        <ul className="og-inner-rows mt-4 max-w-xl border-t border-[var(--og-line)]">
          {livePrograms().map((program) => (
            <li key={program.id}>
              <Link href={program.dashboardPath!} className="group flex items-center justify-between gap-3 py-4 hover:bg-[var(--og-hover)]">
                <span className="og-row-title">{program.name}</span><ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  </>;
}
