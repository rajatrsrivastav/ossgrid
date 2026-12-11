# OSSGrid design system, taken from the landing page

Source: the live `https://www.ossgrid.tech/` page. I captured it on 12 Dec 2026 with headless Chrome at 1440×900 and 390×844 and read its compiled CSS (`/_next/static/…/3r7h34gvfz4v0.css`).
Stack signals: Next.js App Router (`?_rsc=` requests), Tailwind v4 (`--default-font-feature-settings`), and fonts loaded through `next/font` (`newsreader_…__variable`, `manrope_…__variable`, `jetbrains_mono_…__variable`).

> **The key finding.** The landing page does not use the global `:root` tokens. It sits inside a scoped **`.cine`** class with its own warm-ink palette, near-black base, ivory hairlines and 2px geometry. The inner pages fall back to the global `:root` palette: cool grey cards (`#191b1e`, `#1d2023`), white-alpha borders and 6px radii. That token split is the main reason the inner pages feel like a different, generic product. **The revamp means making `.cine` the app-wide system.**

---

## 1. Color tokens

### 1.1 Dark (default): `.cine` scope (the standard)
| Token | Value | Use |
|---|---|---|
| `--cine-shade` | `5 5 6` (RGB triplet) | scrims and gradients: `rgb(var(--cine-shade) / α)` |
| `--cine-ink` | `245 243 239` (RGB triplet) | hairlines, hover washes: `rgb(var(--cine-ink) / α)` |
| `--cine-bg` | `#050506` | page base (near-black, slightly warm) |
| `--cine-raised` | `#121315` | top of tile/panel gradients |
| `--cine-fg` | `#f5f3ef` | primary text (warm ivory, **not** pure white) |
| `--cine-fg-2` | `#c9c7c2` | secondary text, ledes, `dt` labels |
| `--cine-fg-3` | `#8f8e94` | muted, captions, axis labels |
| `--cine-line` | `rgb(245 243 239 / .16)` | default hairline |
| `--cine-line-strong` | `rgb(245 243 239 / .34)` | outlined buttons, chips, inputs |
| tile border | `rgb(245 243 239 / .08)` → hover `/ .24` | tiles and panels |
| hover wash | `rgb(245 243 239 / .06)` | row hover |
| `--cine-accent` | `#1ac66e` | focus rings, the one green highlight |
| `--cine-ease` | `cubic-bezier(.22, 1, .36, 1)` | every transition |

`.cine` also remaps the shared tokens: `--bg-card:#111214; --bg-raised:#0d0e10; --bg-input:#16171b; --shadow-card:none` (**no drop shadows**).

### 1.2 Light: `[data-theme=light] .cine`
| Token | Value |
|---|---|
| `--cine-shade` | `247 246 243` |
| `--cine-ink` | `26 25 23` |
| `--cine-bg` | `#f7f6f3` (paper) |
| `--cine-raised` | `#ffffff` |
| `--cine-fg` / `-2` / `-3` | `#1a1917` / `#4a4743` / `#6b675f` |
| `--cine-line` / `-strong` | `#1a191724` / `#1a191752` |
| `--cine-accent` | `#166534` |
| `--shadow-card` | `0 1px 2px #1c19170d, 0 4px 16px #1c19170d` |

The theme switches via `data-theme="light"` on `<html>`. The masthead art swaps to light renders (`/art/seq/gsoc-light/039-1600.webp`).

### 1.3 Program colors (keep them, but use them only as signal, never as fill)
| Program | Dark | Light |
|---|---|---|
| GSoC | `#f59e0b` | `#b45309` |
| LFX | `#22c55e` | `#166534` |
| Summer of Bitcoin | `#fb923c` | `#c2410c` |
| Outreachy | `#f472b6` | `#be185d` |
| GSSoC | `#2dd4bf` | `#0f766e` |
| MLH | `#60a5fa` | `#1d4ed8` |
| Other | `#a78bfa` | `#6d28d9` |

