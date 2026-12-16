import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import PageMasthead from "@/components/PageMasthead";
import { Suspense } from "react";
import SelectedRepository from "./SelectedRepository";

export const metadata: Metadata = {
  title: "Start contributing",
  description: "A practical path from finding an open-source organization on OSSGrid to contributing to that project.",
  alternates: { canonical: "/contribute" },
};

const steps = [
  {
    title: "Discover",
    body: "Browse GSoC, LFX and Summer of Bitcoin organizations on OSSGrid for a project that matches your interests and skills. Read the selected repository’s README and its own contribution guidance before starting.",
  },
  {
    title: "Choose an issue",
    body: "Search that project’s open issues for documentation, bugs, or beginner-friendly labels. Labels are suggestions, not a promise of easy work. Check that the issue is still relevant and coordinate with its maintainers before starting.",
  },
  {
    title: "Fork and clone",
    body: "Use Fork on the repository’s GitHub page, then copy your fork’s clone URL from Code. Run git clone with that URL and enter the project directory. Follow its README to install dependencies.",
  },
  {
    title: "Make changes",
    body: "Create a branch with git switch -c fix/short-description. Make one focused change, follow the existing code style, and run the project’s checks. Review git diff, stage the relevant files with git add, and use git commit with a message explaining the change.",
  },
  {
    title: "Submit a pull request",
    body: "Push your branch to your fork with git push -u origin fix/short-description. Open a pull request to the upstream project’s default branch. Link the issue, explain the result, include test results when useful, and respond to review feedback.",
  },
  {
    title: "Stay with the community",
    body: "Recognition for your work comes from that project and its maintainers. Keep contributing where you started, or use OSSGrid again to shortlist another organization.",
  },
];

export default function ContributePage() {
  return (
    <>
      <Header />
      <main className="flex w-full flex-1 flex-col">
        <PageMasthead
          crumbs={[{ label: "Home", href: "/" }, { label: "Start contributing" }]}
          label="Open source"
          title="Start contributing"
          lede={
            <p>
              OSSGrid helps you pick an organization. Contribution happens on that project’s repository — not on OSSGrid itself.
            </p>
          }
        />
        <div className="og-wrap flex-1 py-12">
          <Suspense fallback={null}>
            <SelectedRepository />
          </Suspense>

          <ol aria-label="Contribution steps" className="grid gap-4 md:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-[var(--og-line)] py-5">
                <span className="num text-xs font-medium text-[var(--text-muted)]">{`Step ${index + 1}`}</span>
                <h2 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{step.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
              </li>
            ))}
          </ol>

          <section className="mt-12 border-t border-[var(--border)] pt-8">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Good places to begin</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/lfx" className="btn btn-primary">
                Explore LFX organizations
              </Link>
              <Link href="/gsoc" className="btn btn-secondary">
                Explore GSoC organizations
              </Link>
              <Link href="/summer-of-bitcoin" className="btn btn-secondary">
                Explore Summer of Bitcoin
              </Link>
              <Link href="/guide" className="btn btn-secondary">
                Contributor playbook
              </Link>
              <Link href="/#explore" className="btn btn-secondary">
                Search organizations
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
