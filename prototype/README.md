# PWM Website Prototype

A small working prototype proving the recommended architecture for the PWM website:

> **Astro** (static site framework built on Vite) + **React islands** + **SSG**

It is deliberately small — it demonstrates the architecture, it does not migrate the site.

## What it shows

- **Reusable layout** — `src/layouts/Layout.astro` (nav shell, footer, shared styles)
- **Static lesson pages** — `src/pages/lessons/*.astro`: the prose ships as plain HTML, no JavaScript needed to read it
- **Interactive React islands** — `src/components/PwmSimulator.tsx` (canvas scope + sliders + SVG fan) and `Quiz.tsx` (reusable quiz), hydrated only where mounted via `client:load`
- **Navigation** — `index.astro` curriculum landing + cross-links between pages
- **Separation** — static content in `.astro` pages, interactive logic in `.tsx` components
- **Real build** — production build outputs `dist/` as pure static files

## Run it

Requires Node 22+ (`.nvmrc` is included; `nvm use` picks it up).

```bash
npm install
npm run dev        # dev server with hot reload
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## Why this stack

See [`docs/RESEARCH-TOOLING-RENDERING.md`](../docs/RESEARCH-TOOLING-RENDERING.md) for the full comparison and decision.

Quick evidence: `npm run build` produces 4 static pages in ~1.9 s; lesson text is in the raw HTML; the widget JavaScript is code-split per island.