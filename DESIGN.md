# Turbo design system, v4: the shell

Everything comes from the logo. The lettering gives us the typeface and the button; the snail gives us the gradient, the pattern and the diagrams.

## Type
- **Turbo Display** (`public/fonts/turbo-display.woff2`, source `brand-kit/typeface/build.py`): our own all-caps face, built from the wordmark's geometry. Headlines, product names, big numbers. Never body text, never below 16px.
- **Schibsted Grotesk**: everything else. Body 17 to 21px, paragraphs open with a bold sentence. No monospace, no italics.
- Product screens use the device's own system face, as real apps do.

## The shell
- `src/components/brand/shellShader.ts` draws one log spiral of satin bands with thin gaps that dissolves into an ordered dither. `ShellCanvas` runs it live; stills are in `public/brand/`.
- It turns slowly, faster while scrolling; light follows the pointer, the coil bends under it, a press sends out a ring.
- Where it dissolves, the coil carries on as a faint relief pressed into the bone (`ground`).
- Live in the hero, product heads, back office, closing scene and footer wordmark. Stills elsewhere.
- Step pictures (`public/steps`) are generated images with the words carved into them; game and card art is in `public/art`.
- Text never sits on the shell. It sits on bone, ink, or a solid panel.

## Colour
| Role | Value |
|---|---|
| Bone, page | `#F6F0EB` |
| Sand, quiet panels | `#E6DACF` |
| Ink, text and night sections | `#16100E` |
| Soft, body text | `#5A4E47` |
| Amber, primary action | `#F07004`, always with ink text |
| Shell ramp | plum, crimson `#E82917`, orange `#F65C14`, gold `#FF9E33`, cream `#FFE3B3` |

## Shapes
- Buttons carry the U's 45° shoulder at top left (`.cutbtn`). Hover deepens the cut.
- Panels 28px radius, tiles and fields 13 to 18px, from the square-round O.

## Product screens
`src/components/demo/` (`Device.tsx` phone, `kit.tsx` marks and themes; `Screens.tsx` the six apps). Each app has its own structure, in light or dark. The visitor's brand lives in `src/lib/brand.ts` and is worn by the whole page. Real controls, invented data, fictional brands, labelled as examples. Replace them with real Turbo screens when they exist.

## Motion
One entrance in the hero, phones rise as they scroll in, the shell drifts. Nothing is pinned. Reduced motion holds a single frame.

## Revision: December 19, 2026
Supersedes anything above that disagrees.
- **No tiles.** Icons and logos stand on their own. `Glyph` pairs one solid shape with one drawn in the shell's dither (`small` uses a coarser dither). No rounded squares behind icons.
- **Attached cells.** Navbar, back office tabs, agent picker and product-page steps are ruled frames with no gaps. Chosen cell: amber rule and light. Hover: dots light under the pointer (`.lit`).
- **Corners.** 3 to 6px, or the 45 degree cut (`.cutbox`, `.cutbtn`). Large radii belong to the phone and to a demo operator's own brand kit (`KIT` in `src/lib/brand.ts`).
- **Phones are real models.** `Device` + `phone3d.ts`: one shared three.js renderer draws the iPhone 17 Pro (`public/models`, CC BY 4.0, keep the Credits link in the footer) and the live app shows through its glass, so it stays clickable. The phone itself is always graphite: white label applies to the app, never the hardware. On touch screens it is drawn once, rises in and holds still; no spinning. Wide cards hold the phone beside the words, narrow ones stand it under them, always facing its title and never cut at the side.
- **Platform parts** (`Layers.tsx`): six attached bands in the shell ramp, icons half solid, half dots.
- **`Join`** replaces plus signs: Turbo's solid half and the operator's dotted half of one plus.
- **`Preloader`** (with `brand/racer.ts`): the shell winds up with real loading, trying on other brand gradients before Turbo's own; the logo's snail comes out, blinks, races a lap and lays the wordmark in its slipstream; then one unbroken dive into its shell. Outer whorls unfurl in other brands' gradients, then the ribbon peels off along its own groove while the same camera flies in the page's own `ShellCanvas` (found through `shells`) and its content, so there is no cut. About 5 s. A tap, key or scroll skips to the dive. Plays on every load and reload, not between pages; never with reduced motion. Logo art: `public/brand/snail.png` and `turbo-ink.png` (letters only).
- **Product cards** wear the shell: `public/bento/{slug}-w|-n.webp` (wide, narrow), 84 to 96px glyphs, pointer spotlight.
- **`DotField`** is the quiet dither for plain panels (name field, chosen agent, demo form). **`Sketch`** is the line icon for jobs; always square.
- **One open product page.** `OPEN` in `src/products.ts` lists the pages that exist for visitors. The others stay in the code; their cards do not link and their addresses go to `/#products`.
- **Demo requests** go through `/demo` to `api/demo.js`, which forwards to `DEMO_WEBHOOK_URL`. Unset means the form says it did not send. Never show success otherwise.
- **App screens lead with photography** (`public/art`, objects only). The image model draws people as cartoons, so no hands or players.
- **Launch posters** (`Posters.tsx`, `public/steps`): the word is the picture, flat colour, one photographed object on its own layer. No 3D lettering.
- **Footer wordmark** is the sunrise (`RefractionWave`), restored at the client's request.

