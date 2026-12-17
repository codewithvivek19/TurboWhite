# Turbo White Label visual system (v3 — light, Dec 2026)

## Direction
Bone paper, warm ink, one amber-orange. Text always sits on a plain light ground; the cinematic pieces (hero laptop stage, control-room film, product posters, house-rules console, footer light) sit inside dark frames like screens placed on the page. Clarity over spectacle: every product has its own page and is one click from the nav, the hero and the footer.

Colours come from the client's two references (orange "CREATE" portfolio, beige "MAKE IDEAS MOVE" agency page).

## Tokens (tailwind.config.js)
| Role | Token | Value | Notes |
|---|---|---|---|
| Page | `bone` | #F6F0EB | default background |
| Quiet band / chips | `sand` | #EEE6DD | alternate sections, pills |
| Hairlines | `line` | #E2D6CC | rules, dividers, grid gaps |
| Ink | `coal` | #16100E | headings, labels |
| Secondary ink | `soft` | #5A4E47 | body copy, 7:1 on bone |
| Meta ink | `faint` | #6F625A | breadcrumbs, labels, 5:1 |
| Brand fill | `brand` | #F07004 | buttons, markers; label is always `coal` (white fails contrast) |
| Brand hover | `brand-hover` | #DC6402 | |
| Brand text | `brand-deep` | #A84306 | small orange text and links, 5.3:1 |
| Accent word | `.accent` | #C4520A | display-size orange words only |
| Dark frames | `night` | #16100E | stage, film, posters, footer |

## Type
Geist 400–600 for everything. No monospace, no italics, no gradient text.
- `.h-display` clamp(2.6rem, 6.2vw, 5.6rem), −0.04em
- `.h-section` clamp(2rem, 4.2vw, 3.6rem), −0.035em
- `.h-card` clamp(1.3rem, 1.8vw, 1.6rem)
- `.lead` 18–21px `soft`; `.body-copy` 17px/1.65 `soft`; `.meta` 15px `faint`
- Body text never goes below 15px.

## Layout
`.wrap` max 1240px, 20px / 32px gutters. Sections `py-24 md:py-32`. Section heads use a two-column split: heading left, lead right. No eyebrows or kicker labels above headings. Cards are 16px radius; large bands 24px. Grids of equal items use 1px `line` gaps instead of boxed cards.

## Components
- `Btn` (src/components/ui/Btn.tsx): primary (orange, ink label), ink, line (outline), light (for dark bands). Pills, 44px / 52px tall.
- `PageHead`, `SubNav`, `Block`, `Columns` (src/pages/ProductPage.tsx): the product-page kit. SubNav is a sticky in-page index under the nav.
- `Reveal`: content visible by default; only below-the-fold blocks rise once, 24px, ease-out.

## Motion
Calm by default. Lenis smooth scroll stays. One scroll-driven moment remains: the hero laptop stage (shortened to ~3 screens). The product ring, the pinned control room and the pinned circuit board were removed; the control-room film now plays its four chapters in turn with clickable chapters and no scroll lock.

## Routes
`/` home · `/products/:slug` (prediction-markets, online-casino, sportsbook, lottery, poker, pack-ripping) · `/mcp` · 404. Product copy lives in src/products.ts; shared site copy in src/content.ts. `vercel.json` rewrites routes to the SPA.
