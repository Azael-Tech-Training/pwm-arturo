---
marp: true
theme: default
paginate: true
size: 16:9
header: 'PWM Website — Architecture Decision'
footer: 'Research + prototype — pwm-car-mechanics'
---

<!-- _class: lead invert -->

# What should we use to rebuild PWM?

A decision for the **pwm-car-mechanics** website:

> Bundler/build tool + rendering model + framework for a content site with interactive simulators.

---

# Where the project is today

**Standalone static HTML** — 8 lessons, one shared stylesheet, one cheat sheet.

- `lessons/0001..0008.html` — every page **duplicates** its own copy of simulator + quiz JavaScript inline
- No landing page / index exists yet
- Footer nav is **inconsistent**: some lessons link prev/next, some link to raw `.md` files that don't render in a browser (`MISSION.md`, `RESOURCES.md`)
- Math like `$T$` is never rendered — it's literal text
- `pwm-presentation/` — a separate Slidev (Vue) deck with 8 simulator components, duplicating the same logic as the lessons

**Result:** editing one simulator means editing it in multiple files; the site is not deployable as a unit.

---

# What the application actually needs

| Need | Evidence from the repo |
|---|---|
| **Static lessons** | 8 HTML content pages — inherently static |
| **Interactive simulators** | canvas scope + SVG widgets, quiz logic |
| **Reusable components** | same quiz/simulator copied across 8 pages today |
| **Simple deployment** | README: "static page generated website"; existing `netlify.toml`/`vercel.json` |
| **Beginner-friendly** | learners drive this build (weeks 1–3 project) |
| **Maintainable** | one place to fix a widget, not eight |

> Content is static. Only a handful of widgets are interactive.
> That mismatch is the core of the decision.

---

# Build tool comparison

| Tool | What it is | Content site fit | Beginner fit | React/Vue |
|---|---|---|---|---|
| **Vite** | Dev server + bundler | MPA possible, but nav + templating hand-rolled | Low | Both, first-class |
| **Rspack** | Rust bundler, webpack-compatible | Bundling only; no content/hydration model | High (webpack-scale) | Both |
| **Astro** | SSG framework **built on Vite** | Static by default; `client:*` hydrates only widgets | **Very low** ("HTML superset") | **Both, mixed per page** |
| VitePress | Vue docs SSG | Markdown → static, becomes SPA | Low | Vue only |
| Next.js export | React meta-framework | Static export; many server features disabled | Higher | React only |
| Eleventy | Plain SSG | Zero-JS; React/Vue wiring manual | Very low | None first-class |

**Rspack verdict:** a fast webpack replacement, but it brings *nothing* for a content site and adds concepts for beginners. Not a candidate here.

---

# Rendering model comparison

| | SPA | SSR | **SSG** |
|---|---|---|---|
| Lessons in HTML | ❌ after JS loads | ✅ per request | ✅ **at build time** |
| Server needed | ❌ | ✅ **yes — a runtime** | ❌ |
| Hosting | static + rewrite rules | Node/edge | **any static host** |
| SEO / first paint | weak | good | **best** |
| Widgets | part of bundle | hydrated | **islands — only what's needed** |
| Complexity | low app, high debt | **highest** | **low** |

> This site has **no per-request data**. SSR would add a server to get nothing.
> Question asked: "Does this project benefit enough from SSR to justify a runtime?"
> **Answer: no.**

---

# Decision matrix (weighted to this project)

Criteria weighted 1–3 (3 = matters most here). Score 1–5.

| Criterion | W | **Astro** | Vite MPA | Next.js export | Rspack |
|---|:-:|:-:|:-:|:-:|:-:|
| Static content fit | 3 | **5** | 3 | 4 | 1 |
| Interactive widget support | 3 | **5** | 4 | 4 | 2 |
| Beginner simplicity | 3 | **5** | 3 | 2 | 2 |
| Deployment simplicity | 3 | **5** | 4 | 3 | 2 |
| Migration from HTML | 2 | **5** | 3 | 2 | 1 |
| React + Vue sharing | 2 | **5** | 4 | 2 | 3 |
| Maintainability | 2 | **5** | 3 | 4 | 3 |
| **Weighted total** | | **115** | **81** | **69** | **40** |

