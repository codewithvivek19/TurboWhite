# Turbo White Label — one-shot graphics prompts (Codex / image gen)

Paste each block into Codex as-is. Every prompt is self-contained: it names the
output file, size, palette and style so the result drops straight into
`public/graphics/` and the site picks it up.

Attach `public/turbo-snail-hd.png` to any prompt that features the mascot, so the
snail stays on-model.

---

## 0. Shared style lock (already included in every prompt below)

```
STYLE LOCK — Turbo White Label
Premium 3D product render, Cinema 4D + Redshift / Blender Cycles look, studio lighting.
Palette ONLY: void black #070404, ember #2A0B07, crimson #7D140D, blood red #B3220F,
turbo orange #FF5A1F, flame #F58220, amber highlight #FCDF68, warm paper #F5EFE6.
Materials: glossy lacquered silk ribbons, candy-coat clearcoat plastic, frosted smoked glass
with warm internal glow, brushed dark titanium. Soft rim light from top-right, warm bounce
from below-left, deep black falloff. Shallow depth of field, subtle film grain, no lens flare
clichés. No text, no logos, no watermarks, no people, no casino clichés (no dice piles,
no money rain, no neon Vegas signs). Editorial, restrained, expensive.
```

---

## 1. Hero key visual — molten silk ribbons

```
Create image: public/graphics/hero-silk.webp — 2560×1440, landscape.
[STYLE LOCK — Turbo White Label, as above]
Subject: huge sweeping folds of lacquered crimson-to-orange silk ribbon flowing diagonally from
the top-right corner and curling off frame, like a slow-motion wave frozen mid-air. Glossy
specular streaks in amber along each crest, deep crimson in the troughs, pure black void in the
lower-left 45% of the frame (text sits there). One thin ribbon peels away and loops around an
empty space at right-centre where UI cards will float. Camera 35mm, slight low angle.
Mood: molten, fast, luxurious. Export WebP quality 86.
```

## 2. 3D mascot — Turbo snail, hero render

```
Create image: public/graphics/snail-3d.png — 2048×2048, transparent background (PNG alpha).
Use the attached turbo-snail-hd.png as the exact character reference (shape, eyes, smile, shell spiral).
[STYLE LOCK — Turbo White Label]
Render the Turbo snail as a collectible-grade 3D vinyl figure: body in glossy turbo-orange candy
plastic with subsurface glow, shell in layered lacquered ribbons spiralling inward (crimson →
orange → amber core), tiny chrome racing exhaust pipe on the back of the shell emitting a soft
orange heat haze. Three-quarter view facing right, slight motion streaks behind it suggesting
speed. Contact shadow only, no floor. Ultra clean edges for cut-out.
```

## 3. Product cover series (6 images, one call)

```
Create 6 images, each 1600×1200, WebP q85, saved as:
public/graphics/product-casino.webp
public/graphics/product-markets.webp
public/graphics/product-sportsbook.webp
public/graphics/product-lottery.webp
public/graphics/product-poker.webp
public/graphics/product-packs.webp
[STYLE LOCK — Turbo White Label]
A consistent series: each image is one hero object floating in a black void on a thin lacquered
crimson ribbon pedestal, lit identically, same camera (50mm, 15° down), same scale.
- casino: a single abstract slot reel drum made of frosted glass with three glowing orange glyph
  tiles (no numbers, no 7s), slightly tilted.
- markets: a glass candlestick/price-line sculpture rising left→right, amber node at the peak,
  a split YES/NO pill in paper-white and orange beside it.
- sportsbook: a matte-black stadium-shaped tablet with a glowing live odds strip, a small orange
  ball orbiting it.
- lottery: six glossy paper-white balls and one orange bonus ball suspended in a curved arc.
- poker: a stack of three ultra-thin titanium chips with orange edge inlays and one face-down card
  with a crimson lacquer back.
- packs: a foil booster pack tearing open with amber light spilling out and three holographic
  card silhouettes rising.
No text anywhere. Keep left 40% calm for copy overlays.
```

## 4. Infrastructure icon set (3D)

```
Create 4 images, 1024×1024, transparent PNG:
public/graphics/icon-payments.png, icon-aggregation.png, icon-wallet.png, icon-compliance.png
[STYLE LOCK — Turbo White Label]
Chunky, soft-edged 3D icons in frosted smoked glass with an orange glowing core and a lacquered
crimson base plate, isometric 30°. Payments: card + stablecoin coin stacked. Aggregation: many
thin ribbons merging into one ring. Wallet: a rounded vault/wallet with double ledger lines
etched. Compliance: a shield made of nested spirals (snail-shell geometry) with a check mark cut out.
Identical lighting and scale across all four.
```

