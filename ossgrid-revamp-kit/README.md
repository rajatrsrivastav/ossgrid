# OSSGrid inner-page revamp kit

| File | What it is |
|---|---|
| `OSSGRID_INNER_REVAMP_PROMPT.md` | **Paste this into Codex/Cursor** in the ossgrid repo, with `concept/ossgrid-inner-concept.png` attached |
| `DESIGN_SYSTEM.md` | Exact tokens, type, geometry, primitives and motion taken from the live landing page (`.cine` scope), dark and light |
| `AUDIT.md` | Route-by-route teardown of every inner page plus the SOB dashboard, with a ranked gap list |
| `concept/ossgrid-inner-concept.png` | Visual target: a Summer of Bitcoin directory (masthead, applicant brief, sticky toolbar, dense rows, preview panel) and an org detail page, rendered at 1440px |
| `concept/ossgrid-inner-concept-fold.png` | The first screen only (1440×900) |
| `concept/index.html` | Standalone HTML/CSS source of the concept, using the landing page tokens 1:1 (open it in a browser and port it) |
| `screens/landing-desktop.png` | The standard: the landing page hero |
| `screens/landing/` | 18 scroll frames, a contact sheet, the light theme and mobile |
| `screens/before/` | Current inner pages: gsoc, lfx, sob stub, org pages (including the mobile overflow), guide, proposals, community, events, contribute, member, outreachy stub, ⌘K, 404 |

In the concept, the org names are real Summer of Bitcoin orgs, but the counts, mentors and idea titles are illustrative placeholders. The prompt tells the agent to use only real data from the repo.
