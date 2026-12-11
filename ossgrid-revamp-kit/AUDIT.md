# OSSGrid inner-page UI/UX audit

Audited on 12 Dec 2026 against the live `https://www.ossgrid.tech/`, using headless Chrome at 1440×900 and 390×844, in both dark and light themes. I found the routes through the nav, the footer and `/sitemap.xml` (639 URLs: 13 top-level routes, about 520 `/gsoc/{slug}` pages and 102 `/organization/{slug}` LFX pages).
The landing page (`/`) is the benchmark and is **not** in scope for changes. The full extracted design standard is in `DESIGN_SYSTEM.md`, and the "before" screenshots are in `screens/before/`.

## 0. Landing page standard in one paragraph
Warm ivory `#f5f3ef` on near-black `#050506`, ivory-alpha hairlines (`/.08 /.16 /.34`), 2–4px radii and no shadows. Headlines are huge lowercase Newsreader serif ending in a period, prose is Manrope at 15–16px with a 36rem measure, and JetBrains Mono is kept for tiny data labels. Stats are `dl` hairline rows, participation shows as 14px "stones", and program color is used only as signal. Sections get 88–180px of vertical rhythm, everything eases on `cubic-bezier(.22,1,.36,1)`, and reduced motion is respected. All of it lives in a scoped `.cine` class.

## 1. Root cause behind every inner page
| # | Problem | Evidence |
|---|---|---|
| R1 | **Two design systems.** Only `/` sits inside `.cine`. Every inner route renders with the global `:root` tokens: cool grey `#191b1e`/`#1d2023` slabs, pure-white-alpha borders `#ffffff17` and text `#f2f3f5`. | Computed styles: the landing page has 0 `rgb(25,27,30)` surfaces; `/gsoc` has 715 `rgb(29,32,35)` and 148 `rgb(25,27,30)` |
| R2 | **Hierarchy cliff.** The page title is a 78px serif, then every section heading drops to **Manrope 18px/600** ("The yearly cycle", "Browse organizations", "Projects by year"). The landing page uses an 81px serif `.cine-h2` for each section. | Heading dump in `shots/report*.json` |
| R3 | **Mono and 13px overload.** `/gsoc` has 2,857 nodes at 13px and 2,318 JetBrains Mono nodes; Kyverno has 1,000 at 13px. The landing page is mostly 15–16px, with only 18 mono nodes. | Same |
| R4 | **Radius drift.** 6px cards (151 on `/gsoc`), 8px elsewhere, and 9999px "Accepted" pills on every proposal row. The landing page is 2px/4px with chips only. | Same |
| R5 | **Two different app shells.** The landing page, org pages and the playbook use the text-link nav. `/gsoc`, `/lfx` and `/proposals` replace it with a search-bar header and **no nav links**. The 404 page has no nav or footer at all. | `screens/before/gsoc-desktop.png` vs `landing-desktop.png` |
| R6 | **Card soup as the default answer.** Directories, project lists, playbook sections and contribute steps are all bordered grey boxes in a uniform grid. The landing page uses ruled rows, featured tiles and generous spacing. | All the "before" screenshots |

---

## 2. Route-by-route teardown

