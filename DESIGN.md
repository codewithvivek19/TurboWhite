# Turbo White Label: design rules

One page sells, one explains AI agents, one lets you open a pack, one books a demo. Every rule here applies to all four.

## Idea
Real things, photographed plainly, with the visitor's own name on them. Turbo stays in the background, because players never see it.

## Colour
| Use | Value |
| --- | --- |
| Page | cream `#faf7f2` |
| Text and dark panels | ink `#16100e` |
| Second text | `#5a4e47`, never lighter on cream |
| Night | `#0b0605`: the opening stage |
| Paper | `#f47a12`: the closing, a sheet of studio paper in daylight; it takes the visitor's colour |
| Accent | amber `#f07004`: the light in the dark scenes, and the main button |
| Lines | `#dccfc3` |

The page is cream. It opens at night in front of one low orange sun and closes in daylight on orange paper, and the cream is drawn up over the foot of each scene as a rounded panel (`.lip`, `.foot`). The back office is lit by one lamp, up on the left (`.lamp`). No other background gradients, watermarks or glows. A colour the visitor picks appears on the example screens and on the closing's paper, nowhere else. Text on the paper is white or ink, whichever holds 4.5:1; on dark colours the paper is deepened for it.

## Dots
The brand's texture is an ordered dither (`Dots.tsx`), and it means one thing: one colour giving way to another. It marks the edge of the light in the opening, the join in Who does what, the two brands in one picture, the price chart, the burst on a pack, and the last edge of the page. Never on a flat area, never behind words, cells of 2 or 3px.

## Paper
Things you win, buy or decide are paper: the bet slip, the stub under each product picture and the ticket in Who does what share one torn or punched edge (`.slip`, `.stub`, `.ticket`).

## Type
- Turbo Display, capitals: the first and last headline of a page only (`t-hero`, `t-page`).
- Schibsted Grotesk for everything else. Hero 56/38, section title 36/30, card title 24/22, text 16 to 18, captions 14. Nothing smaller outside an example screen.
- No monospace, no italics, no small label above a heading.

## Layout
- Every section opens with a centred title and one plain sentence (`Head`).
- Content is 1040px wide (`.wrap`). Sections have 96px above and below, 64px on a phone. When unsure, choose the smaller size. Panels have a 24px radius, controls 12px.
- Two halves of one idea sit side by side and touch: Turbo provides on the dark left, you decide on the lit right.
- The product grid alternates 5 and 7 columns. On a phone it is one column.

## Pictures
- They must pass as ordinary stock photography: neutral daylight or real venue light, true colours, wear, one subject. No amber wash, no 3D icons, no cartoon characters. The snail lives in the logo.
- Leave the top left calm: that is where a card's words go, over `.photo-shade`.
- Numbers and objects must be right: a real roulette order, correct cards and dice.
- A device in a photograph has its screen in the photograph. Take a capture of the real example screen and shoot the picture with it; never lay a screen over a photo in code. Only live 3D phones wear the visitor's brand.
- No generated picture in the opening or the closing. The chip, football, dice, card and lottery ball are real 3D models (`things3d.ts`) at true proportions, with wear, lit by the same light as the phone. Their surfaces are painted in code by `scripts/things/bake.mjs` into `public/things`.
- Everything in the opening is seen through one lens (`lens.ts`). An object's distance alone decides its size, its speed and how far out of focus it is. The background is never sharper than the objects.
- Things that lie on a surface have a tight dark line where they touch it and one long soft shadow, tinted by the paper.
- Files live in `public/photo`: wide 1600 to 1800, `-s` 800 to 1080 for phones, `-t` 160 for the menu, `obj/` stills of the 3D objects for use inside a line of text.

## Phone
The 3D phone is always black. When a page opens it climbs out of the floor in front of the sun, its screen wakes, and it stands facing the visitor (`Stage`, `Lift`, `useRise`). Scrolling only pushes the camera in. It never spins. In the closing three phones lie still in a fan, the middle one straight, one name on all of them; the pack page lays a pack and two cards there instead. In the back office the top half of a phone shows what the player sees. With reduced motion it is already standing.

## Example screens
The operator's brand is built into the objects, not only the logo: the table cloth and the chip on it, the back of the cards, the tier card, the boards round the pitch. No label points at it.

## Motion
Only things that explain: the opening, the objects drifting, a colour changing. Nothing hides content until it animates, and nothing locks scrolling.

## Words
Product cards start with what the operator does (Open a sportsbook, Run a lottery). Say what a player does, what Turbo provides and what the operator decides. No invented prices, dates, licences, clients or guarantees. Label every example as an example. One main action: Book a demo.
