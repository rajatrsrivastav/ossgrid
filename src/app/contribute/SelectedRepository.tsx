"use client";

import { useSearchParams } from "next/navigation";
import GitHubRepoActions from "@/components/GitHubRepoActions";
import { githubRepo } from "@/lib/github-repos";

export default function SelectedRepository() {
  const requestedRepo = useSearchParams().get("repo");
  const selectedRepo =
    requestedRepo && /^[\w.-]+\/[\w.-]+$/.test(requestedRepo)
      ? githubRepo(`https://github.com/${requestedRepo}`)
      : null;

  if (!selectedRepo) return null;
  return (
    <section className="panel mt-8 p-5" aria-label="Selected repository">
      <p className="eyebrow mb-2">Your selected repository</p>
      <p className="font-semibold text-[var(--text-primary)]">{selectedRepo.slug}</p>
      <div className="mt-3">
        <GitHubRepoActions url={selectedRepo.url} />
      </div>
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        Check this repository’s README and CONTRIBUTING file for its own rules. Issue tracking and contribution guides vary by project.
      </p>
    </section>
  );
}
