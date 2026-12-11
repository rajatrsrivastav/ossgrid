"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { headerLinks } from "@/data/site";
import type { GsocOrganization, Organization } from "@/lib/types";
import type { BitcoinOrganization } from "@/lib/summer-of-bitcoin";
import type { CommandPaletteOrg } from "./CommandPalette";

const CommandPalette = dynamic(() => import("./CommandPalette"));
const openEvent = "ossgrid:search";
export const openSiteSearch = () => window.dispatchEvent(new Event(openEvent));

const pages: CommandPaletteOrg[] = headerLinks().map(({ href, label }) => ({
  id: href,
  href,
  name: label,
  logoUrl: "",
  category: "Pages",
  technologies: [],
  projectCount: 0,
  showCount: false,
}));

async function read<T>(url: string): Promise<T[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Search source returned ${response.status}`);
  return response.json();
}

async function loadOrganizations() {
  const gsoc: Promise<CommandPaletteOrg[]> = read<GsocOrganization>("/data/gsoc/organizations.json").then((records) =>
    records.map((org) => ({
      ...org, id: `gsoc/${org.slug}`, href: `/gsoc/${org.slug}`, category: "Google Summer of Code",
    })),
  );
  const lfx: Promise<CommandPaletteOrg[]> = read<Organization>("/data/organizations.json").then((records) =>
    records.map((org) => ({
      ...org, id: `lfx/${org.id}`, href: `/organization/${org.id}`, category: "LFX Mentorship",
    })),
  );
  const bitcoin: Promise<CommandPaletteOrg[]> = read<BitcoinOrganization>("/data/summer-of-bitcoin/organizations.json").then((records) =>
    records.map((org) => ({
      id: `sob/${org.slug}`, href: `/summer-of-bitcoin/${org.slug}`, name: org.name,
      logoUrl: org.logoUrl ?? "", category: "Summer of Bitcoin",
      technologies: org.technologies ?? [], projectCount: org.ideas?.length ?? 0,
      showCount: false, ideas: org.ideas?.map(({ title }) => title),
    })),
  );
  return Promise.allSettled([gsoc, lfx, bitcoin]);
}

export default function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [organizations, setOrganizations] = useState<CommandPaletteOrg[]>([]);
  const [status, setStatus] = useState<"idle" | "ready" | "partial">("idle");
  const complete = useRef(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => setOpen(true);
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((visible) => !visible);
      }
    };
    window.addEventListener(openEvent, show);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener(openEvent, show);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (!open || complete.current) return;
    let cancelled = false;
    void loadOrganizations().then((results) => {
      if (cancelled) return;
      setOrganizations(results.flatMap((result) => result.status === "fulfilled" ? result.value : []));
      complete.current = results.every((result) => result.status === "fulfilled");
      setStatus(complete.current ? "ready" : "partial");
    });
    return () => { cancelled = true; };
  }, [open]);

  return open ? <CommandPalette organizations={[...pages, ...organizations]} open={open} onClose={close}
    searchStatus={status === "idle" ? "Loading organization results…" : status === "partial" ? "Some organization results are unavailable." : undefined} /> : null;
}
