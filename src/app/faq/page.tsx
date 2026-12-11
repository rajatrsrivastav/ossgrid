import type { Metadata } from "next";
import FirstTimerFAQ from "@/components/FirstTimerFAQ";
import Header from "@/components/Header";
import PageMasthead from "@/components/PageMasthead";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about open-source contribution, mentorship, and applications.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  return <>
    <Header />
    <main id="main">
      <PageMasthead title="Frequently asked questions." crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <FirstTimerFAQ />
    </main>
  </>;
}
