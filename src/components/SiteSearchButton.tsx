"use client";

import { Search } from "lucide-react";
import { openSiteSearch } from "./SiteSearch";

export default function SiteSearchButton({ compact = false }: { compact?: boolean }) {
  return compact ? (
    <button type="button" onClick={openSiteSearch} className="og-search-trigger icon-btn icon-btn-bordered" aria-label="Search OSSGrid" title="Search OSSGrid (Ctrl+K or ⌘K)">
      <Search size={15} aria-hidden="true" />
    </button>
  ) : (
    <button type="button" onClick={openSiteSearch} className="btn btn-primary">
      <Search size={16} aria-hidden="true" /> Search OSSGrid
    </button>
  );
}