*Scores are our judgement, derived from the research doc's primary-source findings.*

---

# Recommended architecture

```
content/lessons (HTML → .astro)
        │
        ▼
Reusable React islands  ──►  Astro pages (Layout + slot)
   PwmSimulator.tsx               │
   Quiz.tsx                       ▼
                    static HTML + hydrated islands
                              (SSG, dist/)
                                │
                    GitHub Pages / Netlify / Vercel
```

- **Astro renders the prose to static HTML** — zero JS for a lesson's text
- **React islands hydrate only the widgets** (`client:load`)
- The **same components** can later power the Slidev deck (ticket PWM-003)

---

# Why this wins

1. **It matches the actual shape of the site:** ~8 static pages + a few widgets is exactly Astro's islands model — "the majority of your website is converted to fast, static HTML and JavaScript is only loaded for the individual components that need it" (Astro docs).
2. **Content gets real HTML** → best SEO, first paint, and no client-JS dependency for reading a lesson (SSG beats SPA here).
3. **No server, no runtime** → deploy `dist/` to the existing Netlify/Vercel/GitHub Pages setup. SSR would add a runtime with zero benefit for this content.
4. **Beginner-first:** any HTML is valid `.astro`; `npm create astro@latest` scaffolds everything. Simpler than Next.js static export, which disables most of its own server features.
5. **It keeps the React/Vue option open** — Astro supports both as islands, so the Slidev-sharing decision (ticket PWM-003) isn't forced by the build tool.

---

# Prototype — built and verified

`prototype/` in this repo — Astro + React islands, 4 pages, **build: 1.9s**.

```
prototype/
├─ astro.config.mjs          # @astrojs/react
├─ src/layouts/Layout.astro  # reusable shell (nav + footer)
├─ src/components/
│  ├─ PwmSimulator.tsx       # React island — canvas scope + sliders
│  └─ Quiz.tsx               # React island — reusable quiz
└─ src/pages/
   ├─ index.astro            # curriculum landing
   ├─ lessons/*.astro        # static lessons + islands
   └─ reference/cheat-sheet.astro
```

**Verified output:** lesson prose present in the raw HTML (no JS needed to read), `astro-island` markers hydrate only the widgets, JS split per component, preview server serves all routes.

```bash
cd prototype && npm install && npm run build && npm run preview
```

---

# Migration strategy (incremental)

1. **Keep the content** — copy `lessons/*.html` → `.astro` pages as-is (valid HTML).
2. **Extract one widget at a time** — move quiz/simulator logic into `src/components/*.tsx` islands; page keeps the static prose.
3. **Add the landing page** — one `index.astro` listing the curriculum.
4. **Share the stylesheet** — move `assets/style.css` into the Astro project's global styles once.
5. **Re-wire nav** — replace the broken `.md` footer links with real routes; add prev/next.
6. **Deploy** — keep the existing `netlify.toml`/`vercel.json` style config; publish `dist/`.

Migration cost is **one lesson per session**, not a big-bang rewrite.

---

# Risks & tradeoffs (honest)

- **Astro is a new major** (v7, June 2026) and needs **Node 22+** — the prototype pins it; deployment already targets Node 24.
- **A framework to learn** — Astro + React + islands is more concepts than raw HTML. Mitigated by Astro's "HTML superset" claim and scaffold.
- **Islands still ship JS** — a widget page loads its widget script. That's the point, but it's not zero-JS.
- **React vs Vue isn't settled here** — the deck is Vue; sharing React components with it is ticket PWM-003's problem. Astro doesn't block either outcome.
- **Simplest possible alternative:** plain Vite + vanilla-JS widgets. It wins "minimum tooling" but loses content structure, per-widget hydration, and the shared-component model the README asks for.

---

<!-- _class: lead -->

# Final recommendation

> **Astro** (build tool / SSG) **+ React islands** (framework) **+ SSG** (rendering model)

- Content stays static HTML; interactivity is opt-in per widget.
- Deploys to the static hosts the project already targets — no server.
- Beginner-friendly scaffolding; lessons migrate as-is.
- Keeps React and Vue sharing options open for the Slidev deck.
- Proven by the 1.9s build in this repo's `prototype/`.

**Full evidence:** `docs/RESEARCH-TOOLING-RENDERING.md`