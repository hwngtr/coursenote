# Elective 2 — Robotics

Interactive companion reader for Elective 2 (Autonomous Mobile Robots and
Collective Robotics) at VGU, published at https://elec2.hwngtr.dev.

Sixteen lectures are re-authored as Distill-style reports with hand-drawn
interactive figures. Every figure is drawn from scratch; no slide wording,
layout, or images are reused. The deck extracts the text was written against
live outside this repo (see `.gitignore`).

Built with Effect v4 + Foldkit. This repo was scaffolded from the Distill
Effect Kit; the kit itself lives elsewhere and is not edited for this site.

## Commands

```bash
npm ci              # fresh install (node_modules is never committed)
npm run dev         # Vite dev server; ?data=worst|empty|one loads dev fixtures
npm run typecheck   # tsc --noEmit
npm run build       # production bundle in dist/
npm run preview     # serve the production bundle locally
npm run build:vault # single-file self-contained bundle via tools/inline-dist.mjs
```

## Deploy

```bash
npm run build
npx wrangler deploy   # Worker: elective2-robotics, custom domain elec2.hwngtr.dev
```

Cache rules live in `public/_headers` (HTML revalidates; hashed assets are
immutable).

## Layout

- `src/content/` — the 16 lectures (`01-amr-*` … `16-cr-*`) plus `about.ts`
- `src/figures/` — canvas kernel, host (narration, controls, ambient loop),
  archetypes, plate helpers, and one figure file per lecture
- `src/view.ts`, `src/main.ts`, `src/entry.ts` — Foldkit app, masthead,
  contents sidebar toggle, scrollspy, note collapse
- `public/fonts/` — locally hosted fonts (no external requests)
- `public/design/` — design picker prototypes, deployed as static pages
- `tools/inline-dist.mjs` — single-file vault build

## Local-only (git-ignored, never committed)

`paper/` (lecture deck extracts), `plans/`, `design/` (repo root lab),
`docs/`, `dist/`, `.site-check/`, `.wrangler/`, `node_modules/`.

## Notes

- Dark theme only, by design. There is no light mode and no theme toggle.
- The contents sidebar is off by default; its toggle (masthead button or the
  floating tab) pushes and re-centres the page instead of overlaying it.
- Figure text is fit-guarded at the plate layer: no label can draw outside
  its canvas at any parameter value or viewport width. A dev-only sweep
  (`?bounds=1`) verifies this across all figures.
