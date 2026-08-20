# PWM Website — Architecture Decision Presentation

A Marp deck for the next team meeting, presenting the architecture recommendation for rebuilding the PWM website.

## Build

Requires Node 22+.

```bash
npm install
npm run build      # → dist/index.html
npm run pdf        # → dist/presentation.pdf (needs a Chrome/Chromium for PDF export)
npm run dev        # live server → http://localhost:8080/slides.md
```

Open `dist/index.html` in a browser to present (or use `npm run dev` and visit `http://localhost:8080/slides.md`). The deck is a single version-controlled Markdown file (`slides.md`).

## Story

1. The question → 2. Current state → 3. What the app needs → 4. Build tool comparison → 5. Rendering comparison → 6. Decision matrix → 7. Recommended architecture → 8. Why this wins → 9. Prototype → 10. Migration → 11. Risks → 12. Final recommendation.

Recommendation: **Astro + React islands + SSG**. Full evidence in [`docs/RESEARCH-TOOLING-RENDERING.md`](../docs/RESEARCH-TOOLING-RENDERING.md).