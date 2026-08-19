# Research: Build tooling & rendering model for the PWM website

## 1. Question

Which build setup should the PWM website use?

Compare **bundler/build tools**: Vite (vitejs.dev), Rspack (rspack.dev), plus the modern options actually relevant to a static content site with interactive widgets: Astro (astro.build — note it uses Vite under the hood), VitePress, Next.js (static export), Eleventy (11ty.dev), and plain Vite multi-page build.

Compare **rendering models**: SPA vs SSR vs SSG (static site generation).

Context: ~8 static HTML electronics lessons + interactive simulator widgets (SVG/canvas/JS). Build must be SIMPLE for beginners and EASY to deploy (Netlify/Vercel/GitHub Pages). There is a separate Slidev (Vue-based) deck whose components may be migrated to React to share with the site.

## 2. Method

Research-only; no application code written. All claims below were read directly from first-party official documentation (primary sources), fetched during this session. No blog posts, comparison articles, or third-party write-ups were used.

Primary sources read:

- Vite: Getting Started — https://vite.dev/guide/
- Vite: Deploying a Static Site — https://vite.dev/guide/static-deploy
- Rspack: landing/introduction — https://rspack.dev/ (index + `/guide/start/introduction`)
- Astro: Getting Started — https://docs.astro.build/en/getting-started/
- Astro: Why Astro? — https://docs.astro.build/en/concepts/why-astro/
- Astro: Islands architecture — https://docs.astro.build/en/concepts/islands/
- Astro: Deploy to GitHub Pages — https://docs.astro.build/en/guides/deploy/github/
- VitePress: What is VitePress — https://vitepress.dev/guide/what-is-vitepress
- VitePress: Deploy — https://vitepress.dev/guide/deploy
- Next.js: Static Exports — https://nextjs.org/docs/app/building-your-application/deploying/static-exports
- Eleventy: Getting Started — https://www.11ty.dev/docs/
- React: Creating a React App / frameworks guidance — https://react.dev/learn/start-a-new-react-project
- Slidev: Why Slidev — https://sli.dev/guide/why
- Slidev: Components in Slides — https://sli.dev/guide/component
- Slidev: Customizations — https://sli.dev/custom/

Repo context inspected (not a web source): `README.md`, `MISSION.md`, `RESOURCES.md`, `lessons/*.html`, `pwm-presentation/` (`package.json`, `netlify.toml`, `vercel.json`, `components/*.vue`).

## 3. Findings — build tools

### Vite (plain, multi-page build)

