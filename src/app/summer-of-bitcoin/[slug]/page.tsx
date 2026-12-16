import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import OrganizationLogo from "@/components/OrganizationLogo";
import PageMasthead from "@/components/PageMasthead";
import { bitcoinOrganizations, bitcoinGuide } from "@/lib/summer-of-bitcoin";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return bitcoinOrganizations.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const organization = bitcoinOrganizations.find((entry) => entry.slug === slug);
  if (!organization) notFound();
  return {
    title: `${organization.name} · Summer of Bitcoin 2026`,
    description: `Explore ${organization.name} in the Summer of Bitcoin 2026 cohort.`,
    alternates: { canonical: `/summer-of-bitcoin/${slug}` },
  };
}

export default async function BitcoinOrganizationPage({ params }: PageProps) {
  const { slug } = await params;
  const organization = bitcoinOrganizations.find((entry) => entry.slug === slug);
  if (!organization) notFound();

  return (
    <>
      <Header />
      <main id="main">
        <PageMasthead
          crumbs={[{ label: "Home", href: "/" }, { label: "Summer of Bitcoin", href: "/summer-of-bitcoin" }, { label: organization.name }]}
          title={<span className="flex items-center gap-4"><OrganizationLogo name={organization.name} src={organization.logoUrl} size={56} /><span className="min-w-0 [overflow-wrap:anywhere]">{organization.name}</span></span>}
          lede={<p>{organization.summary} Selected for the 2026 Summer of Bitcoin cohort.</p>}
        >
          <div className="flex flex-wrap gap-2">
            {organization.profileUrl && <a className="btn btn-primary btn-sm" href={organization.profileUrl}>Official organization profile</a>}
            {organization.websiteUrl && <a className="btn btn-secondary btn-sm" href={organization.websiteUrl}>Project website</a>}
            {organization.repositoryUrl && <a className="btn btn-secondary btn-sm" href={organization.repositoryUrl}>Source repository</a>}
            <a className="btn btn-secondary btn-sm" href={organization.sourceUrl}>2026 cohort announcement</a>
          </div>
        </PageMasthead>
        <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
          {!!organization.technologies?.length && (
            <section aria-labelledby="bitcoin-org-tech" className="mb-8">
              <h2 id="bitcoin-org-tech" className="mb-3 text-lg font-semibold">Technologies</h2>
              <ul className="flex flex-wrap gap-2">
                {organization.technologies.map((tech) => <li className="chip" key={tech}>{tech}</li>)}
              </ul>
            </section>
          )}
          <section aria-labelledby="bitcoin-org-ideas">
            <h2 id="bitcoin-org-ideas" className="mb-3 text-lg font-semibold">Published project ideas</h2>
            {organization.ideas?.length ? (
              <>
                <p className="mb-4 text-sm text-[var(--text-secondary)]">These ideas were published for applicants to consider during the proposal round.{organization.profileUrl && <> <a href={organization.profileUrl} className="underline underline-offset-4">Read the original idea descriptions</a>.</>}</p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {organization.ideas.map((idea) => (
                    <li key={`${idea.track}:${idea.title}`} className="card min-w-0 p-4 [overflow-wrap:anywhere]">
                      <span className="text-sm text-[var(--text-muted)]">{idea.track}</span>
                      <h3 className="mt-1 font-semibold">{idea.title}</h3>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">{organization.profileUrl ? "OSSGrid has no indexed project ideas for this organization." : "The 2026 cohort announcement includes this organization. The public organization directory does not publish a profile or project ideas for it."}</p>
            )}
            <a className="mt-6 inline-block text-sm underline underline-offset-4" href={bitcoinGuide}>Summer of Bitcoin student guide</a>
          </section>
        </div>
      </main>
    </>
  );
}