On the landing page a program color shows up in exactly three places: the lit year "stone", the masthead art glow, and the 1px gradient top-edge on panels. Everything else stays ivory on black.

### 1.4 Global `:root` tokens the inner pages use now (the "slop" palette, to be retired)
`--bg-base:#0d0e10  --bg-raised:#141618  --bg-card:#191b1e  --bg-input:#1d2023  --border:#ffffff17  --border-strong:#ffffff2b  --text-primary:#f2f3f5  --text-secondary:#afb2b8  --accent:#22c55e`. These are cool blue-grey and pure-white alpha, so they read as "default dark dashboard".

---

## 2. Typography

| Role | Family | Size | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| Hero `.cine-title` | **Newsreader** (serif) | `clamp(2.6rem, 6.9vw, 7rem)`, 99px at 1440 | 760 | `-0.026em` | `.96` |
| Section `.cine-h2` | Newsreader | `clamp(2.4rem, 5.6vw, 5.75rem)`, 81px at 1440 | 720 | `-0.024em` | `.98` |
| Sub `.cine-h3` | Newsreader | `clamp(2rem, 3.6vw, 3.4rem)` | 700 | `-0.02em` | `1` |
| Tile title | Newsreader | 28–49px | 700 | `-0.02em` | `1.02` |
| Numbers (`dd`) | Newsreader | `clamp(2rem, 3vw, 2.75rem)` | 700 | `-0.02em` | `1` |
| Story `.cine-story` | Manrope | `clamp(1.35rem, 2.15vw, 2.05rem)` | 500 | `-0.012em` | `1.32`, words fade in on scroll |
| Lede `.cine-lede` | **Manrope** | `clamp(1.05rem, 1.35vw, 1.2rem)` | 400 | normal | `1.7`, max `36rem` |
| Body | Manrope | 15–16px | 400–500 | normal | `1.55` |
| `dt` / facts | Manrope | 15px (`.9375rem`) | 400 | normal | — |
| Buttons | Manrope | 15.2px (`.95rem`) | 600 | `.01em` | — |
| Data / metadata | **JetBrains Mono** | 11–13px | 400 | `.02–.06em` (uppercase labels) | — |

Rules the landing page follows:
- **Headings are always lowercase or sentence case in the serif, with a full stop at the end** ("find your place in open source.", "explore organizations.", "common questions."). This is the brand voice.
- **Display serif for headings, sans for prose, mono for data only.** Mono makes up just 18 of about 1,100 text nodes on the landing page.
- Font-size distribution on the landing page: 16px ×208, 15px ×123, 13px ×49. The GSoC dashboard has **13px ×2,857** and **2,318 mono nodes**, which is why it reads as dense terminal noise.

---

## 3. Layout and geometry

- **Container**: `.cine-wrap { max-width:1600px; padding-inline:clamp(20px,4.5vw,80px) }`, which gives 80px gutters at 1440.
- **Section rhythm**: `.cine-section { padding-block:clamp(88px,13vh,180px) }`. The negative space is deliberate.
- **Masthead (inner hero)**: `.cine-masthead { padding-block:clamp(36px,7vh,88px) clamp(36px,6vh,72px); border-bottom:1px solid var(--cine-line) }` with `data-art=gsoc|lfx` → a full-bleed render under a left-to-right scrim (`.97 → .8 → .3`).
- **Radii**: 2px (buttons, inputs, stones) · 4px (tiles) · 5px (hero panels) · 999px (chips only). Nothing between 6 and 16px.
- **Borders**: 1px hairlines only, ivory-alpha. No shadows except the hero panels' `inset 0 1px 0 #ffffff12, 0 40px 70px -24px #000000f2`.
- **Surfaces**: `.cine-tile` = `linear-gradient(180deg, var(--cine-raised), var(--cine-bg))` + 1px `ink/.08` border, padding `clamp(22px,2.4vw,36px)`, 4px radius. Surfaces are a gradient into the page, never a flat grey slab.
- **Lists**: `.cine-facts` = a `dl` with `border-top` plus a `border-bottom` per row, `grid-template-columns: 9rem 1fr`. The FAQ uses the same hairline rows with a `+` at the right.
- **Grids**: `.cine-showcase` = 3 columns with the first item spanning all columns (a featured tile, then a row).
- **Breakpoints**: 40rem, 48rem, 64rem / 1024, 80rem / 1280, 1800px, and an explicit `900–1279px` band.