- **What it is**: a build tool (dev server + production bundler), not a site generator or meta-framework. "Vite ... is a build tool ... A dev server ... and a build command that bundles your code ... pre-configured to output highly optimized static assets for production." (https://vite.dev/guide/)
- **Static content / interactivity**: Vite treats `index.html` as source and "also supports multi-page apps with multiple `.html` entry points" (https://vite.dev/guide/). Interactive widgets are plain React/Vue apps (or vanilla JS) mounted on each page; navigation, lesson list, and Markdown/HTML templating are hand-rolled. There is no built-in SSG/hydration model.
- **Beginner simplicity**: `npm create vite@latest` scaffolds `vanilla`, `react`, `vue` templates; default scripts are `dev`, `build`, `preview` (https://vite.dev/guide/). Zero-config for a single page.
- **Static deployment**: "the build output will be placed at `dist`. You may deploy this `dist` folder to any of your preferred platforms." Official step-by-step guides for GitHub Pages, GitLab Pages, Netlify, Vercel, Cloudflare Pages, Firebase, Azure, Render (https://vite.dev/guide/static-deploy).
- **React/Vue**: yes — first-class templates and plugins (`react`, `vue` create-vite presets, https://vite.dev/guide/).
- **Fit**: the simplest possible "static page generated website"; but it is a bundler, so all site structure (nav, lesson pages, widget mounting, asset pipeline for 8 HTML files) is manual.

### Rspack

- **What it is**: a bundler. "Rspack — Fast Rust-based bundler for the web. Seamlessly replace webpack with modernized webpack API." Framework-agnostic; webpack-compatible plugin/loader ecosystem (https://rspack.dev/).
- **Static content / interactivity**: bundling only. No site generator, no Markdown pipeline, no hydration model of its own. The Rstack family includes **Rspress**, "an Rsbuild-based static site generator for creating documentation sites" (https://rspack.dev/), which is the Rstack-native analogue of VitePress but is docs-oriented and much younger.
- **Beginner simplicity**: aimed at webpack-scale performance and migration; not the beginner-oriented path. Claims benchmarks vs Vite/webpack (https://rspack.dev/).
- **Static deployment**: outputs a build you can host, but there is no first-party "deploy your site" story equivalent to Vite/Astro; you assemble the site tooling yourself.
- **React/Vue**: yes, framework-agnostic (https://rspack.dev/).
- **Fit**: a fast webpack replacement, but it brings nothing specific to a content site and adds concepts for beginners. Not a candidate for a static lessons site.

### Astro

- **What it is**: "the web framework for building **content-driven websites**" — an all-in-one web framework that is **built on Vite** (its install/bundling layer) with islands architecture and content collections (https://docs.astro.build/en/getting-started/, https://docs.astro.build/en/concepts/why-astro/).
- **Static content / interactivity**: islands architecture: "rendering the majority of your page to fast, static HTML with smaller 'islands' of JavaScript added when interactivity or personalization is needed." By default every UI component renders to HTML/CSS only, "stripping out all client-side JavaScript automatically"; adding a `client:*` directive (e.g. `client:load`, `client:visible`) hydrates just that widget (https://docs.astro.build/en/concepts/islands/).
- **Beginner simplicity**: "**Astro's goal is to be accessible to every web developer** ... The `.astro` UI language is a superset of HTML: any valid HTML is valid Astro templating syntax! ... **opt in to complexity.** You can build a 'Hello World' example website in Astro with just HTML and CSS." Scaffold via `npm create astro@latest` (https://docs.astro.build/en/concepts/why-astro/, https://docs.astro.build/en/getting-started/).
- **Static deployment**: static (prerendered) output hosted "anywhere"; official deployment guides for GitHub Pages, Netlify, Vercel, and ~30 other hosts (https://docs.astro.build/en/getting-started/). GitHub Pages via the official `withastro/action` (https://docs.astro.build/en/guides/deploy/github/).
- **React/Vue**: UI-agnostic — "Supports React, Preact, Svelte, Vue, Solid, HTMX, web components, and more" (https://docs.astro.build/en/concepts/why-astro/); "Astro supports multiple UI frameworks ... you can even mix several frameworks on each page" (https://docs.astro.build/en/concepts/islands/).
- **Fit**: directly matches the audit: static lessons + a few interactive widgets, deployable as pure static files, with first-class React and Vue support for the Slidev component-sharing goal.

### VitePress

- **What it is**: "a Static Site Generator (SSG) designed for building fast, content-centric websites." Takes Markdown, applies a theme, generates static HTML "that can be easily deployed anywhere" (https://vitepress.dev/guide/what-is-vitepress).
- **Static content / interactivity**: "serves static HTML on the initial visit, but becomes a Single Page Application (SPA) for subsequent navigation" (hydration). Each Markdown page is also a Vue Single-File Component: "You can embed interactivity in your static content using Vue templating features or imported Vue components" (https://vitepress.dev/guide/what-is-vitepress).
- **Beginner simplicity**: ships a default docs theme; build command `vitepress build docs`; dev server + preview (https://vitepress.dev/guide/deploy). Very low friction if the default docs look is acceptable.
- **Static deployment**: output at `.vitepress/dist`; build command + output directory configs documented for Netlify, Vercel, Cloudflare Pages, GitHub Pages, GitLab, Azure, Firebase, nginx, etc. (https://vitepress.dev/guide/deploy).
- **React/Vue**: **Vue-only** — interactivity is via Vue components and the theme is Vue (https://vitepress.dev/guide/what-is-vitepress). React components are not supported by VitePress itself.
- **Fit**: excellent for a Vue-based docs site; conflicts with the plan to migrate Slidev widgets to React, because VitePress's component model is Vue exclusively.

### Next.js (static export)

- **What it is**: a React meta-framework. "Next.js enables starting as a static site or Single-Page Application (SPA), then later optionally upgrading to use features that require a server." (https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
- **Static content / interactivity**: with `output: 'export'`, `next build` generates "an HTML file per route" (SSG); Server Components run at build time into static HTML; Client Components hydrate for interactivity (https://nextjs.org/docs/app/building-your-application/deploying/static-exports).
- **Beginner simplicity**: a full-stack framework — App Router, Server/Client Components, RSC payloads. For a static export, "Features that require a Node.js server ... are **not** supported" and numerous server features are disabled (dynamic routes, cookies, redirects, ISR, Server Actions, etc.) (https://nextjs.org/docs/app/building-your-application/deploying/static-exports). Real concept overhead for a beginner on an 8-page site.
- **Static deployment**: "With a static export, Next.js can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets"; output goes to the `out` folder; GitHub Pages template provided (https://nextjs.org/docs/app/building-your-application/deploying/static-exports).
- **React/Vue**: React-only (it is a React framework; https://react.dev/learn/start-a-new-react-project lists Next.js as its recommended full-stack React framework).
- **Fit**: possible, but heavier than the problem needs; static export excludes many framework features you would never use here, and it adds React-specific conceptual surface for a beginner audience.

### Eleventy (11ty)

- **What it is**: a static site generator. Eleventy transforms content templates (Markdown, HTML, Liquid, Nunjucks, JavaScript, WebC, etc.) into pages; "Your output folder (`_site`) now contains all of the statically built files ... You can upload this folder to any web host!" (https://www.11ty.dev/docs/).
- **Static content / interactivity**: zero-JS-by-default SSG. Client-side interactivity is possible via its `<is-land>` plugin for hydration and WebC for components, but wiring a React/Vue build for widgets is a manual step — Eleventy is not a React/Vue component framework. (Plugin listing at https://www.11ty.dev/docs/, incl. `<is-land>`; framework integration is not first-class in the core docs.)
- **Beginner simplicity**: minimal — `npm install @11ty/eleventy`, run `npx @11ty/eleventy`, `--serve` gives a hot-reloading dev server (https://www.11ty.dev/docs/). Simple, but you assemble CSS/JS asset tooling yourself.
- **Static deployment**: "You can upload this folder to any web host"; deployment/hosting docs exist (https://www.11ty.dev/docs/).
- **React/Vue**: no first-class React/Vue component story in core docs (WebC is web-components based; https://www.11ty.dev/docs/). Migrated React widgets would need an extra bundling setup.
- **Fit**: great plain SSG for pure content, but the interactive React/Vue widgets and the Slidev component-sharing goal need hand-built tooling on top.

### Slidev (context: the existing deck)

- Slidev is a Markdown-based, Vue-powered presentation tool **built on Vite** ("thanks to Vite's HMR feature"), and "You can write Vue components and use them in your slides" (https://sli.dev/guide/why).
- Custom components are Vue files: "To create a custom component, simply create a new Vue file in the `components` directory" (https://sli.dev/guide/component). The repo's `pwm-presentation/components/*.vue` matches this.
- **React in Slidev**: not documented. The component docs describe only Vue components; no first-party React component support appears in the docs read. *(Claim "Slidev natively supports React components": unverified — no primary source found. The primary docs only document Vue components.)*
- Consequence for the audit: widgets currently exist as Vue components inside a Vite-based deck. Sharing them with the site means either (a) keeping them Vue and embedding in a Vue-capable site (Vite, Astro, VitePress), or (b) migrating them to React (as README proposes) and embedding in a React-capable site (Vite, Astro, Next.js) — Slidev itself will continue to consume them only as Vue.

## 4. Findings — rendering models

### SPA (Single-Page Application)

- **What it is**: one HTML shell; the browser downloads a JS bundle that renders and swaps content client-side (React docs glossary links: CSR/SPA, https://react.dev/learn/start-a-new-react-project).
- **Trade-offs**: Astro's docs call out that "SPAs ... suffer from page-load performance problems due to heavy client-side JavaScript usage" and "lack the native ability to selectively and strategically hydrate, making them a heavy-handed choice for most projects" (https://docs.astro.build/en/concepts/islands/). Content is not present in the initial HTML, which hurts first paint and requires JS to show content; a rewrite/redirect rule is needed on static hosts.
- **Deployability**: can be hosted statically on a CDN/static host (https://react.dev/learn/start-a-new-react-project: frameworks "support client-side rendering (CSR), single-page apps (SPA), and static-site generation (SSG). These apps can be deployed to a CDN or static hosting service without a server"). But the whole site then depends on client JS — the worst fit for a content/lesson site.

### SSR (Server-Side Rendering)

- **What it is**: HTML is rendered per request on a server (per-request, runtime) before being sent to the client.
- **Trade-offs**: requires a running server (Node/edge/serverless) — this is exactly what the audit wants to avoid ("easy to deploy anywhere" as static files). Astro frames its alternative as "server-first": render as much as possible at build time, "server-rendering over client-side rendering ... as much as possible," opting into client rendering "only if, and exactly as, necessary" (https://docs.astro.build/en/concepts/why-astro/). Vite similarly distinguishes SSR (a Node runtime feature) from plain static deployment (https://vite.dev/guide/static-deploy).
- **Deployability**: needs a host that runs the server (not pure static hosting). Not needed for this site.

### SSG (Static Site Generation)

- **What it is**: pages are rendered to HTML once at **build time** and shipped as plain files. VitePress: "takes your source content written in Markdown, applies a theme to it, and generates static HTML pages that can be easily deployed anywhere" (https://vitepress.dev/guide/what-is-vitepress). Next.js static export: "Next.js generates an HTML file per route ... it can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets" (https://nextjs.org/docs/app/building-your-application/deploying/static-exports). React docs: SSG apps "can be deployed to a CDN or static hosting service without a server" (https://react.dev/learn/start-a-new-react-project).
- **Trade-offs**: best SEO and first paint (content is in the initial HTML), zero server requirement, cheapest hosting, and — crucially for this site — interactivity can be added **selectively** via hydration: "render HTML pages on the server, and inject placeholders or slots around highly dynamic regions ... 'hydrated' on the client into small self-contained widgets" (islands, https://docs.astro.build/en/concepts/islands/).
- **Fit**: exactly matches "mostly static HTML lessons + a few interactive widgets." No server, deployable to GitHub Pages/Netlify/Vercel as a plain folder, SEO-friendly content pages, and the widgets hydrate on demand.

## 5. Comparison table

| Option | What it is | Static content + interactive widgets | Beginner simplicity | Static deploy (host-agnostic) | React / Vue |
|---|---|---|---|---|---|
| **Vite (plain MPA)** | Bundler + dev server | Multi-page `.html` entry points; widgets as React/Vue/vanilla apps; all nav/templating manual | Very low (scaffold templates, 3 scripts) | `dist`, official guides for GH Pages/Netlify/Vercel | Both (first-class) |
| **Rspack** | Bundler (webpack-compatible) | Bundling only; no content/hydration story; Rspress (docs SSG) exists in Rstack | Higher; built for webpack migration/perf | Possible but no first-party site-deploy story | Both (framework-agnostic) |
| **Astro** | Content-first web framework on Vite (SSG) | Static HTML by default; `client:*` directives hydrate only the widgets (islands); Markdown/content collections | Very low ("HTML superset", opt-in complexity) | `dist`; official GH Pages/Netlify/Vercel guides | Both, even mixed on one page |
| **VitePress** | Vue SSG for content/docs | Markdown→static HTML; becomes SPA after load; interactivity via **Vue** components in Markdown | Low (default docs theme) | `.vitepress/dist`; Netlify/Vercel/GH Pages guides | **Vue only** |
| **Next.js (static export)** | React meta-framework (SSG via `output: 'export'`) | HTML per route; RSC at build; Client Components hydrate; many server features unsupported | Higher (App Router/RSC concepts; server features disabled) | `out/`; any static host; GH Pages template | **React only** |
| **Eleventy (11ty)** | Plain SSG | Zero-JS static output; `<is-land>` for hydration; React/Vue wiring is manual | Very low (one CLI) | `_site`; upload to any host | No first-class React/Vue components |

## 6. Recommendation

**Winner — build tool: Astro** (an SSG built on Vite).
**Winner — rendering model: SSG with selective hydration (islands).**

Reasoning, tied to the audit needs:

1. **Content + widgets is Astro's exact model.** The site is ~8 static lesson pages with a few interactive simulator widgets. Astro renders the lessons to static HTML by default (zero JS) and hydrates only the widgets you mark with a `client:*` directive — "the majority of your website is converted to fast, static HTML and JavaScript is only loaded for the individual components that need it" (https://docs.astro.build/en/concepts/islands/).
2. **Beginner simplicity is an explicit Astro goal.** "You don't need to be an expert to build something with Astro" and "you can build a 'Hello World' example website in Astro with just HTML and CSS," with `npm create astro@latest` scaffolding (https://docs.astro.build/en/concepts/why-astro/). This beats Next.js static export, which drags in App Router/RSC complexity while disabling most server features (https://nextjs.org/docs/app/building-your-application/deploying/static-exports).
3. **Trivially deployable anywhere as static files.** Astro's default prerendered build lands in `dist` with official, copy-paste guides for GitHub Pages (`withastro/action`), Netlify, and Vercel (https://docs.astro.build/en/getting-started/, https://docs.astro.build/en/guides/deploy/github/). No server, matching the repo's existing static `netlify.toml`/`vercel.json` setup and the README's "static page generated website" option.
4. **It resolves the Slidev component-sharing tension.** Astro is UI-agnostic and supports React *and* Vue, even on the same page (https://docs.astro.build/en/concepts/islands/). So whether the team migrates the existing Vue widgets to React (per README) or keeps them Vue, Astro embeds them as islands without a rewrite — unlike VitePress (Vue-only, https://vitepress.dev/guide/what-is-vitepress) or Next.js (React-only, https://nextjs.org/docs/).
5. **SSG is the right rendering model, period.** Content-in-HTML at build time gives best SEO and first paint with no server and no client-JS dependency for the lessons (https://nextjs.org/docs/app/building-your-application/deploying/static-exports; https://react.dev/learn/start-a-new-react-project). SSR is unnecessary (nothing needs per-request HTML), and a pure SPA would put every lesson behind a client bundle for no benefit here (https://docs.astro.build/en/concepts/islands/).

Runner-ups if rejected:
- **Plain Vite MPA**: the "minimum tool" if the team insists on keeping lessons as raw HTML and hand-rolling nav — it deploys as `dist` with no framework concepts (https://vite.dev/guide/static-deploy). You forfeit Astro's Markdown/content collections and per-widget hydration.
- **VitePress**: pick if the team decides to stay 100% Vue — but it cannot consume the React-migrated widgets (https://vitepress.dev/guide/what-is-vitepress).

## 7. Sources (all primary)

- Vite — Getting Started: https://vite.dev/guide/
- Vite — Deploying a Static Site: https://vite.dev/guide/static-deploy
- Rspack — Introduction / landing: https://rspack.dev/ (index; `/guide/start/introduction`; Rstack family incl. Rspress)
- Astro — Getting Started: https://docs.astro.build/en/getting-started/
- Astro — Why Astro?: https://docs.astro.build/en/concepts/why-astro/
- Astro — Islands architecture: https://docs.astro.build/en/concepts/islands/
- Astro — Deploy to GitHub Pages: https://docs.astro.build/en/guides/deploy/github/
- VitePress — What is VitePress?: https://vitepress.dev/guide/what-is-vitepress
- VitePress — Deploy: https://vitepress.dev/guide/deploy
- Next.js — Static Exports: https://nextjs.org/docs/app/building-your-application/deploying/static-exports
- Eleventy — Getting Started: https://www.11ty.dev/docs/
- React — Creating a React App (frameworks/CSR/SPA/SSG guidance): https://react.dev/learn/start-a-new-react-project
- Slidev — Why Slidev: https://sli.dev/guide/why
- Slidev — Components in Slides: https://sli.dev/guide/component
- Slidev — Customizations: https://sli.dev/custom/
- Repo context: `README.md`, `MISSION.md`, `RESOURCES.md`, `lessons/*.html`, `pwm-presentation/` (`package.json`, `netlify.toml`, `vercel.json`, `components/*.vue`)