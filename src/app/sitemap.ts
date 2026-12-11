import bitcoinOrganizations from "../../public/data/summer-of-bitcoin/organizations.json";
import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import { GsocOrganization, Organization } from "@/lib/types";
import { comingSoonPrograms } from "@/data/programs";
import { getAllMembers } from "@/lib/community-data";
import { getAllEvents } from "@/lib/events-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.ossgrid.tech";
  // Pages change when the data does, so the data files' modification time is the honest date.
  const mtime = (f: string) => (fs.existsSync(f) ? fs.statSync(f).mtime : new Date());
  const lfxUpdated = mtime(path.join(process.cwd(), "public", "data", "organizations.json"));
  const gsocUpdated = mtime(path.join(process.cwd(), "public", "data", "gsoc", "organizations.json"));
  const now = new Date(Math.max(lfxUpdated.getTime(), gsocUpdated.getTime()));

  const filePath = path.join(process.cwd(), "public", "data", "organizations.json");
  if (!fs.existsSync(filePath)) {
    throw new Error(`Sitemap generation failed: ${filePath} does not exist.`);
  }

  const organizations: Organization[] = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const gsocPath = path.join(process.cwd(), "public", "data", "gsoc", "organizations.json");
  const gsocOrgs: GsocOrganization[] = fs.existsSync(gsocPath) ? JSON.parse(fs.readFileSync(gsocPath, "utf8")) : [];

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/lfx`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gsoc`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contribute`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/proposals`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/community`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/events`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...["/programs", "/faq", "/summer-of-bitcoin", ...bitcoinOrganizations.map((org) => `/summer-of-bitcoin/${org.slug}`)].map((pathname) => ({
      url: `${baseUrl}${pathname}`,
      changeFrequency: "monthly" as const,
      priority: pathname === "/summer-of-bitcoin" ? 0.9 : 0.7,
    })),
    ...getAllMembers().map((member) => ({
      url: `${baseUrl}/community/members/${member.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...getAllEvents().map((event) => ({
      url: `${baseUrl}/events/${event.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...comingSoonPrograms().map((p) => ({
      url: `${baseUrl}/programs/${p.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...organizations.map((org) => ({
      url: `${baseUrl}/organization/${org.id}`,
      lastModified: lfxUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...gsocOrgs.map((org) => ({
      url: `${baseUrl}/gsoc/${org.slug}`,
      lastModified: gsocUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];

  return routes;
}