## 4. Component primitives (reuse these by name)

| Primitive | Spec |
|---|---|
| `.cine-btn` | 52px tall, `0 1.6rem` padding, 2px radius, Manrope 600 at .95rem, tracking .01em, transitions on bg/color/border at `.18s var(--cine-ease)` |
| `.cine-btn--solid` | bg `--cine-fg`, text `--cine-bg`; on hover bg `color-mix(in srgb, var(--cine-fg) 86%, var(--cine-bg))` |
| `.cine-btn--line` | 1px `--cine-line-strong`, bg `rgb(shade/.35)` + `backdrop-filter:blur(6px)`; on hover border `--cine-fg` |
| `.cine-chip` | min-height 36px, 999px radius, 1px `line-strong`, 15px/500; `[aria-pressed=true]` inverts to ivory fill |
| `.cine-link` | underline with `text-decoration-color: var(--cine-line-strong)`, `underline-offset: 6px`, which turns `--cine-fg` on hover |
| `.cine-numbers` | 2-column `dl`: serif `dd` big number, Manrope `dt` caption below |
| `.cine-facts` | hairline key/value rows (9rem label column) |
| `.cine-years` | a row of 14×14 2px-radius squares, `ink/.08` when off and `--program-color` when on: the participation "stones" |
| `.cine-tile` | gradient surface, hover border `ink/.24` |
| `.cine-panel` | glass hero panel with a 1px program-colored gradient top-edge (`linear-gradient(90deg, transparent, #1ac66ebf, transparent)`) |
| Focus | `outline: 2px solid var(--cine-accent); outline-offset: 3px` on every interactive element |
| Nav | 64px; logo, 8 text links at 14px `fg-2`, then on the right: theme, X, Support and an outlined "Explore programs" button |
| Footer | serif "OSSGrid" wordmark, 3 link columns (Programs / Resources / Community), a sources disclaimer in small `fg-3` text, then a bottom bar |

## 5. Motion
- Easing: `cubic-bezier(.22, 1, .36, 1)` everywhere.
- `cineRise` (title lines): `translateY(.45em)` → none, .9s, the second line delayed .11s.
- `cineFade` (`.cine-in-1/2/3`): `translateY(10px)` → none, .7s with .26/.38/.52s delays.
- `cineArt`: `scale(1.06)` → 1 over 1.4s on the hero art.
- `cineWord`: the scroll-linked word reveal (`animation-timeline: view()`).
- Program chapters (GSoC/LFX) are **scroll-scrubbed**: the year counter and lit stone move as you scroll.
- `prefers-reduced-motion: reduce` turns off every animation and transform (`opacity:1!important; animation:none!important`).

## 6. Why the landing page feels high-craft
1. **One warm-ink palette.** Ivory on near-black with ivory hairlines and no grey slabs.
2. **The serif does the talking.** Huge lowercase Newsreader headlines ending in a period give the page an editorial voice.
3. **Restraint with color.** Program colors appear only as data signal (stones, glow, edge line).
4. **Hairline structure over boxes.** Facts, FAQ and stats are ruled rows, not cards.
5. **Data as an artifact.** The year stones, scroll-scrubbed counters and the ecosystem sphere graph make the data feel physical.
6. **Generous rhythm.** 88–180px between sections, an 80px gutter and a 36rem prose measure.
7. **Squared geometry.** 2–4px radii everywhere, chips are the only pills, and there are no drop shadows.
8. **Motion with intent.** One easing curve, staggered rises, and full reduced-motion support.
