# Turbo White Label — marketing site

Vite + React 18 + TypeScript + Tailwind · Three.js / React-Three-Fiber · GSAP ScrollTrigger · Lenis · Motion.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Where things live
- `src/content.ts` — **all copy** (structure mirrors axis.inc, rewritten for Turbo). Stats are placeholders — replace before launch.
- `src/components/webgl/SilkBackground.tsx` — fixed full-page silk shader (scroll + pointer driven).
- `src/components/webgl/ShellSpiral.tsx` — 3D snail-shell ribbon spiral, scroll-scrubbed (Rail section).
- `src/lib/smooth.ts` — Lenis ↔ GSAP ticker/ScrollTrigger bridge, shared scroll state for WebGL.
- `src/sections/*` — Nav (mega-menu), Hero, Statement, Products, Platform (pinned tour), Rail (3D), Mcp, Solutions, FAQ/CTA/Footer.
- `GRAPHICS_PROMPTS.md` — one-shot Codex prompts for every render/poster + a wiring prompt.
- `_prototype-v1/` — the earlier static brand-deck prototype (kept for reference).
- `brand/turbo-logo-source.svg` — original 8 MB logo (kept out of `public/`).
