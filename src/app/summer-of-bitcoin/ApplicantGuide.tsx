import { ChevronDown } from "lucide-react";
import { bitcoinAnnouncement, bitcoinGuide, bitcoinTimeline } from "@/lib/summer-of-bitcoin";
import { getProgram } from "@/data/programs";

const program = getProgram("summer-of-bitcoin")!;
const proposal = bitcoinGuide + "the-proposal-round/writing-a-winning-project-proposal";
const process = bitcoinGuide + "about/how-it-works";

const schedule = [
  ["Feb 1–15", "Apply", "Choose one track. Show your coding or design portfolio and previous open-source work. Applications closed February 15 at 23:59 UTC."],
  ["Feb 16–Mar 20", "Weekly challenges", "Screened applicants received instructions by email. Each week they submitted work in their track to qualify for the next stage."],
  ["April", "Project proposal", "Qualifying students received portal access. They chose an organization and submitted a plan for a specific project."],
  ["By May 4", "Selection", "Mentors reviewed proposals, challenge work and contributions. May 4 was the scheduled notification date."],
  ["May 11–15", "Onboarding", "Students and mentors agreed on milestones and set up their work with the project community."],
  ["May 18–Aug 16", "Project work", "Students developed their projects with mentors. The midterm review ran June 29–July 3."],
  ["Aug 16–Sep 4", "Final review", "The final report and links to code or design work were due August 16. The timeline scheduled mentor review for August 17–30 and results for September 4."],
];

function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="underline underline-offset-4">{children}</a>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-t border-[var(--border)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-semibold hover:bg-[var(--bg-card-hover)] sm:px-6 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[var(--text-muted)] group-open:rotate-180" />
      </summary>
      <div className="space-y-4 px-4 pb-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:px-6 [&>p]:max-w-[80ch]">{children}</div>
    </details>
  );
}

export default function ApplicantGuide() {
  return <details id="applicant-guide" className="group border-y border-[var(--og-line)]">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
      <span className="font-display text-2xl font-semibold">Applicant brief.</span>
      <span className="flex items-center gap-2 text-sm text-[var(--og-fg-2)]">2026 timeline and eligibility <ChevronDown size={16} aria-hidden="true" className="group-open:rotate-180" /></span>
    </summary>
    <ol className="grid divide-y divide-[var(--og-line-soft)] border-t border-[var(--og-line-soft)] sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-y-0">
      {schedule.slice(0, 4).map(([when, title, body], index) => (
        <li key={title} className="p-4">
          <p className="font-mono text-xs text-[var(--program-color)]">{String(index + 1).padStart(2, "0")} · {when}</p>
          <h3 className="mt-2 text-xl font-semibold">{title}</h3>
          <p className="mt-2 text-xs text-[var(--og-fg-2)]">{body}</p>
        </li>
      ))}
    </ol>
    <div className="px-4 py-5 sm:px-6">
      <h2 className="text-xl font-semibold">Summer of Bitcoin applicant guide</h2>
      <p className="mt-2 max-w-[80ch] text-sm leading-relaxed text-[var(--text-secondary)]">The Summer of Bitcoin team runs an online internship. Students work alongside mentors from open-source Bitcoin projects to build software or improve how people use it. <Source href="https://blog.summerofbitcoin.org/about">About the program</Source></p>
      <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-[var(--text-secondary)]"><strong>2026 applications are closed.</strong> As of December 2, 2026, the latest official schedule we could verify covers 2026. Dates and rules for 2027 are unconfirmed. <Source href={bitcoinTimeline}>Official schedule</Source> · <Source href="https://summerofbitcoin.substack.com/">Program updates</Source> · <Source href="https://www.summerofbitcoin.org/apply">Official application page</Source></p>
    </div>
    <Section title="Which track fits me, and am I eligible?">
      <p><strong>Developer.</strong> Build and test software. In the 2026 challenges, developers wrote tools to read transactions and analyze Bitcoin block data. <strong>Designer.</strong> Study how people use Bitcoin and prototype improvements. Designers researched wallet users and designed interactions such as backing up keys. <Source href={bitcoinAnnouncement}>2026 track examples</Source></p>
      <p>{program.facts.eligibility.value}. The guide also asks for reliable internet, clear communication in English, open-source experience and strong coding or design skills. Developers should know Git or be able to learn it quickly. {program.facts.length.value}. <Source href={program.facts.eligibility.sourceUrl}>Eligibility checklist</Source> · <Source href={program.facts.length.sourceUrl}>2026 workload</Source></p>
      <p>In 2026 you could apply to one track. Previously selected interns could apply again and proceed directly to proposals. <Source href={bitcoinTimeline}>Application FAQ</Source></p>
    </Section>
    <Section title="How did selection work? See the 2026 timeline">
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {schedule.map(([when, title, body]) => (
          <li key={title} className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-4">
            <p className="text-xs font-medium text-[var(--text-muted)]">{when}</p>
            <h3 className="mt-1 font-semibold text-[var(--text-primary)]">{title}</h3>
            <p className="mt-1">{body}</p>
          </li>
        ))}
      </ol>
      <p>The archived proposal deadline is uncertain. The timeline lists April 25, its FAQ and the application guide give April 20, and the proposal chapter gives April 15. All three refer to 2026. <Source href={bitcoinTimeline}>Timeline and FAQ</Source> · <Source href={process}>Application guide</Source> · <Source href={bitcoinGuide + "the-proposal-round/about"}>Proposal chapter</Source></p>
      <p>The team announced 44 developer and six designer placements. These figures count students selected. <Source href={bitcoinAnnouncement}>2026 selection announcement</Source></p>
    </Section>
    <Section title="How much is paid, and when?">
      <p>For 2026, the team used purchasing power in the student’s location to set the stipend. After a successful midterm evaluation, the student received 40%. Passing the final evaluation released the remaining 60%. Each payment was converted to bitcoin at its price on the payment day. <Source href={bitcoinGuide + "about/is-it-a-paid-internship"}>Location table and payment rules</Source> · <Source href={bitcoinAnnouncement}>2026 stipend policy</Source></p>
    </Section>
    <Section title="Where should I start? OSSGrid preparation advice">
      <p><strong>Developers.</strong> Learn how a wallet constructs a transaction. Pick a repository in a language you know, run its tests, and try documenting or reproducing one issue. Save the link so a mentor can review your work.</p>
      <p><strong>Designers.</strong> Walk through a wallet’s backup or payment flow. Identify one confusing step, sketch an alternative, and test whether someone can complete the task. Keep the before-and-after screens and explain what you learned.</p>
      <p><strong>Shortlist two organizations.</strong> Search the directory by name or idea, or filter by technology and idea track. Open a profile, read the original idea, then check the repository README and contribution guide before contacting maintainers. The listings describe ideas offered to applicants. To learn what someone actually built, look for their final report or linked work.</p>
      <p><strong>Draft a proposal.</strong> State the user’s problem, your approach, the deliverables, a weekly schedule and one risk. Link relevant past work and ask the mentor for feedback. Compare your draft with examples in the <Source href={proposal}>official proposal guide</Source>. <Source href={bitcoinGuide}>Full student guide</Source></p>
    </Section>
  </details>;
}
