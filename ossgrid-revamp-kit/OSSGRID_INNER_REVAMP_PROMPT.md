# OSSGrid: inner-page revamp prompt (paste into Codex / Cursor in the `ossgrid` repo)

> Attach these files from the kit along with this prompt:
> `concept/ossgrid-inner-concept.png` (the visual target), `concept/index.html` (reference markup and CSS, ported from the live `.cine` tokens), `screens/landing-desktop.png` and `screens/landing/landing-scroll-sheet.png` (the standard), `screens/before/*` (what to fix), plus `DESIGN_SYSTEM.md` and `AUDIT.md`.

---

You are a principal product designer-engineer working in the OSSGrid Next.js (App Router) + Tailwind v4 repo. The **landing page (`/`) is the design standard**. It is built inside a scoped `.cine` class (warm ivory on near-black, Newsreader serif display, Manrope prose, JetBrains Mono for data only, ivory-alpha hairlines, 2–4px radii, no shadows, one easing curve). Every other route currently renders with the older global `:root` tokens: grey `#191b1e` cards, white-alpha borders, 6px radii, 18px sans section headings and wall-to-wall 13px mono. That makes them look like a generic AI-generated dashboard.

**Goal:** rebuild every inner route so it is visibly the same product as `/` and raises the bar for a data-dense directory. Work **design-first**. Before you edit components, write a short plan in `docs/inner-revamp-plan.md` that lists files to change, the shared primitives, and the order of work, and then follow it.

## Rule #1: do not modify the landing page
- No visual or behavioral change to `/`: none of its sections, art, scroll scenes, copy or its `.cine*` CSS output.
- You may **extract** its tokens and primitives into shared files, but `/` must render pixel-identical afterward. Take before and after screenshots of `/` at 1440 and 390 in both themes and diff them (see the Verification section).
- If a `.cine` rule needs changing for reuse, add a new shared class or variable rather than editing the landing page's rule.

## Rule #2: data stays honest
Do not invent counts, stipends, dates, mentors or ideas. Read everything from the existing data layer. If a value is missing, show "—" with a source link, not filler text. Delete filler descriptions like "*X* participates in LFX Mentorship." (6 appear on `/gsoc` and 4 on `/lfx`). When there is no description, show the org's category plus its top technologies instead.

## Anti-slop ban list (reject any PR that has these)
1. Uniform grids of grey bordered cards for directories, project lists, proposals, steps or resources (no `bg-[#191b1e]`, `bg-[var(--bg-card)]` slabs, no `rounded-md`/`rounded-lg`/`rounded-xl` on surfaces).
2. Raw checkbox sidebars as the main filter UI, or a "Filters" button that opens a duplicate of that sidebar.
3. Stacked accordion walls (like the SOB "applicant guide" box) placed above the content the user came for.
4. Sans 18px/600 section headings under a serif page title. Every section heading uses the serif scale.
5. More than one mono run per row, mono body copy, or mono tags as the default chip.
6. Repeating link rows ("View Repository · Contribute · Report Issue · View Contributors") in every card. Show links once, on the detail page or in the preview panel.
7. The same status pill on every row (for example 273 green "Accepted" pills). Show a status only when it differs from the default.
8. Provenance strings repeated per row ("from satwiksps/GSoC_archive_2026 (MIT)"). Put them once in a sources note.
9. Drop shadows, glassy blur cards, gradient text, emoji icons, green check-circle bullets on every list item, or filled green pill tabs.
10. Radius values other than 2px (controls), 4px (tiles and panels) and 999px (chips only).
11. Pure white `#fff` text or borders in dark mode. Use `--cine-fg` / ink-alpha.
12. Any centered narrow column inside a left-aligned masthead (this mismatched axis shows up on community, events, contribute, member and the program stubs).

## Shared foundation (milestone 1, nothing else ships before this)

