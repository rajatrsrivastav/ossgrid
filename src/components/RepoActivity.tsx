"use client";

import { useEffect, useState } from "react";

type Week = { week: number; days: number[] };

export default function RepoActivity({ repos }: { repos: string[] }) {
  const [repo, setRepo] = useState(repos[0]);
  const [result, setResult] = useState<{ repo: string; weeks: Week[] }>();
  useEffect(() => {
    if (!repo) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load(attempt = 0) {
      try {
        const response = await fetch("https://api.github.com/repos/" + repo + "/stats/commit_activity", { signal: controller.signal });
        if (response.status === 202 && attempt < 3) {
          timer = setTimeout(() => load(attempt + 1), 3500);
          return;
        }
        if (response.status !== 200) throw new Error();
        const weeks: Week[] = await response.json();
        setResult({repo, weeks: weeks.slice(-26)});
      } catch {
        if (!controller.signal.aborted) setResult({repo, weeks: []});
      }
    }
    load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [repo]);
  if (!repo) return null;
  const weeks = result?.repo === repo ? result.weeks : undefined;
  const days = weeks?.flatMap(({week,days}) => days.map((count,i) => ({
    date: new Date((week + i * 86400) * 1000).toISOString().slice(0,10), count
  }))) ?? [];
  return (
    <section className="border-y border-[var(--border)] py-5 text-sm" aria-label="Repository activity">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Repository activity</h2>
        <select aria-label="GitHub repository" value={repo} onChange={e=>setRepo(e.target.value)} className="field max-w-full truncate px-3 py-2">
          {repos.map(name=><option key={name}>{name}</option>)}
        </select>
      </div>
      <p className="my-3 text-[var(--text-secondary)]" aria-live="polite">
        {!weeks ? "Loading GitHub activity…" : days.length ? days.reduce((sum,d)=>sum+d.count,0).toLocaleString("en-US")+" commits in "+weeks.length+" weeks · "+weeks.filter(w=>w.days.some(Boolean)).length+" active weeks" : "GitHub activity is currently unavailable."}
      </p>
      {days.length>0 && <>
        <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label="Daily commits from oldest to newest, Sunday to Saturday">
          {days.map(({date,count})=><span key={date} title={date+" · "+count+" commits"} className="h-3 rounded-sm" style={{background:count===0?"var(--border)":count<3?"#86d5a6":count<10?"#32af73":"#087447"}}/>)}
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>{days[0].date} – {days.at(-1)?.date}</span><span>Darker green indicates more commits</span>
        </div>
      </>}
      <div className="mt-4 flex flex-wrap gap-5">
        <a className="underline underline-offset-4" href={"https://github.com/"+repo+"/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"}>Good first issues ↗</a>
        <a className="underline underline-offset-4" href={"https://github.com/"+repo+"/commits"}>Browse commits ↗</a>
      </div>
    </section>
  );
}
