# Research: Build tooling & rendering model for the PWM website

**Last verified: 2026-08-19.** All version numbers, quotes, and capabilities below were re-read from first-party official documentation on that date. Anything that could not be verified from a primary source is explicitly marked **UNVERIFIED**.

## Executive summary

The PWM website should be rebuilt as an **Astro** site (a static-site framework built on Vite) using the **SSG** rendering model, with the interactive simulators and quizzes implemented as **React islands** that hydrate only where they are mounted.

- **Build tool: Astro** — its islands model is exactly "mostly static lessons + a few interactive widgets", it is beginner-oriented ("any valid HTML is valid Astro"), and it ships pure static output to any host.
- **Rendering model: SSG** — every lesson ships as real HTML from `dist/`; no server, best first paint and SEO, and interactivity is opt-in per widget.
- **Framework: React, for the interactive islands only** — matches the README's stated plan to move widgets to React for sharing with the Slidev deck; Astro officially supports React (and Vue) islands, so this choice does not force the deck question (ticket PWM-003).

The decision was validated against current primary sources (see §13) and proven with a working prototype in `prototype/` that builds to static HTML in ~1.9 s.

## 1. Question

Which build setup should the PWM website use?

Compare **bundler/build tools**: Vite (vite.dev), Rspack (rspack.dev), plus the modern options actually relevant to a static content site with interactive widgets: Astro (docs.astro.build — note it uses Vite under the hood), VitePress, Next.js (static export), Eleventy (11ty.dev), and plain Vite multi-page build. Webpack and Parcel are included briefly for dismissal/backup only.

Compare **rendering models**: SPA vs SSR vs SSG (static site generation).

Context: ~8 static HTML electronics lessons + interactive simulator widgets (SVG/canvas/JS). Build must be SIMPLE for beginners and EASY to deploy (Netlify/Vercel/GitHub Pages). There is a separate Slidev (Vue-based, Vite-built) deck whose components may be migrated to React to share with the site.

## 2. Method

Research-only; no application code written. All claims below were read directly from first-party official documentation (primary sources), fetched on 2026-08-19. No blog posts, comparison articles, or third-party write-ups were used as sources of fact. Vendor-reported benchmark numbers are labeled as vendor-reported and are not treated as independent.

Primary sources read (current versions as of verification date):