## 5. Turbo MCP / AI-native visual

```
Create image: public/graphics/mcp-core.webp — 1800×1800, WebP q85.
[STYLE LOCK — Turbo White Label]
A small glowing orange orb (the "agent core") inside a frosted glass sphere, with five slim
titanium rings orbiting it at different angles, each ring carrying one tiny unlabelled node.
Thin amber light threads connect the nodes to a lacquered crimson spiral platform underneath
(snail-shell spiral seen from above). Calm, intelligent, controlled — not sci-fi chaos.
```

## 6. Open Graph / social share

```
Create image: public/og.png — 1200×630.
[STYLE LOCK — Turbo White Label]
Left half pure void black with generous negative space. Right half: the lacquered silk ribbon
from the hero curling around the Turbo snail figure (use attached turbo-snail-hd.png for the
character). Leave the left 55% empty — headline text will be added in code, not in the image.
```

## 7. Launch poster series (3 posters)

```
Create 3 images, 1080×1350 (4:5), PNG:
public/graphics/poster-01-markets.png, poster-02-casino.png, poster-03-mcp.png
[STYLE LOCK — Turbo White Label] — EXCEPTION: text IS allowed on these posters.
Swiss-editorial poster layout on void black, 64px margins, a hairline grid, tiny mono labels in
the corners ("TURBO / WHITE LABEL", "VOL. 01", "2026"). Centre: one hero 3D object (reuse the
matching product object from prompt 3; for MCP use the orb from prompt 5) wrapped by a lacquered
ribbon that breaks the grid. Headline set in a clean grotesk (Geist / Inter Tight style), light
weight, tight tracking, bottom-left:
 01 → "A market in one click."
 02 → "Launch a whole casino."
 03 → "Your agents run the floor."
One italic serif accent word per headline in turbo orange (click / whole / floor).
```

## 8. Seamless texture

```
Create image: public/graphics/texture-silk.webp — 2048×2048, seamless tile, WebP q80.
Very dark (#070404 → #2A0B07) satin texture with faint diagonal crimson sheen folds and fine
film grain. Must tile seamlessly in both directions. No objects, no text.
```

---

## 9. Codex prompt — wire the generated graphics into the site

```
In this Vite + React project (TurboWhiteLabel), integrate the generated graphics from public/graphics:
1. src/sections/Products.tsx: in each SpotlightCard, above the <Glimpse/> UI snippet, render the
   matching product-*.webp (casino, markets, sportsbook, lottery, poker, packs; map by the "Products"
   tab index) as an absolutely positioned background image (object-cover, opacity-60,
   mix-blend-screen, scale-105 → scale-100 on group-hover, 900ms ease). Keep Glimpse on top. Only
   the "Products" tab uses images; Infrastructure uses icon-*.png for its first four cards (64px,
   top-right).
2. src/sections/Mcp.tsx: place mcp-core.webp behind the terminal, 120% size, blurred 0 → 0 and
   rotated slowly with a GSAP ScrollTrigger scrub (rotate 0 → 25deg).
3. src/sections/Closing.tsx (Cta): replace the flat snail <img> with /graphics/snail-3d.png at h-40.
4. index.html: add og:image /og.png, twitter:card summary_large_image.
5. All images: loading="lazy", decoding="async", explicit width/height, meaningful alt or alt="" if
   decorative. Run `npm run build` and fix any type errors.
```

---

## 10. Worlds bento — typographic series (replaces the snail campaign art)

Six text-led key visuals, one per world. Same art direction across all six so the
bento reads as one system. Generate all six in one Codex call so they match.
Drop the outputs in `public/graphics/` with the exact filenames — the site swaps
them in automatically (it falls back to the current art until they exist).

