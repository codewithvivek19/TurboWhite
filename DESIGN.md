# Turbo White Label: design rules

One page sells, one explains AI agents, one lets you open a pack, one books a demo. Every rule here applies to all four.

## Idea
Real things under one hard orange light, with the visitor's own name on them. Turbo stays in the background, because players never see it.

## Colour
| Use | Value |
| --- | --- |
| Page | cream `#faf7f2` |
| Text and dark panels | ink `#16100e` |
| Second text | `#5a4e47`, never lighter on cream |
| Night | `#0b0605`: the opening stage |
| Accent | amber `#f07004`: the light in the dark scenes, and the main button |
| Lines | `#dccfc3` |

The page is cream. It opens at night in front of one low orange sun and closes on the same stage, where the sun takes the visitor's colour (`.closing`). The cream is drawn up over the foot of a scene as a rounded panel (`.lip`); the footer does the same in night (`.foot`). The back office is lit by one lamp, up on the left (`.lamp`). No other background gradients, watermarks or glows. Pale, many-coloured pictures were tried in the grid and rejected: they did not look like Turbo.

## Dots
The brand's texture is an ordered dither (`Dots.tsx`), and it means one thing: one colour giving way to another. It marks the edge of the light in the opening, the join in Who does what, the two brands in one picture, the price chart and the burst on a pack. Never on a flat area, never behind words, cells of 2 or 3px.

## Marks
The page ends on one dark footer. Along its foot stands a crowd of game pieces in tiny grey type (`Letters.tsx`): 5 x 8px marks at about a quarter strength, thin marks for dark and dense marks for light. The pieces are flat shapes drawn for this (`crowd.ts`), never photographs, shoulder to shoulder with a thin gap. A soft light in the visitor's colour follows the pointer and walks by itself on a phone. Used once, here.

## Chat
Three short messages, then the answer sent back as a film (`Chat.tsx`). It continues the opening's dark stage, a low sun behind the message, and the page turns cream after it. Shared section title, 17px messages, a 600px column; the whole section is about 810px tall on a desktop and 640px on a phone. The visitor is on the right in brown, Turbo on the left in ivory. The card runs a silent loop only while it is on screen (a still with reduced motion). Play grows the film out of the card into a dialog with the browser's own controls; Escape, the cross or a click outside puts it back, and focus returns to the card. No emoji, no mascot.

## Film
`film/` makes `public/film`. It is the site's own 3D models, not footage and not generated: one sun, a glossy black floor, the brand's lettering standing in the set. Every frame averages 128 exposures, so focus, motion blur and shadows are real. 28.8 seconds at 100 beats a minute: every cut lands on a bar. One product, one object, one word per shot; then the phone changes brand on the beat and the light changes with it. Brands on the phone are invented. Rebuild: `npx vite --port 5190`, `node film/shoot.mjs screens`, `... sound OUT.wav`, `... all OUT 128`, then `swift film/encode.swift`.

## Paper
The nav bar is a ticket: the site on the long half, Book a demo on the stub (`.bar-main`, `.bar-stub`). The closing's colour picker is the same ticket. The launch steps are a strip of four coupons under the posters (`.stub`, `.perf`). The ticket in Who does what shares the edge (`.ticket`).

## Type
- Turbo Display, capitals: the first and last headline of a page only (`t-hero`, `t-page`).
- Schibsted Grotesk for everything else. Hero 56/38, section title 36/30, card title 24/22, text 16 to 18, captions 14. Nothing smaller outside an example screen.
- No monospace, no italics, no small label above a heading.

## Layout
- Every section opens with a centred title and one plain sentence (`Head`).
- Content is 1040px wide (`.wrap`). Sections have 96px above and below, 64px on a phone. When unsure, choose the smaller size. Panels have a 24px radius, controls 12px.
- Two halves of one idea sit side by side and touch: Turbo provides on the dark left, you decide on the lit right.
- The product grid is 7 and 5, three of 4, one of 12, then 5 and 7. Two columns on a tablet, one on a phone.

## Pictures
- The grid is documentary photography, not product shots. Each picture is a moment of the product, close, in ordinary room light: a chip going down on 26, a pack being torn, two cards lifted at a table. It must explain the product with the card's text covered.
- The last two cards are in daylight. The team card is a good stock photograph of two people at work, white wall, orange in the clothes, and our own example back office on the monitor, large enough to read. A dark, lamplit desk was rejected.
- The name card is a poster going up on a building, with two installers for scale, under a warm grey sky.
- The words are physically in the picture: printed on a card, a ticket or a poster. Modern heavy grotesque, new clean stock. No fake ageing.
- Real hands of different people, no faces. Reject a picture for a repeated hand, a broken tool, misspelt or unfinished lettering, glowing outlines, grime or stains, or a blank prop.
- Black, warm ivory and orange, with orange as the real colour of a thing, plus natural skin. The football sets the standard for texture.
- The top left is empty: that is where a card's words go, with no shade laid over the picture. Any logo stays out of generated pictures; the snail lives in the logo.
- Numbers and objects must be right: a real roulette order, correct cards and dice.
- A device in a picture has its screen in the picture file. Never lay a screen over a photo in code. Only live 3D phones wear the visitor's brand.
- No generated picture in the opening or the closing. The chip, football, dice, card and lottery ball are real 3D models (`things3d.ts`) at true proportions, with wear, lit by the same light as the phone. Their surfaces are painted in code by `scripts/things/bake.mjs` into `public/things`.
- Everything in the opening is seen through one lens (`lens.ts`). An object's distance alone decides its size, its speed and how far out of focus it is. The background is never sharper than the objects.
- In the closing the same models are printed with the visitor's colour and logo (`dressThings`) and lit in that colour. The phones' metal takes it too.
- Files live in `public/photo`: wide 960 to 1536, `-s` 800 to 1000 for phones and tablets, `obj/` stills of the 3D objects for use inside a line of text.

## Phone
The 3D phone is always black. When a page opens it climbs out of the floor in front of the sun, its screen wakes, and it stands facing the visitor (`Stage`, `Lift`, `useRise`). Scrolling only pushes the camera in. It never spins. In the closing three phones stand together, the outer two turned inward; the pack page puts a pack and two cards there instead. In the back office the top half of a phone shows what the player sees. With reduced motion it is already standing.

## Example screens
Each screen is one thing the operator owns, rising out of the bet slip in a room of their colour: their roulette wheel, their pitch, their coin (`house3d.ts`). Titles and numbers are set in the brand's own lettering. No label points at it.

## Put your name on it
The giant name is the text field. Before anyone types it says "Your name", and so does everything else on the stage. When it comes into view it changes hands three times by itself, once, and comes back; any click or keystroke ends that. Reduced motion skips it.

## Icons
One set, `Icons.tsx`: a two-unit ink line with the operator's part filled in orange. No tile behind. Used in the menu only.

## Motion
Only things that explain: the opening, the objects drifting, a colour changing. Nothing hides content until it animates, and nothing locks scrolling.

## Words
Product cards start with what the operator does (Open a sportsbook, Run a lottery). Say what a player does, what Turbo provides and what the operator decides. No invented prices, dates, licences, clients or guarantees. Label every example as an example. One main action: Book a demo.
