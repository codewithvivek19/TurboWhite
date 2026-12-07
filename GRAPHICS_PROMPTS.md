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

## 10. Worlds — social post series (18 posts, text baked in)

"One engine. Different worlds." shows these posts as-is: **no text is laid over them
in code**, so everything a reader needs is inside the image. They should look like a
real brand's Instagram / Pinterest feed (think Revolut, Nothing, Stripe Sessions,
Apple product posts), not abstract 3D art: a concrete hero subject, a real headline,
a short line of copy, the logo, a CTA. Run the three prompts below separately
(6 posts each) and attach `public/turbo-logo-light.png` plus your reference posts
to each call. Filenames are fixed — the site picks them up on reload.

### Shared brief (paste at the top of each of the three calls)

```
You are designing a social media post series for TURBO WHITE LABEL, a white-label
real-money platform (casino, prediction markets, sportsbook, lottery, poker, card packs).
Attached: the Turbo logo (use it exactly, never redraw it) and reference posts — match
their level of finish, layout discipline and realism.

FORMAT  Instagram portrait post, 1080×1350 px, WebP quality 88. One post per file.

LAYOUT (identical grid on every post, 64 px safe margin):
  • Top-left: the attached Turbo logo, ~170 px wide. Top-right: small counter "01/06" etc.
  • Headline: 2–6 words, set huge (110–150 px), tight leading, in a clean neo-grotesk
    (Geist / Inter Display / Neue Haas feel), warm white #F5EFE6. Exactly ONE word of the
    headline in an elegant italic serif (Instrument Serif feel) in soft orange #FF9B6A —
    the word marked with *asterisks* below. Headline sits in the top third.
  • Sub-line: one sentence, 30–34 px, #F5EFE6 at 70% opacity, max 2 lines, under the headline.
  • Hero subject: a PHOTOREAL product photograph filling the lower 55–60% of the post —
    real objects, real materials, real light. Never abstract shapes, blobs, swirls or icons.
    Where a screen appears, show a crisp, believable app UI in the Turbo style (dark UI,
    orange accents, real numbers) — no gibberish text on screens.
  • Bottom: a pill button with the CTA text (#FF5A1F fill, #070404 text, 28 px) bottom-left,
    and "turbowhitelabel.com" small at bottom-right.

LIGHT  One warm key light (studio softbox or a single spotlight from above-right), deep
  black falloff, a warm orange rim, soft floor reflection. Cinematic, expensive, quiet.
  Background is near-black #070404 → ember #2A0B07, with a faint ordered-dither grain
  in the shadows only.
PALETTE ONLY  #070404 #2A0B07 #7D140D #B3220F #FF5A1F #F58220 #FCDF68 #F5EFE6.
TYPE RULES  Spell every word EXACTLY as given. No other text anywhere. No monospace fonts.
  No lorem ipsum, no fake glyphs, no watermark. Text must be perfectly sharp and kerned.
SERIES  All six posts in a call share the same grid, type sizes and light, so they read
  as one feed when placed side by side.
```

### Call 1 — Products (`public/graphics/world-products-*.webp`)

```
[paste the shared brief]

01 casino.webp      Headline: "Your *casino.* Your name."
                    Sub: "Slots, live dealer and tables — launched under your brand in weeks."
                    Hero: a phone standing on black marble showing a branded casino lobby
                    (game tiles, balance $2,481.20); a short stack of glossy red chips beside it.
                    CTA: "Launch a casino"
02 markets.webp     Headline: "Every question is a *market.*"
                    Sub: "Create, price and resolve prediction markets in one click."
                    Hero: a phone held at an angle showing a market card "Will the Fed cut
                    rates in March?" with YES 64¢ / NO 36¢ buttons and a rising orange line chart.
                    CTA: "Open a market"
03 sportsbook.webp  Headline: "Every line, *live.*"
                    Sub: "In-play odds, bet builders and cash-out — on your brand."
                    Hero: a match ball on floodlit stadium turf at night, shallow depth of
                    field; a phone in the foreground showing a live odds slip.
                    CTA: "Go live"
04 lottery.webp     Headline: "Own the *draw.*"
                    Sub: "Branded draws with provably fair results."
                    Hero: a glass lottery drum with glossy red and amber numbered balls,
                    one ball "07" lifted into the light.
                    CTA: "Run a draw"
05 poker.webp       Headline: "Run the *table.*"
                    Sub: "Cash games and tournaments. One player, one wallet."
                    Hero: top-down crimson felt poker table, two hole cards (A♠ K♠), neat chip
                    stacks, a dealer button — lit by one overhead pendant.
                    CTA: "Deal in"
06 packs.webp       Headline: "Rip. Reveal. *Vault.*"
                    Sub: "Live pack openings with provable odds and real fulfilment."
                    Hero: hands tearing a foil trading-card pack; a holographic gold card
                    sliding out, catching the light.
                    CTA: "Open a pack"
```