```
Create 6 images for the Turbo White Label website "Worlds" bento grid.
Save as WebP, quality 86, exact filenames and sizes:
  public/graphics/type-casino.webp       1200×1500 (portrait)
  public/graphics/type-markets.webp      1200×1500
  public/graphics/type-sportsbook.webp   1200×1500
  public/graphics/type-poker.webp        1200×1500
  public/graphics/type-packs.webp        1200×1500
  public/graphics/type-launch.webp       2400×1000 (wide banner)

ART DIRECTION — typographic, not illustrative:
- Each image is a TYPE COMPOSITION. The word is the hero object. No mascots, no snails,
  no people, no dice, no coins, no casino clichés, no logos.
- One giant word per image, set in a heavy, tight grotesk (Druk / Monument Extended /
  Neue Haas Grotesk Display Black feel), tracking −4%, cropped by the frame edges so it
  feels bigger than the canvas. Spell the words EXACTLY as given, uppercase:
    casino → "HOUSE"      markets → "ODDS"      sportsbook → "LIVE"
    poker → "RAKE"        packs → "PULL"        launch → "TURBO"
- Treat the letterforms as physical objects: deep-extruded lacquer type (5–8% depth)
  in crimson #7D140D → blood #B3220F, front faces catching a hot rim of light in
  turbo orange #FF5A1F and amber #FCDF68, highlights near white #FFF4EA.
- Light: ONE hard key light from top-right, raking across the letter faces; the rest falls
  into void black #070404. Light spills onto a dark glossy floor with a soft reflection.
- Texture: a subtle ordered-dither / halftone grain (4px Bayer-like dot pattern) in the
  shadows and the air around the light — retro-digital, like a dithered photograph.
  Never over the brightest highlights.
- Small secondary typography (crisp, flat, warm paper #F5EFE6, 1–2% of the canvas):
  a single mono-free label in a clean grotesk at the bottom-left, exactly:
    casino "01 — Online casino"   markets "02 — Prediction markets"
    sportsbook "03 — Sportsbook"  poker "04 — Poker platform"
    packs "05 — Pack ripping"     launch "06 — One engine. Every world."
  and a thin hairline rule above it. Nothing else written anywhere.
- Per-world motif, expressed ONLY through the type treatment:
    HOUSE   letters stacked like a vault door, one horizontal slit of light through them
    ODDS    letters split by a rising price line of light (thin, glowing) cutting across
    LIVE    letters motion-smeared to the right with horizontal speed streaks
    RAKE    letters sliced into thin horizontal strips, offset like a fanned chip stack
    PULL    letters peeling up off a surface like a foil pack tear, light leaking from the seam
    TURBO   letters with an extreme speed blur trailing left, a single hot streak through the O
- Keep the LEFT 40% of the portrait images and the LEFT 45% of the wide banner darker
  and calmer — UI text is placed over that area on the site.
- Palette strictly: #070404 #2A0B07 #7D140D #B3220F #FF5A1F #F58220 #FCDF68 #FFF4EA #F5EFE6.
- Photoreal render quality (Octane / Redshift look), 35mm, shallow depth of field on the
  far letters only. No watermark, no extra text, no gibberish glyphs.
```

---

## 11. Machinery — brand icon set (8 icons, one call)

Used in "The hard parts, already connected." The site picks them up automatically
from `public/graphics/` (until then it shows a quiet placeholder glyph).

```
Create 8 matching icons for the Turbo White Label website. Transparent PNG, 512×512 each,
the object centred with ~14% padding, exact filenames:
  public/graphics/rail-cards.png         a payment card, slightly tilted, chip + contactless arcs
  public/graphics/rail-ach.png           a classical bank façade (pediment + 4 columns), compact
  public/graphics/rail-open-banking.png  two interlocking rounded links, one bank-shaped, one phone-shaped
  public/graphics/rail-stablecoins.png   a short stack of 3 coins, the top coin face blank (NO logos, no $)
  public/graphics/rail-ledger.png        an open ledger book with two neat columns of short ruled lines
  public/graphics/rail-kyc.png           an ID card with a face silhouette and a scan frame around it
  public/graphics/rail-aml.png           a shield with a radar sweep arc and a single check cut-out
  public/graphics/rail-psp-routing.png   one path splitting into three, ending in small rounded nodes

STYLE — one consistent family, not clip-art:
- Material: dark smoked glass and dark graphite (#1A0D0A), edges catching a warm rim light.
- Accent: a single inner glow in turbo orange #FF5A1F → amber #FCDF68, used sparingly
  (one emissive detail per icon: the chip, a column top, the link joint, coin rim,
  the ruled lines, the scan frame, the radar arc, the node ends).
- Lighting: one soft key light from top-left, subtle reflection, NO drop-shadow, NO floor,
  NO outlines, NO gradients-on-white. Background fully transparent.
- Camera: 3/4 view, 25° from above, identical for all 8. Same scale, same visual weight.
- Simple, sculpted forms with generous rounded bevels (like premium 3D system icons).
- No text, no letters, no logos, no brand marks, no currency symbols.
- Palette strictly: #070404 #1A0D0A #2A0B07 #7D140D #B3220F #FF5A1F #F58220 #FCDF68 #FFF4EA.
```
