import type { Metadata } from "next";
import { bitcoinOrganizations } from "@/lib/summer-of-bitcoin";
import BitcoinExplorer from "./BitcoinExplorer";

export const metadata: Metadata = {
  title: "Summer of Bitcoin 2026 organizations",
  description: "Browse the 2026 Summer of Bitcoin cohort, find published project ideas, and explore official applicant resources.",
  alternates: { canonical: "/summer-of-bitcoin" },
};

export default function SummerOfBitcoinPage() {
  return <BitcoinExplorer records={bitcoinOrganizations} />;
}
