import { ogCard, OG_SIZE } from "@/lib/og";
import { siteDescription, siteTagline } from "@/data/site";

export const alt = `OSSGrid. ${siteTagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "Projects · Guides · Events · Mentorship",
    title: siteTagline,
    summary: siteDescription,
    stats: [],
  });
}