## Revision: daylight

- **One dither.** `components/brand/dither.ts` holds the grid (2px cells, whole device pixels) and the ordered 8x8 threshold. Every cell is one tone from a fixed ladder. Canvases draw one pixel per cell and are enlarged, so nothing is blurred or cut. This replaces the earlier lacquer and halftone rendering of the shell.
- **`Daylight`** is the page background on every route: a huge shallow shell, lit by one lamp that swings round as you scroll. Beige stays within three close tones. Do not put opaque page-coloured blocks over it.
- **Night sections** carry `data-sky="night"` with `--dusk` and `--dawn` (pixels of transition). Pad the section by at least that much so no words sit in the transition. The shader supports three per page.
- **Cards** pass `base` (four tones, dark end first) to `ShellStill`, so their gradient is dithered too.
- **`.console`** is the dark interface used in the back office and the market desk; `.edge` is the display rim that catches the pointer.
- **`MarketDesk`** does real order-book sums with example data. Keep the label under it.

## Revision: brand gradients

- **No flat brand colours.** `BLENDS` in `lib/brand.ts` holds twelve gradients (dark foot, body, lit edge). `acc` is only the solid stand-in for small text. Any other colour, including one in an old link, snaps to the nearest gradient.
- `ladder(acc)` gives its seven tones, `night(acc)` the same for dark scenes, `fill(acc)` a button gradient that keeps its label readable, `skin(acc, dark)` the CSS variables an app needs. Buttons use `--fill`, not `--acc`.
- **`Blend`** paints a gradient in the dither. `clear` keeps it off the text beside it; `deep` keeps it dark enough for a white logo.
- A visitor's gradient also recolours the shell in the hero, the product header and the closing scene (`ShellCanvas tones`). "Turbo provides" and the launch posters stay in Turbo's own colours.

## Revision: quiet surfaces, lit scenes

- **Where dither goes.** Three places: the hero and closing shells, the day-to-night fades, and a faint grain in the cream page. Never behind words, inside cards or on icons. The shell's `edge` keeps its dissolve short.
- **Type.** Turbo Display is for the hero and the closing line only. Section titles are sentence case Schibsted Grotesk (`.t-section`, `.t-card`) with the explanation stacked under them (`Head`).
- **Weight.** The text face is variable and runs light: section titles 540, card titles 560, buttons and labels 540, bold lead-ins 580, body 400. Turbo Display has one weight, so it stays rare.
- **`Silk`** paints light studies, one per product, taken from the thing itself: rising ground (markets), turned brass (casino), floodlights (sportsbook), foil (packs), a fan of cards (poker), glass balls (lottery). `shell` is the inside of the Turbo shell, for One shell on wide screens. `quiet` keeps the light still under the words; it moves only under a mouse.
- **One shell on phones** is six sheets tucked under each other, light at the top and dark at the bottom. No pattern per row.
- **The opening** ends with the camera following the snail through the hollow of the O: solid letters, walls lit from the far side, the real page at the end coming into focus. No spiral. About a second.
- **Glass.** The closing shell passes behind one frosted panel before the footer. It sits in `#cta`, because a backdrop filter cannot see out of a blended group.
- **Navigation** is the ruled bar.
