# PWM Website — Tooling & Rendering Decision

Arguments and evidence for the build setup of the PWM Car Mechanics website
(a static-content site with interactive simulator widgets).

## Decision

**Build tool: Astro** (an SSG built on Vite)
**Rendering model: SSG with selective hydration (islands)**

Static lesson HTML by default, with JavaScript shipped only to the interactive
simulator widgets. Deploys as a plain static `dist` folder to GitHub Pages,
Netlify, or Vercel.

## What's in this repo

| Path | What |
|---|---|
| `docs/RESEARCH-TOOLING-RENDERING.md` | Full research against primary sources (Vite, Rspack, Astro, VitePress, Next.js, Eleventy docs) with citations, comparison table, and recommendation. |
| `presentation/` | Slidev deck arguing the decision (Spanish, ~13 slides). `npm run dev` to present. |
| `prototype/` | Minimal Astro site proving the model: 1 static lesson page + 1 React simulator island (`client:load`). `npm install && npm run dev`. |

## Why (5 bullets)

1. **Content + widgets is Astro's exact model** — lessons render to static HTML,
   only the simulators you mark with a `client:*` directive ship JavaScript.
2. **Beginner simplicity is an explicit Astro goal** — `.astro` is a superset of
   HTML; "Hello World" is just HTML + CSS, unlike Next.js App Router/RSC.
3. **Trivially deployable anywhere** — static `dist` output with official GitHub
   Pages/Netlify/Vercel guides; no server required.
4. **Resolves the Slidev component-sharing tension** — Astro is UI-agnostic, so
   the existing Vue widgets (or React-migrated ones) embed as islands either way.
5. **SSG beats SPA for content** — content is in the initial HTML (better first
   paint/SEO) and lessons never depend on client JS.

## Prototype proof

The built `prototype/dist` demonstrates the islands model:

```
index.html                          → 0 <script> tags (pure static landing)
lessons/0001-.../index.html         → static lesson HTML + 1 <astro-island>
                                    → loads only PwmSimulator.js (4.6 kB)
```

## Sources

All primary: astro.build docs (getting-started, why-astro, islands, deploy) ·
vite.dev · rspack.dev · vitepress.dev · nextjs.org (static exports) · 11ty.dev ·
react.dev · sli.dev. Full list with URLs in `docs/RESEARCH-TOOLING-RENDERING.md`.