### Call 2 — Infrastructure (`public/graphics/world-infrastructure-*.webp`)

```
[paste the shared brief]

01 payments.webp     Headline: "Money in. Money *out.*"
                     Sub: "Cards, ACH, open banking and stablecoins — routed and reconciled."
                     Hero: a matte black metal card with a subtle embossed snail, resting on a
                     dark stone slab next to a contactless terminal showing "Approved".
                     CTA: "See payments"
02 aggregation.webp  Headline: "Every provider. One *contract.*"
                     Sub: "Hundreds of games and PSPs behind a single integration."
                     Hero: a tablet on a dark desk showing a grid of game thumbnails (warm,
                     varied, believable), slight reflection on the glass.
                     CTA: "Browse the catalogue"
03 wallets.webp      Headline: "One balance. Every *world.*"
                     Sub: "Double-entry ledger per player and per currency."
                     Hero: a phone showing a wallet screen "$2,481.20" with casino, markets and
                     poker sub-balances; a single red chip next to it.
                     CTA: "See the ledger"
04 compliance.webp   Headline: "Verified *once.*"
                     Sub: "KYC and AML across every product from a single profile."
                     Hero: a passport and a phone side by side; the phone shows a face-scan
                     frame and a green "Verified" check.
                     CTA: "How we verify"
05 multitenant.webp  Headline: "Ten brands. One *room.*"
                     Sub: "Run every brand from one control plane."
                     Hero: a laptop showing a dashboard with four brand cards (different colour
                     swatches, logos as simple letter marks), a coffee cup out of focus.
                     CTA: "Add a brand"
06 deploys.webp      Headline: "Local, *everywhere.*"
                     Sub: "Region-pinned data and edge delivery in every market."
                     Hero: a photoreal night-side Earth from orbit, city lights glowing orange,
                     a few thin arcs of light linking regions.
                     CTA: "Pick a region"
```

### Call 3 — Operations (`public/graphics/world-operations-*.webp`)

```
[paste the shared brief]

01 mcp.webp          Headline: "Let the agents work the *floor.*"
                     Sub: "Campaigns, bonuses and fraud queues — you approve every move."
                     Hero: a laptop on a dark desk; screen shows a chat-style agent panel with a
                     proposal card "Weekend reload for 1,284 EU players" and an orange "Approve" button.
                     CTA: "Meet Turbo MCP"
02 campaigns.webp    Headline: "A bonus before *lunch.*"
                     Sub: "Free spins, reloads, missions — configured in minutes."
                     Hero: a phone lock screen with a push notification "50% reload up to $200 —
                     tonight only", lit warmly, on a dark linen surface.
                     CTA: "Build a campaign"
03 fraud.webp        Headline: "Catch it *first.*"
                     Sub: "Risk signals, velocity rules and cases in one queue."
                     Hero: a monitor in a dark room showing a review queue with one row
                     highlighted red "Velocity · 14 deposits / 3 min", a hand on the mouse.
                     CTA: "Open the queue"
04 segments.webp     Headline: "Know every *player.*"
                     Sub: "Slice by value, behaviour and geography — act on it live."
                     Hero: three player profile cards fanned out on glass, each with avatar
                     initials, tier badge and lifetime value.
                     CTA: "Build a segment"
05 reporting.webp    Headline: "GGR, *live.*"
                     Sub: "GGR, NGR, handle and retention in real time."
                     Hero: a large display showing "$1,284,390" net gaming revenue with an orange
                     area chart, reflected on a glossy desk.
                     CTA: "See reporting"
06 responsible.webp  Headline: "Play with *care.*"
                     Sub: "Limits, cool-offs and self-exclusion, on by default."
                     Hero: a phone showing a deposit-limit screen ($200 / week slider, toggle on),
                     soft warm light, calm composition, a plant leaf out of focus.
                     CTA: "Our approach"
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