### 2.1 `/gsoc`: GSoC 2026 dashboard (directory template)
Screens: `gsoc-desktop.png`, `gsoc-desktop-card-grid.png`, `gsoc-mobile.png`, `gsoc-cmdk.png`
What already works: a `.cine-masthead` with GSoC art, a serif title, and a ⌘K palette.
Where it breaks:
1. **The stat strip clips off the right edge** at 1440px ("$750–6.6k" runs into the viewport edge). It is also a boxed 4-cell table instead of `.cine-numbers`.
2. **"The yearly cycle" is 4 grey cards** with mono amber month labels: a timeline drawn as card soup. It should be one hairline timeline bar with a "you are here" marker.
3. **The filter bar is boxed twice.** Category tabs sit in one box, and "524 organizations" with Filters and Sort sit in a second row of the same box. "Filters" opens a duplicate of the left sidebar.
4. **The left sidebar is a raw checkbox list** (Quick filters, Year 2026…2021, "Show 5 more", Category). It is **not sticky**: after about 1,000px it ends and leaves an empty 220px column next to roughly 17,000px of cards.
5. **524 uniform cards** (3-up grey 6px boxes), each holding a logo, category and year range, a description, 3 mono pills plus "+6", an 11-bar amber chart, "27 projects · 11 years · View details ↗" and 2–4 link buttons (Ideas list / Contributor guide / Chat / proposals). That is about 15 elements per card. The page is **19,753px tall on desktop and 28,534px on mobile**, and the HTML weighs **1.56 MB**, with no pagination or virtualization.
6. **Wrong-program copy:** 6 GSoC cards say "*X* participates in LFX Mentorship" (for example AerospaceResearch.net and Apertus Association). This placeholder text leaked into the GSoC directory.
7. **⌘K quality:** searching "kube" returns Cilium, CNCF, CVAT and Data for the Common Good first, with no match highlighting and no grouping (Orgs / Tech / Pages). It is also scoped to the current program only.
8. Mobile: the header puts the search on a second row, the filters stack above about 500 cards, and there is no bottom-sheet filter.

### 2.2 `/lfx`: LFX Mentorship dashboard (same template)
Screens: `lfx-desktop.png`, `lfx-desktop-card-grid.png`
Everything in 2.1, plus:
1. **4 underlined text links repeated in every card** ("View Repository · Contribute · Report Issue · View Contributors"), 91 times on the page, on top of "View details". That is pure noise.
2. **Tech pills overflow and wrap to 2 lines** ("Admission Webhooks", "+44", "AI Engineering", "+58"), so card heights vary and the grid looks ragged.
3. **The term schedule is 3 grey cards** with "Concluded" and "Next" pills. It should be one hairline timeline.
4. **The page fires GitHub API requests from the directory**: `429` errors on `/api/github-repository?repo=carvel-dev/carvel` and RSC prefetches (`/organization/nats?_rsc=` → 429). Hover/viewport prefetch is hammering rate limits.
5. 4 LFX cards also use the "*X* participates in LFX Mentorship." filler description.

### 2.3 `/programs/summer-of-bitcoin`: live stub, plus your staging dashboard
Live screen: `sob-live-stub-desktop.png`. Staging: the 2 screenshots you sent (described below).
**Live stub (also used for Outreachy, GSSoC and MLH):** a plain serif title, then a 2×2 grey box that says "See official site" three times, a "What a dashboard needs" developer note shown to students, and two small "Browse GSoC/LFX orgs" buttons. There is no art and no data. It reads as an internal TODO page.
**Staging SOB dashboard:**
1. The hero is the strongest inner hero so far (editorial serif, dark 3D gold coin, two stats, 4 buttons). But **4 equal-weight buttons** (Browse organizations / Student guide / Past cohorts / 2026 cohort announcement) dilute the CTA. Use one solid button, one outlined button and text links, as the landing page does.
2. The stats are overlaid on the coin art without a scrim, so contrast depends on the art. Use `.cine-numbers` with a radial scrim, as the landing page does.
3. **"Summer of Bitcoin applicant guide": a generic rounded-xl accordion box with 4 dropdowns**, placed above the directory. It is a wall the student has to scroll past, and the rounded-xl geometry is not in the system. It should become a **one-row hairline "Applicant brief" strip** (4 numbered steps + "Full guide →").
4. **The "Browse organizations" bar** (`26 organizations · Filters · Sort Relevance · grid/list`) uses a sans heading. It should be an 56–80px serif "26 organizations." with a sticky hairline toolbar (search with `/`, track chips with counts, sort, Rows/Grid).
5. **A raw left checkbox sidebar** (Idea track, Technologies) for only 26 orgs. That is overkill: chips in the toolbar plus a "Filters" slide-over are enough.
6. **A 3-column grey card grid** (asmap, BDK, Bitcoin Core) with grey tech pills and "1 project idea · View details ↗". Use dense ruled rows with a sticky preview panel instead (see the concept image).