- Vite — Getting Started (v8.2.1 docs): https://vite.dev/guide/
- Vite — Deploying a Static Site: https://vite.dev/guide/static-deploy
- Vite — "Vite 8 is out!" release announcement: https://vite.dev/blog/announcing-vite8
- Rspack — landing / index: https://rspack.dev/
- Rspress — landing / index: https://rspress.dev/
- Astro — Getting Started: https://docs.astro.build/en/getting-started/
- Astro — Why Astro?: https://docs.astro.build/en/concepts/why-astro/
- Astro — Islands architecture: https://docs.astro.build/en/concepts/islands/
- Astro — Front-end frameworks (official React/Vue integrations): https://docs.astro.build/en/guides/framework-components/
- Astro — Deploy to GitHub Pages: https://docs.astro.build/en/guides/deploy/github/
- Astro — Upgrade Astro (current version v7.2.4): https://docs.astro.build/en/upgrade-astro/
- Astro — "Astro 7.0" release announcement: https://astro.build/blog/astro-7/
- Astro — "Astro 6.0" release announcement (Node version floor): https://astro.build/blog/astro-6/
- VitePress — What is VitePress (2.0.0-alpha.19 docs; v1.6.4 latest v1): https://vitepress.dev/guide/what-is-vitepress
- VitePress — Deploy: https://vitepress.dev/guide/deploy
- Next.js — Static Exports (docs version 16.3.1, last updated 2026-08-09): https://nextjs.org/docs/app/guides/static-exports
- React — Creating a React App / frameworks guidance: https://react.dev/learn/start-a-new-react-project
- Eleventy — Getting Started (v3.1.6 stable): https://www.11ty.dev/docs/
- webpack — landing: https://webpack.js.org/
- Parcel — landing: https://parceljs.org/
- Slidev — Why Slidev (v52.19.1 docs): https://sli.dev/guide/why
- Slidev — Components in Slides: https://sli.dev/guide/component
- Slidev — Addon Gallery: https://sli.dev/resources/addon-gallery
- Slidev — docs commit adding the React addon to the community-plugins list (PR #2414, 2026-01-06): https://github.com/slidevjs/slidev/commit/ba0f5ef83178114eb4249659984cbff3dee168cf
- Community addon `slidev-addon-react` (community-maintained, not first-party): https://github.com/Ygilany/slidev-addon-react

Repo context inspected (not a web source): `README.md`, `NOTES.md`, `lessons/*.html`, `pwm-presentation/` (`package.json` — Slidev ^52.18.0, Vue 3, `slidev build` script; `netlify.toml`, `vercel.json`, `components/*.vue`).

## 3. Current project findings (audit)

Facts established from the repository itself (not from the ticket):

| Area | Finding |
|---|---|
| Lessons | 8 standalone HTML files in `lessons/0001..0008` (363–899 lines each), every one linking `../assets/style.css` |
| Content | 100% static prose; math is written as literal `$T$` / `$f$` text that is never rendered |
| Interactivity | inline `<script>` per page — canvas oscilloscope, SVG fan/bulb animation, quiz widgets; the same `setupQuiz` logic is **duplicated in every page** |
| Navigation | no index/landing page exists; footer nav is inconsistent — some lessons link prev/next, and lesson 0001 + the cheat sheet link to raw `../MISSION.md` / `../RESOURCES.md` (Markdown files that render as plain text, not pages, on a static host) |
| Shared assets | `assets/style.css` (449 lines) is the only shared style; `reference/pwm-basics.html` re-uses it with an extra inline `<style>` block |
| Presentation | `pwm-presentation/` is a Slidev (Vue) deck with 8 simulator components (`PwmSimulator`, `CircuitSimulator`, `EcuSimulator`, `FlowComparison`, `TimeModulation`, `FuelPumpSimulator`, `QuizWidget`, `Counter`) that re-implement the same logic as the lessons; deploy configs `netlify.toml` + `vercel.json` both use SPA rewrites (`/*` → `/index.html`) |
| Dependencies | only the deck has dependencies (`@slidev/cli`, Vue 3); the lessons have **no package.json** and no build step — they are opened as files |
| Deployment | only the deck has hosting config; the lessons site has no deploy story at all |

**Consequences for the decision:**
- The content is inherently static; only the widgets need JavaScript.
- The biggest maintainability pain is **duplication** — one simulator exists in up to three forms (inline HTML JS, Vue component, repeated across pages).
- The README's goal ("navigate through every page … back to index", "static page generated website") requires a real site structure the repo does not currently have.
- Beginner audience: the learners are near-beginners, so scaffolding and documentation quality matter.

## 4. Evaluation criteria & decision matrix

Criteria weighted for THIS project (3 = decisive, 2 = important, 1 = nice to have):

| Weight | Criterion | Why it matters here |
|---|---|---|
| 3 | Static content fit | The core of the site is 8 static lessons |
| 3 | Interactive widget support | Simulators/quizzes must hydrate cleanly |
| 3 | Beginner simplicity | Learners (near-beginners) must own this build |
| 3 | Deployment simplicity | README + existing Netlify/Vercel config want static, host-agnostic output |
| 2 | Migration effort from existing HTML | Lessons should migrate incrementally, not be rewritten |
| 2 | React/Vue component sharing | README proposes React widgets shared with the Slidev deck |
| 2 | Maintainability | The whole point of the rebuild is killing duplication |
| 1 | Build performance | Nice, but a ~20-page site builds fine on any of these |
| 1 | Ecosystem maturity | Every candidate here is a major, maintained project |

Decision matrix (scores 1–5; our assessment grounded in the primary-source findings in §5–§6):

| Criterion | W | **Astro** | Vite MPA | VitePress | Next.js export | Rspack |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Static content fit | 3 | 5 | 3 | 5 | 4 | 1 |
| Interactive widget support | 3 | 5 | 4 | 3 | 4 | 2 |
| Beginner simplicity | 3 | 5 | 3 | 4 | 2 | 2 |
| Deployment simplicity | 3 | 5 | 4 | 5 | 3 | 2 |
| Migration effort | 2 | 5 | 3 | 3 | 2 | 1 |
| React/Vue sharing | 2 | 5 | 4 | 2 | 2 | 3 |
| Maintainability | 2 | 5 | 3 | 4 | 4 | 3 |
| Build performance | 1 | 4 | 5 | 4 | 3 | 5 |
| Ecosystem maturity | 1 | 4 | 5 | 4 | 5 | 4 |
| **Weighted total** | | **98** | **72** | **77** | **63** | **44** |

Scores are judgments derived from the documented findings, not measured benchmarks; the totals are indicative.

## 5. Findings — build tools

### Vite (plain, multi-page build)

- **What it is**: a build tool (dev server + production bundler), not a site generator. As of **Vite 8** (stable March 2026; now v8.2.1) the production build "bundles your code with **Rolldown**", the new single, unified Rust-based bundler, replacing the old esbuild+Rollup pair — "the most significant architectural change since Vite 2", with the Vite team claiming up to 10–30x faster builds (vendor-reported; https://vite.dev/blog/announcing-vite8, https://vite.dev/guide/). Current docs confirm: "A build command that bundles your code with Rolldown, pre-configured to output highly optimized static assets for production" (https://vite.dev/guide/).
- **Static content / interactivity**: "Vite also supports multi-page apps with multiple `.html` entry points" (https://vite.dev/guide/). Interactive widgets are plain React/Vue/vanilla apps mounted per page; navigation, lesson list, and Markdown/HTML templating are hand-rolled. There is no built-in SSG/hydration model.
- **Beginner simplicity**: `npm create vite@latest` scaffolds `vanilla`, `vue`, `react`, `preact`, `lit`, `svelte`, `solid`, `qwik`, etc.; default scripts are `dev`, `build`, `preview` (https://vite.dev/guide/). Zero-config for a single page. Requires Node 20.19+/22.12+ (https://vite.dev/guide/).
- **Static deployment**: "By default, the build output will be placed at `dist`. You may deploy this `dist` folder to any of your preferred platforms." Official step-by-step guides exist for GitHub Pages, GitLab Pages, Netlify, Vercel, Cloudflare Pages, Firebase, Surge, Azure Static Web Apps, Render, and more (https://vite.dev/guide/static-deploy).
- **React/Vue**: yes — first-class `create-vite` templates and plugins for both (https://vite.dev/guide/).
- **Fit**: the simplest possible "static pages + widgets" bundler; but it is a bundler, so all site structure (nav, lesson pages, widget mounting, asset pipeline for 8 HTML files) is manual.

### Rspack

- **What it is**: a bundler. "Rspack — Fast Rust-based bundler for the web. Seamlessly replace webpack with modernized webpack API." Framework-agnostic; compatible with webpack plugins and loaders (https://rspack.dev/). The Rstack family also includes **Rspress**, "an Rsbuild-based static site generator for creating documentation sites" (https://rspack.dev/), which is "Lightning Fast", builds static HTML "so your site can be deployed anywhere", and supports **MDX with React components in Markdown** (https://rspress.dev/). Rspress is young and docs-oriented.
- **Static content / interactivity**: bundling only in core Rspack — no site generator, no Markdown pipeline, no hydration model of its own. Rspress provides the SSG/MDX layer but is a documentation tool.
- **Beginner simplicity**: aimed at webpack-scale performance and migration, not the beginner path. Its homepage publishes its own benchmark vs Vite and webpack (Rspack 1.36s dev / 3.35s build / 160ms HMR vs Vite 6.50s dev / 1.98s build / 130ms HMR; note Vite's build is actually faster in Rspack's own chart), linking to github.com/rstackjs/build-tools-performance — **vendor-reported, not independent** (https://rspack.dev/).
- **Static deployment**: outputs a build you can host, but there is no first-party "deploy your site" story equivalent to Vite/Astro; you assemble the site tooling yourself.
- **React/Vue**: yes, framework-agnostic (https://rspack.dev/).
- **Fit**: a fast webpack replacement that brings nothing specific to a static lessons site and adds concepts for beginners. Not a candidate.

### Astro

- **What it is**: "**Astro** is the web framework for building **content-driven websites**" — an all-in-one web framework. It is **built on Vite**: Astro 7 (current; v7.2.4 per https://docs.astro.build/en/upgrade-astro/) "upgrades to Vite 8 as the development server and production bundler" (thus Rolldown), with a new Rust-based `.astro` compiler (https://docs.astro.build/en/guides/upgrade-to/v7/, https://astro.build/blog/astro-7/). Astro 7 release claims 15–61% faster builds on their docs/astro.build sites (**vendor-reported**; https://astro.build/blog/astro-7/). Astro requires a recent Node.js (v6 dropped Node 18/20 and requires Node 22+; https://astro.build/blog/astro-6/).
- **Static content / interactivity**: islands architecture — "rendering the majority of your page to fast, static HTML with smaller 'islands' of JavaScript added when interactivity or personalization is needed" (https://docs.astro.build/en/concepts/islands/). By default every UI component renders to HTML/CSS only, "stripping out all client-side JavaScript automatically"; adding a `client:*` directive (`client:load`, `client:visible`, etc.) hydrates just that widget (https://docs.astro.build/en/concepts/islands/, https://docs.astro.build/en/guides/framework-components/).
- **Beginner simplicity**: "**Astro's goal is to be accessible to every web developer**"; "The `.astro` UI language is a **superset of HTML**: any valid HTML is valid Astro templating syntax"; "**opt in to complexity** … You can build a 'Hello World' example website in Astro with just HTML and CSS." Scaffold via `npm create astro@latest` (https://docs.astro.build/en/concepts/why-astro/, https://docs.astro.build/en/getting-started/).
- **Static deployment**: default static (prerendered) output; ~30 official deployment guides including GitHub Pages, Netlify, Vercel, Cloudflare, GitLab, Render, Surge (https://docs.astro.build/en/getting-started/). GitHub Pages via the official `withastro/action` (https://docs.astro.build/en/guides/deploy/github/).
- **React/Vue**: UI-agnostic with **official integrations for React and Vue** (also Preact, Svelte, SolidJS, AlpineJS) — "Astro supports a variety of popular frameworks … with official integrations" and "you can import and render components from multiple frameworks in the same Astro component" (https://docs.astro.build/en/guides/framework-components/).
- **Fit**: directly matches the audit: static lessons + a few interactive widgets, deployable as pure static files, with first-class React and Vue support for the Slidev component-sharing goal.

### VitePress

- **What it is**: "a [Static Site Generator](https://en.wikipedia.org/wiki/Static_site_generator) (SSG) designed for building fast, content-centric websites … takes your source content written in Markdown, applies a theme to it, and generates static HTML pages that can be easily deployed anywhere" (https://vitepress.dev/guide/what-is-vitepress). **Current docs are 2.0.0-alpha.19; v1.6.4 is the latest stable 1.x** (https://vitepress.dev/guide/what-is-vitepress).
- **Static content / interactivity**: "a website generated by VitePress serves static HTML on the initial visit, but becomes a [Single Page Application](https://en.wikipedia.org/wiki/Single-page_application) (SPA) for subsequent navigation." Each Markdown page is also a Vue Single-File Component: "You can embed interactivity in your static content using Vue templating features or imported Vue components" (https://vitepress.dev/guide/what-is-vitepress). Note: the 2.0 docs list an experimental **MPA Mode** (https://vitepress.dev/guide/mpa-mode) — UNVERIFIED stability/behavior beyond its existence as a listed experimental feature.
- **Beginner simplicity**: ships a default docs theme; scripts `vitepress build docs` / `vitepress preview docs` (https://vitepress.dev/guide/deploy). Very low friction if the default docs look is acceptable.
- **Static deployment**: output at `.vitepress/dist`; build command + output directory documented for Netlify, Vercel, Cloudflare Pages, GitHub Pages, GitLab, Azure, Firebase, nginx, etc. (https://vitepress.dev/guide/deploy).
- **React/Vue**: **Vue-only** — interactivity is via Vue components and the theme is Vue (https://vitepress.dev/guide/what-is-vitepress). React components are not supported by VitePress itself.
- **Fit**: excellent for a Vue docs site; conflicts with the plan to migrate Slidev widgets to React, because VitePress's component model is Vue exclusively.

### Next.js (static export)

- **What it is**: a React meta-framework. "Next.js enables starting as a static site or Single-Page Application (SPA), then later optionally upgrading to use features that require a server." (https://nextjs.org/docs/app/guides/static-exports; docs version 16.3.1, last updated 2026-08-09. The old `/docs/app/building-your-application/deploying/static-exports` URL is superseded by `/docs/app/guides/static-exports`.)
- **Static content / interactivity**: with `output: 'export'`, "when running `next build`, Next.js generates an HTML file per route"; Server Components run at build time into static HTML; Client Components hydrate for interactivity (https://nextjs.org/docs/app/guides/static-exports).
- **Beginner simplicity**: a full-stack framework — App Router, Server/Client Components, RSC payloads. For static export, "Features that require a Node.js server … are **not** supported": dynamic routes without `generateStaticParams`, request-dependent Route Handlers, cookies, rewrites, redirects, headers, proxy, Incremental Static Regeneration, default image optimization, draft mode, Server Actions, intercepting routes (https://nextjs.org/docs/app/guides/static-exports). Real concept overhead for a beginner on an 8-page site.
- **Static deployment**: "With a static export, Next.js can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets"; output goes to the `out` folder; a GitHub Pages template is provided (https://nextjs.org/docs/app/guides/static-exports).
- **React/Vue**: React-only.
- **Fit**: possible but heavier than the problem needs; static export excludes many framework features this site would never use, and it adds React-specific conceptual surface for a beginner audience.

### Eleventy (11ty)

- **What it is**: a static site generator. Templates (Markdown, HTML, Liquid, Nunjucks, JS, WebC, etc.) are transformed into pages; "Your output folder (`_site`) now contains all of the statically built files for your new web site. You can upload this folder to any web host!" (https://www.11ty.dev/docs/). Current stable **v3.1.6** (requires Node 18+; v4 is in pre-release alpha) (https://www.11ty.dev/docs/).
- **Static content / interactivity**: zero-JS-by-default SSG. Client-side interactivity is possible via its official `<is-land>` plugin for hydration (https://www.11ty.dev/docs/plugins/is-land/) and WebC for components, but wiring a React/Vue build for widgets is a manual step — Eleventy has no first-class React/Vue component framework with islands-style hydration in its core docs.
- **Beginner simplicity**: minimal — `npm install @11ty/eleventy`, `npx @11ty/eleventy`, `--serve` gives a hot-reloading dev server (https://www.11ty.dev/docs/). Simple, but you assemble CSS/JS asset tooling yourself.
- **Static deployment**: "You can upload this folder to any web host"; a Deployment & Hosting doc section exists (https://www.11ty.dev/docs/, https://www.11ty.dev/docs/deployment/).
- **React/Vue**: no first-class React/Vue component story in core docs (WebC is web-components based; https://www.11ty.dev/docs/). Migrated React widgets would need an extra bundling setup.
- **Fit**: a great plain SSG for pure content, but the interactive React/Vue widgets and the Slidev component-sharing goal need hand-built tooling on top.

### Slidev (context: the existing deck)

- Slidev is a Markdown-based, Vue-powered presentation tool **built on Vite** ("thanks to [Vite's HMR feature](https://vitejs.dev/guide/features.html#hot-module-replacement)" and "Slidev is built on top of Vite"; current docs v52.19.1; https://sli.dev/guide/why). It can also export to a single-page application (SPA) (https://sli.dev/guide/why).
- Custom components are Vue files: "One of the most powerful features of Slidev is the ability to use Vue components directly in your slides"; "To create a custom component, simply create a new Vue file in the `components` directory" (https://sli.dev/guide/component). The repo's `pwm-presentation/components/*.vue` matches this.
- **React in Slidev**: core docs do **not** document React components — the Components guide and Why-Slidev feature list are Vue-only (https://sli.dev/guide/component, https://sli.dev/guide/why). React usage is possible only through the **community** addon `slidev-addon-react` (mounts React components via `react-dom/client`; https://github.com/Ygilany/slidev-addon-react), which is listed among community addons in Slidev's official Addon Gallery (https://sli.dev/resources/addon-gallery) — it was added to the official docs' community-plugins list in PR #2414 on 2026-01-06 (https://github.com/slidevjs/slidev/commit/ba0f5ef83178114eb4249659984cbff3dee168cf). **So: "Slidev natively/first-class supports React components" remains UNVERIFIED — no primary source documents it; only a community addon path exists.**
- Consequence for the audit: widgets currently exist as Vue components inside a Vite-based deck. Sharing them with the site means either (a) keeping them Vue and embedding in a Vue-capable site (Vite, Astro, VitePress), or (b) migrating them to React (as README proposes) and embedding in a React-capable site (Vite, Astro, Next.js) — Slidev itself will continue to consume them only as Vue.

### webpack (dismissed)

- A bundler with a manual config file (`webpack.config.js`, entry/output) and no site-generation, content, or hydration story (https://webpack.js.org/). Not relevant to a static lessons site; kept only as a baseline/backup for migrating existing webpack projects.

### Parcel (dismissed)

- "The zero configuration build tool for the web": dev server, hot reloading (incl. React Fast Refresh), automatic production optimization (https://parceljs.org/). A bundler, not an SSG — no per-page static generation or islands/hydration model. React's docs list it alongside Vite as a from-scratch React build tool (https://react.dev/learn/start-a-new-react-project). Zero-config appeal, but for an 8-lesson content site it buys less than Astro and gives no content structure.

## 6. Findings — rendering models

### SPA (Single-Page Application)

- **What it is**: one HTML shell; the browser downloads a JS bundle that renders and swaps content client-side. React's docs treat CSR/SPA as one deployment mode of the frameworks it recommends (https://react.dev/learn/start-a-new-react-project).
- **Trade-offs**: Astro's docs call out that "SPAs … suffer from page-load performance problems due to heavy client-side JavaScript usage" and "lack the native ability to selectively and strategically hydrate, making them a heavy-handed choice for most projects" (https://docs.astro.build/en/concepts/islands/). Content is not present in the initial HTML, which hurts first paint and requires JS to show content.
- **Deployability**: can be hosted statically: frameworks "support client-side rendering (CSR), single-page apps (SPA), and static-site generation (SSG). These apps can be deployed to a CDN or static hosting service without a server" (https://react.dev/learn/start-a-new-react-project). But the whole site then depends on client JS — the worst fit for a content/lesson site.

### SSR (Server-Side Rendering)

- **What it is**: HTML rendered per request on a server (runtime) before being sent to the client.
- **Trade-offs**: requires a running server (Node/edge/serverless) — exactly what the audit wants to avoid. Astro frames its alternative as "server-first": render as much as possible at build time, "leverages server rendering over client-side rendering in the browser as much as possible", opting in to client rendering "only if, and exactly as, necessary" (https://docs.astro.build/en/concepts/why-astro/). Vite likewise distinguishes SSR (a Node-runtime feature) from plain static deployment (https://vite.dev/guide/static-deploy).
- **Deployability**: needs a host that runs the server, not pure static hosting. Not needed for this site.

### SSG (Static Site Generation)

- **What it is**: pages rendered to HTML once at **build time** and shipped as plain files. VitePress: "takes your source content written in Markdown, applies a theme to it, and generates static HTML pages that can be easily deployed anywhere" (https://vitepress.dev/guide/what-is-vitepress). Next.js static export: "Next.js generates an HTML file per route … it can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets" (https://nextjs.org/docs/app/guides/static-exports). React docs: SSG apps "can be deployed to a CDN or static hosting service without a server" (https://react.dev/learn/start-a-new-react-project).
- **Trade-offs**: best SEO and first paint (content is in the initial HTML), zero server requirement, cheapest hosting, and — crucially for this site — interactivity can be added **selectively** via hydration/islands: "render HTML pages on the server, and inject placeholders or slots around highly dynamic regions … that can then be 'hydrated' on the client into small self-contained widgets" (Jason Miller's islands description quoted in https://docs.astro.build/en/concepts/islands/).
- **Fit**: exactly matches "mostly static HTML lessons + a few interactive widgets." No server, deployable to GitHub Pages/Netlify/Vercel as a plain folder, SEO-friendly content pages, and the widgets hydrate on demand.

## 7. Comparison table

| Option | What it is | Static content + interactive widgets | Beginner simplicity | Static deploy (host-agnostic) | React / Vue |
|---|---|---|---|---|---|
| **Vite (plain MPA)** | Bundler + dev server (Rolldown since v8) | Multi-page `.html` entry points; widgets as React/Vue/vanilla apps; all nav/templating manual | Very low (scaffold templates, 3 scripts) | `dist`, official guides for GH Pages/Netlify/Vercel/etc. | Both (first-class) |
| **Rspack** | Bundler (webpack-compatible, Rust) | Bundling only; no content/hydration story; Rspress (MDX/React docs SSG) in Rstack | Higher; built for webpack migration/perf | Possible but no first-party site-deploy story | Both (framework-agnostic) |
| **Astro** | Content-first web framework on Vite 8/Rolldown (SSG) | Static HTML by default; `client:*` directives hydrate only the widgets (islands); Markdown/content collections | Very low ("HTML superset", opt-in complexity) | `dist`; ~30 official guides incl. GH Pages/Netlify/Vercel | Both (official integrations), even mixed on one page |
| **VitePress** | Vue SSG for content/docs (2.0 alpha; v1.6.4 stable) | Markdown→static HTML; becomes SPA after load; interactivity via **Vue** components in Markdown | Low (default docs theme) | `.vitepress/dist`; Netlify/Vercel/GH Pages guides | **Vue only** |
| **Next.js (static export)** | React meta-framework (SSG via `output: 'export'`) | HTML per route; RSC at build; Client Components hydrate; many server features unsupported | Higher (App Router/RSC concepts; server features disabled) | `out/`; any static host; GH Pages template | **React only** |
| **Eleventy (11ty)** | Plain SSG (v3.1.6 stable) | Zero-JS static output; `<is-land>` for hydration; React/Vue wiring is manual | Very low (one CLI) | `_site`; upload to any host | No first-class React/Vue components |
| webpack (dismissed) | Bundler (config file) | Bundling only; no content/hydration story | Higher; manual config | Manual | Both via loaders |
| Parcel (dismissed) | Zero-config bundler | Bundling only; no SSG/islands | Low (zero config) | Build output, manual | Both (React Fast Refresh, Vue HMR) |

## 8. Final recommendation

> **Winner — Build Tool: Astro** (a static-site framework built on Vite; currently v7.x, Node 22+).
>
> **Winner — Rendering Model: SSG (static site generation) with selective hydration (islands).**
>
> **Framework: React** — used only for the interactive islands (simulators + quizzes), not for the static content.

Last verified 2026-08-19; unchanged from the previous session — the refreshed evidence still points here.

Reasoning, tied to the audit needs (concise):

1. **Content + widgets is Astro's exact model.** ~8 static lesson pages + a few widgets: Astro renders lessons to static HTML by default (zero JS) and hydrates only marked widgets via `client:*` — "the majority of your website is converted to fast, static HTML and JavaScript is only loaded for the individual components that need it" (https://docs.astro.build/en/concepts/islands/).
2. **Beginner simplicity is an explicit Astro goal.** "The `.astro` UI language is a superset of HTML" and "You can build a 'Hello World' example website in Astro with just HTML and CSS" (https://docs.astro.build/en/concepts/why-astro/) — simpler than Next.js static export, which disables most of its own server features (https://nextjs.org/docs/app/guides/static-exports).
3. **No server, trivially deployable.** Prerendered `dist/` output with official GitHub Pages (`withastro/action`), Netlify, and Vercel guides (https://docs.astro.build/en/getting-started/, https://docs.astro.build/en/guides/deploy/github/) — matching the repo's existing static `netlify.toml`/`vercel.json` setup. SSR would add a runtime with zero benefit for this content.
4. **It keeps the React/Vue sharing option open.** Astro has official React and Vue integrations and can render both on the same page (https://docs.astro.build/en/guides/framework-components/), so the Slidev component-sharing decision (ticket PWM-003) is not forced by the build tool — unlike VitePress (Vue-only) or Next.js (React-only).
5. **SSG is the right rendering model, period.** Content-in-HTML at build time gives best SEO and first paint with no client-JS dependency for the lessons (https://nextjs.org/docs/app/guides/static-exports; https://react.dev/learn/start-a-new-react-project). A pure SPA would put every lesson behind a client bundle for no benefit here (https://docs.astro.build/en/concepts/islands/).

Runner-ups if rejected:
- **Plain Vite MPA**: the "minimum tool" if the team insists on keeping lessons as raw HTML and hand-rolling nav — it deploys as `dist` with no framework concepts (https://vite.dev/guide/static-deploy). You forfeit Astro's Markdown/content collections and per-widget hydration.
- **VitePress**: pick if the team decides to stay 100% Vue — but it cannot consume the React-migrated widgets (https://vitepress.dev/guide/what-is-vitepress).

## 9. Architecture proposal

```
content (lessons/*.html → src/pages/**/*.astro)
        │
        ▼
reusable components (src/components/*.tsx — React islands)
        │
        ▼
Astro pages — Layout.astro shell + static prose
        │
        ▼
static build → dist/   (pure HTML/CSS/JS, no server)
        │
        ▼
GitHub Pages / Netlify / Vercel
```

- **Content lives as `.astro` pages** — valid HTML is valid Astro, so existing lessons migrate by renaming.
- **Interactivity lives in React islands** (`client:load`) — simulators and quizzes become reusable `src/components/*.tsx`, killing the per-page duplication found in the audit.
- **One shared layout** — `Layout.astro` provides the nav shell the standalone pages never had; a landing `index.astro` lists the curriculum.
- **One shared stylesheet** — `assets/style.css` moves into the site's global styles once.
- **Deployment** — `dist/` is plain static output; keep the existing Netlify/Vercel config style (publish `dist`).

## 10. Prototype findings

A working prototype lives at `prototype/` in this repo. It proves the architecture; it is not a migration of the site.

- **Stack:** Astro + `@astrojs/react` + React 19 (islands). Requires Node 22+ (a `.nvmrc` is included).
- **Contents:** reusable `Layout.astro`; `PwmSimulator.tsx` (React port of the lesson-0001 canvas/SVG simulator); reusable `Quiz.tsx`; pages `index.astro` (curriculum), `lessons/pwm-basics.astro`, `lessons/control-strategies.astro`, `reference/cheat-sheet.astro`.
- **Verified outputs (built in this repo, 2026-08-19):**
  - `npm run build` → 4 static pages in **1.9 s** (`astro build`, output: static).
  - Lesson prose is present in the raw HTML — reading a lesson requires **no JavaScript**.
  - Widget scripts are code-split per island (`PwmSimulator.*.js`, `Quiz.*.js`) and hydrate only where mounted.
  - `npm run preview` serves every route correctly.

Run it:
```bash
cd prototype
npm install
npm run dev        # dev server
npm run build      # production build → dist/
npm run preview    # serve the production build
```

## 11. Migration considerations

The rebuild is incremental; the existing content is the asset, not the liability.

1. Scaffold the Astro site; copy `assets/style.css` in as the global stylesheet.
2. Copy `lessons/*.html` → `src/pages/lessons/*.astro` (valid HTML passes through unchanged) and wrap in `Layout.astro`.
3. Extract widgets one at a time into `src/components/*.tsx` islands; leave the static prose where it is.
4. Add `index.astro` (curriculum) and fix footer nav — replace the raw `.md` links with real routes and add prev/next across all 8 lessons.
5. Keep `reference/pwm-basics.html` as a reference page in the same layout.
6. Deploy `dist/` with the existing Netlify/Vercel setup (point `publish` at the site folder).

The Slidev deck (ticket PWM-003) is a separate migration: Astro supports both React and Vue islands, so the deck's Vue components could be embedded in the site as-is, or ported to React for a single shared component library.

## 12. Risks & tradeoffs

Honest assessment of what is given up or at risk:

- **A new, young major version.** Astro 7 (June 2026) brings a Rust compiler and Vite 8/Rolldown, and requires Node 22+. The prototype pins Astro 6.0.x (see `prototype/package.json`); pin versions before production and re-test on upgrade.
- **Framework concepts for beginners.** Astro + React islands is more to learn than raw HTML. Astro's "HTML superset" claim and `npm create astro@latest` scaffold mitigate this, but it is a real cost.
- **Islands still ship JS.** A page with a simulator loads that widget's script. That is the point (zero JS for prose), but it is not a zero-JS site.
- **React vs Vue is not decided here.** Slidev's core remains Vue-consumption-only (React there is a community-addon path — see §5). This ticket fixes the build tool and rendering model; the component-sharing decision is ticket PWM-003.
- **Vendor-reported performance.** Build-speed claims (Vite 8, Astro 7, Rspack) are the vendors' own; none were used to choose the winner.
- **Simplest alternative forgone.** Plain Vite + vanilla-JS widgets would be the minimum-tooling option, at the cost of content structure, per-widget hydration, and the shared-component model the README asks for.

## 13. Sources (all primary; fetched 2026-08-19)

- Vite — Getting Started (v8.2.1): https://vite.dev/guide/
- Vite — Deploying a Static Site: https://vite.dev/guide/static-deploy
- Vite — Vite 8 release announcement: https://vite.dev/blog/announcing-vite8
- Vite — Vite 8.1 release announcement: https://vite.dev/blog/announcing-vite8-1
- Rspack — landing / index: https://rspack.dev/
- Rspress — landing / index: https://rspress.dev/
- Astro — Getting Started: https://docs.astro.build/en/getting-started/
- Astro — Why Astro?: https://docs.astro.build/en/concepts/why-astro/
- Astro — Islands architecture: https://docs.astro.build/en/concepts/islands/
- Astro — Front-end frameworks (official integrations): https://docs.astro.build/en/guides/framework-components/
- Astro — Deploy to GitHub Pages: https://docs.astro.build/en/guides/deploy/github/
- Astro — Upgrade Astro (current version): https://docs.astro.build/en/upgrade-astro/
- Astro — Upgrade to v7 guide: https://docs.astro.build/en/guides/upgrade-to/v7/
- Astro — Astro 7.0 release post: https://astro.build/blog/astro-7/
- Astro — Astro 6.0 release post (Node floor): https://astro.build/blog/astro-6/
- VitePress — What is VitePress?: https://vitepress.dev/guide/what-is-vitepress
- VitePress — Deploy: https://vitepress.dev/guide/deploy
- VitePress — MPA Mode (experimental): https://vitepress.dev/guide/mpa-mode
- Next.js — Static Exports (v16.3.1 docs): https://nextjs.org/docs/app/guides/static-exports
- React — Creating a React App (frameworks/CSR/SPA/SSG guidance): https://react.dev/learn/start-a-new-react-project
- Eleventy — Getting Started (v3.1.6): https://www.11ty.dev/docs/
- Eleventy — Deployment & Hosting: https://www.11ty.dev/docs/deployment/
- Eleventy — `<is-land>` plugin: https://www.11ty.dev/docs/plugins/is-land/
- webpack — landing: https://webpack.js.org/
- Parcel — landing: https://parceljs.org/
- Slidev — Why Slidev (v52.19.1): https://sli.dev/guide/why
- Slidev — Components in Slides: https://sli.dev/guide/component
- Slidev — Addon Gallery: https://sli.dev/resources/addon-gallery
- Slidev — docs commit listing the React addon as a community plugin (PR #2414): https://github.com/slidevjs/slidev/commit/ba0f5ef83178114eb4249659984cbff3dee168cf
- `slidev-addon-react` (community addon, not first-party): https://github.com/Ygilany/slidev-addon-react
- Repo context: `README.md`, `NOTES.md`, `lessons/*.html`, `pwm-presentation/` (`package.json`, `netlify.toml`, `vercel.json`, `components/*.vue`)

### UNVERIFIED items (no primary source found as of 2026-08-19)

- **Slidev natively/first-class supports React components** — no primary (first-party) source documents this; only the community addon `slidev-addon-react`, listed in Slidev's official Addon Gallery.
- **VitePress MPA Mode stability/behavior** — only its existence as an experimental feature in the 2.0 docs is verified.
- All performance numbers are vendor-reported, not independently verified.