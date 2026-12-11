import records from "../../public/data/summer-of-bitcoin/organizations.json";

export interface BitcoinOrganization {
  slug: string;
  name: string;
  sourceUrl: string;
  summary?: string;
  logoUrl?: string;
  profileUrl?: string;
  websiteUrl?: string;
  repositoryUrl?: string;
  technologies?: string[];
  ideas?: { title: string; track: string }[];
}

export const bitcoinOrganizations: BitcoinOrganization[] = records;
export const bitcoinYear = 2026;
export const bitcoinGuide = "https://guide.summerofbitcoin.org/";
export const bitcoinTimeline = "https://www.summerofbitcoin.org/how-it-works/";
export const bitcoinArchive = "https://www.summerofbitcoin.org/past-programs";
export const bitcoinAnnouncement = "https://blog.summerofbitcoin.org/summer-of-bitcoin-2026-announcing-the-next-generation-of-bitcoin-builders/";