### 2.4 `/organization/{slug}`: LFX org detail (for example `/organization/kyverno`)
Screens: `org-kyverno-desktop.png`, `org-kyverno-project-list.png`, `org-kyverno-mobile-overflow.png`
1. **Horizontal overflow on mobile:** at 390px the document is **822px wide**. `div.min-w-0.flex-1.space-y-14` renders at 805px, so the whole page side-scrolls. This is a P0 bug.
2. **Header alignment:** the logo tile sits left of the title block, while the chips (CNCF / Security / Last term 2026 T3) float above the title. The baseline grid is broken.
3. **Filler description:** "Kyverno participates in LFX Mentorship."
4. **Button soup:** "View on the LFX portal", GitHub, Website, 4 mono tech pills "+65", and then **"View Repository · Contribute · Report Issue · View Contributors" again** under the buttons and inside **every** project card (53 times).
5. **The project list is grey cards**, each with an avatar chip, Source / Issue / LFX portal links, the 4 text links again, a 2-line clamped description and up to 6 mono pills. The page is 14,394px tall. There is no year TOC, no collapse and no search inside the org.
6. Tabs (Overview / Projects 53 / Mentors 19) use the green filled-pill active state, which the landing page never uses.
7. The sidebar charts ("Projects by year" as a stacked green and grey bar, "Participation" as a grid) are in a grey card style. They should use the landing page's stone/bar language in ivory plus program color.

### 2.5 `/gsoc/{slug}`: GSoC org detail (for example `/gsoc/zulip`)
Screen: `org-zulip-gsoc-desktop.png`
Better than the LFX version (clear "Before you apply" sidebar, Participation stones). Still:
1. Stats are a boxed 3-cell table; "Years accepted" wraps to 2 lines.
2. "Projects by year" is a 144-row list of grey cards. Only 2026 is open, and older years collapse into 11 sans rows with "Show" at the far right. There is no TOC or jump-to-year.
3. The "Accepted project · by 0xthedance" metadata and the "Archive ↗" link repeat on every card.
4. The tech list mixes mono pills (Android, CSS, Django…) with plain-text topics (bots, chat…) in two different styles.
5. Public proposals at the bottom are another boxed list with a different row style from `/proposals`.

### 2.6 `/guide`: Contributor playbook
Screens: `guide-desktop.png`, `guide-desktop-body.png`, `guide-mobile.png`
What already works: a strong serif hero, an "On this page" TOC, and the 18-step checklist saved to localStorage.
1. **The TOC is a grey box**, sticky only within its column, with no active-section highlight and mono numbers.
2. The section heading is a 30px serif, but the content below is grey 2×2 cards ("Fundamentals take months…"), so it reads like a feature grid, not an essay.
3. **The reading width is about 780px with 13–15px text**, too wide and too small for long-form. Editorial should be a 64–68ch measure at 17–18px.
4. Green check-circle icon bullets repeat in every list (a generic SaaS pattern).
5. The checklist is a 2-column grid of checkboxes inside a grey card, with numbers on the far right of each cell. There is no progress bar.
6. "Checklist per program" uses a colored-dot accordion that differs from the landing page FAQ's hairline `+` rows.
7. "Resources" is 4 grey cards repeating "View Repository · Contribute · Report Issue · View Contributors".
8. On mobile the TOC disappears, leaving about 10,000px with no jump navigation.