### 1. Promote `.cine` to the app-wide theme
- Create `app/styles/tokens.css` (or the repo's equivalent) that defines these on `:root` (dark) and `[data-theme=light]`, using the **exact values** from `DESIGN_SYSTEM.md §1`:
  `--og-shade, --og-ink, --og-bg (#050506), --og-raised (#121315), --og-fg (#f5f3ef), --og-fg-2 (#c9c7c2), --og-fg-3 (#8f8e94), --og-line (ink/.16), --og-line-soft (ink/.08), --og-line-strong (ink/.34), --og-hover (ink/.06), --og-accent (#1ac66e), --og-ease (cubic-bezier(.22,1,.36,1))`, along with the light values (`#f7f6f3 / #fff / #1a1917 / #4a4743 / #6b675f / #1a191724 / #1a191752 / #166534`).
- Alias the old globals to these so legacy components inherit them while you migrate: `--bg-base → --og-bg`, `--bg-card → transparent`, `--border → --og-line-soft`, `--border-strong → --og-line-strong`, `--text-* → --og-fg*`, `--shadow-card → none`.
- Keep the program colors (`--program-gsoc #f59e0b`, `--program-lfx #22c55e`, `--program-sob #fb923c`, and so on, plus the light variants) and expose `--program-color` per route through `data-program="gsoc|lfx|sob|outreachy|gssoc|mlh"` on `<main>`.
- In Tailwind v4, map these into `@theme` (`--color-og-fg`, etc.) so components use `text-og-fg`, `border-og-line` and similar, with no hex values in JSX.

### 2. Type scale (shared utility classes, mirroring the landing page)
| Class | Font | Size | Weight / tracking / leading |
|---|---|---|---|
| `.og-display` | Newsreader | `clamp(2.6rem, 6.9vw, 7rem)` | 760 / -0.026em / .96 |
| `.og-h1` (inner page title) | Newsreader | `clamp(2.5rem, 6vw, 6.5rem)` | 760 / -0.026em / .96 |
| `.og-h2` (section) | Newsreader | `clamp(2rem, 4.2vw, 4rem)` | 720 / -0.024em / .98 |
| `.og-h3` | Newsreader | `clamp(1.5rem, 2.2vw, 2.25rem)` | 700 / -0.02em / 1.05 |
| `.og-name` (row title) | Newsreader | 22–24px | 700 / -0.015em / 1.05 |
| `.og-num` | Newsreader, `font-variant-numeric: tabular-nums` | 28–46px | 700 / -0.02em / 1 |
| `.og-lede` | Manrope | `clamp(1.05rem, 1.35vw, 1.2rem)` | 400 / normal / 1.7, max 36rem |
| body | Manrope | 15–16px | 400–500 / 1.55 |
| `.og-label` | JetBrains Mono | 11px uppercase | 400 / .06em, only for column heads, axis labels and kbd |
| `.og-meta` | JetBrains Mono | 12px | 400, at most **one** mono line per row (the tech list) |
Voice: section headings are sentence or lower case **ending with a period**, as on the landing page ("26 organizations.", "projects by year.", "before you apply.").

### 3. Primitives (`components/og/*`), ported from `.cine`
- `Button` (`solid | line | text`), 52px for large / 40px default / 34px compact, 2px radius, with `.cine-btn` hover and focus behavior.
- `Chip` (999px radius, `aria-pressed` inverts to ivory fill, with a mono count `small`).
- `Link` (underline using `--og-line-strong`, offset 6px, turning `--og-fg` on hover).
- `Numbers` (`dl`, serif `dd` and Manrope `dt`, with a radial scrim when placed over art).
- `Facts` (hairline `dl`, `9rem 1fr`).
- `YearStones` (14×14 squares, 2px radius, off `ink/.08`, on `--program-color`, with an `aria-label` like "Accepted 2021–2026, 6 years").
- `BarSpark` (projects per year, ivory `ink/.12` bars with the current year in program color and mono axis labels `'16 → '26`, no gridlines).
- `Tile` (gradient `raised → bg`, 1px `line-soft`, 4px radius, hover `ink/.24`).
- `Panel` (Tile plus the 1px program-colored gradient top edge).
- `HairlineRow` / `DataTable` (rows separated by `line-soft`, a mono 11px uppercase header, hover `--og-hover`, a selected row gets a 2px left program-colored rule).
- `Accordion` (identical to the landing page FAQ: hairline rows, `+` rotates to `×`, height animation).
- `Masthead` (generalize `.cine-masthead[data-art]`: art per program with a `.97 → .75 → .15` left scrim, breadcrumb, eyebrow with a program dot, `og-h1`, lede, CTA row, right column `Numbers` + `Facts`).
- `EmptyState` (a serif line, one sentence, one primary action and one secondary link; never bare grey "No X yet.").
- `Skeleton` (ivory `ink/.06` shimmer bars that match the final row geometry).

### 4. One app shell
- **Nav:** use the landing page nav on every route (logo · Programs GSoC LFX Proposals Playbook FAQ Community Events · ⌘K trigger · theme · X · Support · outlined "Explore programs"). Mark the active section with ivory text and a 1px underline. Remove the separate search-bar header used on `/gsoc`, `/lfx` and `/proposals`.
- **⌘K:** one global palette (`cmdk` or the existing one) available on every route, including `/`, without changing the landing page's visual layout. Only add the trigger if the landing nav already has room; otherwise bind only the keyboard shortcut there. Give it grouped results (Organizations · Technologies · Project ideas · Pages), fuzzy ranking with prefix and word-start boosts (so "kube" puts Kubernetes and KubeEdge first), highlighted matched characters, program dots, recent searches, `↑↓ Enter Esc` hints, and filtering across GSoC, LFX and SOB.
- **Footer:** reuse the landing page footer component exactly.
- **Breadcrumbs:** mono 12px `fg-3`, with the current page in `fg-2`. Create a real `/programs` index (reuse the landing page's "two programs, indexed in full." chapter summary plus the "dashboards on the way." list as static sections, rendered in the shared primitives) and a real `/faq` route (reuse the landing page FAQ data and Accordion). Point the breadcrumbs at them.
- **404:** wrap it in the app shell, add the ⌘K input inline and list 6 popular orgs.

### 5. Motion (`motion/react`)
- Masthead: title lines rise with `y: .45em → 0` over .9s with an .11s stagger. Lede, CTA and numbers fade up 10px with .26/.38/.52s delays (the same curve as `cineRise`/`cineFade`).
- Rows: a stagger of 18ms per row, capped at the first 12 rows, and **only on first mount**, never on filter changes.
- Filter changes: `layout` animations on the list with a 180ms opacity crossfade. The preview panel uses a 220ms slide plus fade.
- Hover: 180ms border and background transitions on `--og-ease`.
- `useReducedMotion()` disables everything and matches the landing page's `prefers-reduced-motion` CSS.

## Page-by-page blueprint

### A. Program directories: `/gsoc`, `/lfx`, `/programs/summer-of-bitcoin` (one shared `ProgramDirectory` template)
Match `concept/ossgrid-inner-concept.png` (top half).
1. **Masthead**: program art (keep `/art/exhibit-gsoc-*`, `/art/exhibit-lfx-*`, and the SOB gold coin render), a breadcrumb, an eyebrow ("Run by Google · 2026 orgs announced"), `og-h1` (for example "GSoC 2026." / "LFX Mentorship." / "Summer of Bitcoin."), a lede, **one solid CTA + one line CTA + text links** (SOB: "Browse organizations ↓" solid, "Student guide" line, "Past cohorts" and "2026 cohort announcement" as text links). On the right: `Numbers` (2×2, **never clipped**, wrapping below the lede under 1100px) and `Facts` (Stipend · Length · Who can apply · Cadence, each with a `source` link), plus `YearStones` for cohorts.
2. **Cycle / term timeline** (replaces the 4 "yearly cycle" cards and the 3 "term" cards): a single full-width hairline track with phase segments (Orgs apply → Announced → Contributors apply → Coding). It shows months in mono 11px, a program-colored "now" marker, and a short label under each phase. For LFX, show 3 terms on the same track with Concluded / Next written as text, not pills.
3. **Applicant brief** (replaces the SOB accordion box): one hairline strip with the label "Applicant brief / Four steps." and 4 numbered columns (`01` in program color, one bold phrase plus one line each), then "Full guide →". It is collapsible to a single line, and the state persists in localStorage.
4. **Section head**: `og-h2` "{n} organizations." on the left, with a one-line explanation of the sort order on the right.
5. **Sticky toolbar** (`top: 64px`, hairlines above and below, solid `--og-bg`): a search input (focused with `/`, filtering name, description and tech), category/track chips with counts (an `aria-pressed` single-select row that scrolls horizontally on mobile), a Sort control (Relevance · Most projects · Most years · Newest · A–Z), a Rows/Grid segmented toggle, and a "Filters · n" button that opens a **right slide-over** (desktop) or **bottom sheet** (mobile) with Year, Technologies (searchable, with counts), Quick filters (New this year · Veteran 5+ years · Has public proposals) and, for LFX, Org size. Show an active-filter row below it: "Showing 24 of 524 · Rust × · 2026 × · Clear". Sync every filter to the URL query (`?tech=Python&quick=veteran`, keeping the existing params the landing page links to).
6. **Results (Rows view, the default)**: a `DataTable` with columns `logo 44 | Organization (serif name + NEW badge if first year, one-line description with ellipsis, one mono tech line with up to 4 items, matched tech in fg-2) | Category/Track | YearStones (last 6–11 years) | Projects (serif tabular number + "projects") | →`. Row height 76–84px. Clicking a row opens the **Preview panel**. Enter or a double click opens the detail page. `↑/↓` moves the selection, Esc closes the preview.
7. **Preview panel** (sticky right column, 400–440px, `Panel` with the program top edge): the org name in serif with a period, the description, a 3-cell numbers strip (projects this year · years · mentors), this year's ideas or projects as numbered hairline rows, a stack line, and actions ("Open {org} →" solid, "Ideas list ↗" line, then Chat / Contributor guide as text links). On mobile it becomes a full-height sheet.
8. **Grid view** (optional toggle): `Tile`s in 3 columns with **fixed height**: name, description (2 lines), a BarSpark and "27 projects · 11 years". No link rows.
9. **Scale**: paginate or virtualize. Render the first 40 rows on the server and stream or virtualize the rest (`@tanstack/react-virtual`), or use "Show 40 more". The `/gsoc` HTML must drop from 1.56 MB to under 300 KB. Stop prefetching org pages and GitHub data per card (the current `/api/github-repository` and `?_rsc=` 429s). Prefetch only on hover intent (≥150ms) or preview open.
10. **States**: a skeleton for rows and the preview; an empty state ("no organizations match." + "Clear filters" + the 3 nearest suggestions); an error state with retry.

### B. Organization detail: `/gsoc/{slug}` and `/organization/{slug}` (one shared `OrgDetail` template)
Match `concept/ossgrid-inner-concept.png` (bottom half).
1. **Header**: breadcrumb (Program / Organizations / Org), then the logo (48px tile, aligned to the title's cap height and **in the same row as the title**), an `og-h1` org name with a period, and a lede (the real description, or category plus top tech when there isn't one). One solid CTA ("Read the ideas list ↗" / "Open the LFX portal ↗"), one line CTA (GitHub), and text links (Website · Chat · Contributor guide). On the right: `Numbers` (Projects · Years · This year) and `Facts` (Category · Languages · Last checked + source). Program chips (CNCF, Security, Accepted 2026) become plain `fg-2` text in the eyebrow.
2. **Tabs**: hairline underline tabs (Projects n · Ideas 2026 n · Mentors n · Proposals n). The active tab gets ivory text and a 1px underline, not a filled green pill. Sync the tab to `?tab=`.
3. **Body grid**: `240px TOC | content | 320–340px sidebar`.
   - TOC: sticky year list ("26 · 2026 · 4 projects"), with the active year from IntersectionObserver shown as an ivory left rule.
   - Content: per year, a serif year heading plus a mono meta line ("4 projects · Term 3 Sep–Nov"), then **numbered hairline project rows**: `01 | serif title (22px) + 2-line description + one mono tech line | mentor handle + "Repo ↗"`. The LFX per-project links (Source / Issue / LFX portal) collapse into one "Links ▾" menu per row. Delete the repeated "View Repository · Contribute · Report Issue · View Contributors". Years older than the last two start collapsed, with "Show 2023 · 3 projects" in hairline accordion style. Add in-org search when there are more than 20 projects.
   - Sidebar: "Projects per year" `BarSpark` (LFX terms as stacked ivory shades, not green/grey), `YearStones` participation, "Before you apply" as numbered `Facts` rows, a Stack list (one mono list in which tech and topics are unified), and the Next term / timeline as `Facts`.
4. **Mentors tab**: hairline rows with avatar, handle, projects mentored and years.
5. **Proposals tab**: the same row component as `/proposals`.
6. **P0 fix**: no horizontal overflow at 320–390px. The content column must be `min-w-0`, long tech strings must wrap or truncate, and the tables must scroll inside their own container. Today `/organization/kyverno` renders 822px wide at 390px.

### C. Editorial pages: `/guide`, `/contribute`, `/faq` (new), plus long-form program guides
1. Masthead stays as it is (the serif hero is good), on the shared `Masthead`.
2. **Layout**: `220px sticky TOC | article (max 68ch, 17–18px Manrope, 1.7 leading) | optional 260px aside for callouts`. The TOC has mono numbers, an active-section ivory left rule, and a progress hairline. On mobile it becomes a collapsible "On this page" bar pinned under the nav.
3. Sections: `og-h2`-scale serif headings with periods. Replace 2×2 card grids with **numbered hairline lists** or a two-column `Facts` layout. Replace green check-circle bullets with an en-dash or a mono index.
4. **Callouts**: a 2px left rule in `--og-accent` (tip) or program color (program-specific), with a mono label ("NOTE", "GSOC"). No boxed backgrounds.
5. **Contribution checklist**: keep the localStorage behavior. Render it as an ordered hairline list with custom 16px square checkboxes (2px radius, ivory check), a progress bar (hairline track with an ivory fill, "6 of 18") and "Reset".
6. "Checklist per program" and the FAQ use the **landing page Accordion**, with a program dot in the row label.
7. Resources: hairline rows (title, one-line why, source domain in mono, ↗) without link rows.
8. `/contribute`: reuse the landing page's "how people actually get selected." numbered 3-column step pattern (`01–06`, two rows of three, with hairline column dividers) and end with one CTA row (solid "Explore LFX organizations", line "Explore GSoC organizations", text links).

### D. `/proposals`: proposals library
1. Masthead plus a numbers strip (proposals · orgs · years covered · accepted share).
2. A sticky toolbar like A.5: search (title, org, author), Year chips (the latest 6 plus "Earlier ▾"), status as a segmented control (All · Accepted · Not accepted · Unknown), org filter in the slide-over, and Sort (Newest · Org A–Z).
3. Results **grouped by year**, with a serif year heading and count, as a `DataTable` of `title (Manrope 16/600) + ↗ | org (link) | author | format (PDF/Doc) | status only when it is not "Accepted"`. Paginate at 50 per page or virtualize. Show provenance ("from satwiksps/GSoC_archive (MIT)") **once** in a sources line under the toolbar.
4. Clicking a row opens a preview (title, org, year, author, an abstract if available, "Open proposal ↗", "More from {org}").

### E. Program stubs: `/programs/{outreachy|gssoc|mlh-fellowship}` (and SOB until its data ships)
- Use the shared `Masthead` (eyebrow "Coming to OSSGrid · run by {org}"), a lede and `Facts` that show only verified values. Remove the developer-facing "What a dashboard needs" panel from the public UI, or move it into a small "Help build this dashboard →" text link to the GitHub issue.
- Add the program's cycle timeline (A.2) if dates are verified, a "Get notified" link (GitHub watch/issue), and "Meanwhile, browse GSoC / LFX" as text links.

### F. Community: `/community`, `/events`, `/community/members/{slug}`
- Left-aligned on the same `og-wrap` axis as the masthead (no centered 600px column).
- `/community`: an `og-h2` "what oss grid is." plus a lede, partner communities as hairline rows (name in serif, role in mono label, one line, ↗), members as an avatar row with name and role, then events and announcements. Each empty section shows one designed `EmptyState` (for example "no events yet." with "Suggest an event →" and "Follow on X →"). Merge empty sections rather than stacking three empty headings.
- `/events`: an upcoming list grouped by month (date block in serif + mono weekday | title | format · location | ↗) and a past events list collapsed below. When the list is empty, show one `EmptyState` with "Submit an event" and links to the GSoC/LFX timelines.
- `/community/members/{slug}`: a masthead with avatar, then `Numbers` (projects · events · contributions), skills as one mono line, and projects and events as hairline rows.

### G. 404 and error pages
Inside the shell: a serif "this page moved." heading, one line of copy, an inline ⌘K search input, 6 popular orgs as text links, and a "Back to programs" button.

## Responsive and theme rules
- Breakpoints: 390 (base), 768, 1024, 1280, 1600. The directory becomes toolbar plus rows below 1024, and the preview becomes a sheet. Rows keep logo, name, description and a projects number; YearStones and Track hide below 768.
- Tap targets are at least 44px. The chip rows scroll horizontally with an edge fade. Filters become a bottom sheet with "Show 24 results".
- **Light theme parity**: every primitive uses tokens only. Verify that every route in `[data-theme=light]` matches the landing page's light look (paper `#f7f6f3`, ink `#1a1917`, light program colors, light masthead art).
- Contrast: body text is at least 4.5:1 and `fg-3` is used only for 12px+ metadata (check `#8f8e94` on `#050506`).

## Implementation plan (design-first milestones, one PR each)
1. **M0 · Baseline**: a Playwright script captures `/`, `/gsoc`, `/lfx`, `/programs/summer-of-bitcoin`, `/gsoc/zulip`, `/organization/kyverno`, `/guide`, `/proposals`, `/community`, `/events` and the 404 page at 1440 and 390, dark and light → `artifacts/before/`. Write `docs/inner-revamp-plan.md`.
2. **M1 · Foundation**: tokens, Tailwind `@theme`, type classes and primitives in `components/og/*`, plus a `/dev/og` style-guide page (excluded from the sitemap and `noindex`) showing every primitive in both themes. The landing page diff must be 0.
3. **M2 · Shell**: unified nav, global ⌘K, footer, breadcrumbs, `/programs`, `/faq`, 404.
4. **M3 · ProgramDirectory**: masthead, timeline, applicant brief, sticky toolbar, slide-over filters, rows, preview, virtualization, URL sync, all states. Ship on `/programs/summer-of-bitcoin` first, then `/gsoc` and `/lfx`.
5. **M4 · OrgDetail**: shared for GSoC and LFX, fixing the mobile overflow.
6. **M5 · Editorial**: `/guide`, `/contribute`, `/faq`.
7. **M6 · Proposals, community, events, member, program stubs.**
8. **M7 · Polish**: motion pass, reduced motion, light-theme pass, Lighthouse, and deleting dead legacy styles (`--bg-card` slabs, 6px radii, unused card components).

## Verification checklist (paste the results in each PR)
- [ ] **Landing page untouched**: a pixel diff of `/` (1440 and 390, dark and light) against M0 is 0%, or only anti-aliasing noise under 0.1%.
- [ ] **Visual parity**: side-by-side screenshots of each inner route next to `/` and `concept/ossgrid-inner-concept.png`. They show the same palette, serif scale, hairlines and radii. There are no grey slabs (grep for `#191b1e`, `#1d2023`, `bg-card`, `rounded-lg`, `rounded-xl` in changed files → 0).
- [ ] **Responsive**: 320, 390, 768, 1024, 1280, 1440 and 1600 show no horizontal overflow (`document.documentElement.scrollWidth === innerWidth` on every route, including `/organization/kyverno`), and the stat strips are never clipped.
- [ ] **Themes**: every route is checked in dark and light. The masthead art swaps, and contrast passes axe.
- [ ] **Keyboard**: `⌘K`/`Ctrl+K` and `/` focus correctly; `↑↓ Enter Esc` work in the rows and preview; Tab order is logical; focus rings are visible (2px `--og-accent`, offset 3px); the slide-over and sheet trap focus and restore it on close.
- [ ] **Search quality**: "kube" ranks Kubernetes and KubeEdge in the top 3, "rust" returns the Rust orgs, matches are highlighted, and results are grouped.
- [ ] **Data honesty**: 0 occurrences of "participates in LFX Mentorship" on GSoC pages, no invented values, and every fact row has a source link.
- [ ] **Noise**: 0 repeated "View Repository · Contribute · Report Issue · View Contributors" rows on list pages, and status pills appear only when they are non-default.
- [ ] **Performance**: Lighthouse mobile for `/gsoc`, `/organization/kyverno` and `/guide` scores at least 90 for Performance and at least 95 for Accessibility, Best Practices and SEO. `/gsoc` HTML is under 300 KB, LCP under 2.5 s, CLS under 0.05. No 429s in the console when scrolling the full `/lfx` directory.
- [ ] **Motion**: animations run only on first mount, never on filter changes, and everything is off with `prefers-reduced-motion`.
- [ ] **Regression**: URL filter params used by the landing page (`/gsoc?tech=Python`, `/gsoc?quick=veteran`, `?quick=new`) still work, and the sitemap routes all return 200.