### 2.7 `/proposals`: public proposals library
Screen: `proposals-desktop.png`
1. **All 326 proposals render at once**, making the page **28,902px** tall. There is no search box, no pagination and no virtualization.
2. Each row is a separate 6px-radius grey card with a green "Accepted" 9999px pill. 273 identical green pills is noise, since status is only interesting when it differs.
3. Every row repeats "from satwiksps/GSoC_archive_2026 (MIT)", provenance that belongs in the page footer.
4. The left sidebar duplicates the directory checkbox pattern (Year / Status / Organization with search). A "Filters" button repeats it.
5. There is no way to sort by org or year, and no grouping by year, even though the hero says "2012 to 2026".

### 2.8 `/community`: OSS Grid community hub
Screen: `community-desktop.png`
1. It is centered in a narrow ~600px column while the masthead is left-aligned at full width, so the alignment axes break.
2. Three sections show **empty states as bare grey text**: "No events listed yet.", "No announcements yet." and the events list.
3. Partner communities are small grey cards. The members list is one card.
4. Section headings are 30px serif with no lede, so there is no story ("why join").

### 2.9 `/events`: events and hackathons
Screen: `events-desktop.png`
The whole page is a masthead plus **"Events · No events listed yet."** inside a centered column. It should either have a designed empty state (subscribe / past events / submit an event) or be hidden from the nav until there is content.

### 2.10 `/community/members/{slug}`: member profile
Screen: `member-profile-desktop.png`
A masthead, then a centered avatar with 3 mono skill pills, a "Projects" grey box with "OSS Grid", and "Events joined: No events joined". Thin and boxy. It should use the org-detail grammar (numbers strip, facts rows, contributions list) or be folded into `/community`.

### 2.11 `/contribute`: start contributing
Screen: `contribute-desktop.png`
A 6-step process drawn as a **2×3 grid of grey cards** in a narrow centered column, followed by 4 equal outline buttons. The landing page already has a better pattern for this exact content: the "how people actually get selected" numbered 3-column hairline steps (01/02/03). Reuse it.

### 2.12 `/programs/{outreachy|gssoc|mlh-fellowship}`: program stubs
Screen: `outreachy-stub-desktop.png`. Same template as the SOB stub (2.3). Each shows "See official site" placeholders and the developer-facing "What a dashboard needs" note.

### 2.13 404 page
Screen: `404-desktop.png`
A centered logo tile, "404 / Page not found", the copy "That organization or page does not exist. The slug may have changed…", one button, and a "Data from cncf/mentoring" footnote. It has **no nav or footer** and no search, so it is a dead end. It should show the app shell plus a ⌘K search and suggested orgs.

### 2.14 Breadcrumb and IA bugs (site-wide)
- The "Programs" breadcrumb points to `/#programs` because `/programs` returns 404. Add a real `/programs` index page using the landing page's "two programs, indexed in full." plus "dashboards on the way." content.
- `/faq` returns 404. The FAQ only exists as `/#faq`. Add a `/faq` route that reuses the landing page's FAQ component and accordion styling.

---

## 3. Top gaps, ranked
1. **Adopt `.cine` app-wide** (R1). Retire the grey `#191b1e`/`#1d2023` slabs, white-alpha borders and 6px radii.
2. **Restore the serif hierarchy** (R2). Every section gets a lowercase serif heading with a period, plus a lede.
3. **Kill card soup in the directories, project lists and proposals.** Switch to ruled, dense, scannable rows with a sticky preview, real pagination or virtualization, and a sticky hairline toolbar.
4. **One app shell everywhere**: the same nav as `/` plus a unified ⌘K across all programs, orgs, tech and pages. Same footer, and a 404 page inside the shell.
5. **Strip repeated link noise and filler copy**: "View Repository · Contribute · Report Issue · View Contributors" ×91/×53, "participates in LFX Mentorship" on GSoC, and repeated provenance strings and "Accepted" pills.
6. **Fix P0 bugs**: the Kyverno mobile overflow (822px), the GSoC stat-strip clipping, the LFX directory 429s from GitHub prefetch, `/programs` and `/faq` 404s, and unpaginated pages up to 28,900px tall.
