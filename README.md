# Distill Effect Kit

Canonical, pre-verified **Distill.pub v2 + Effect v4 + Foldkit** starter for turning any scientific paper into an interactive Distill-style publication.

## Commands

```bash
npm run typecheck    # tsc --noEmit
npm run build        # production bundle in dist/
npm run build:vault  # single-file self-contained dist/index.html for ~/vault
npm run dev          # local Vite dev server (supports ?data=worst|empty|one)
```

## Creating a New Paper Site

Do not edit this canonical starter directly for a paper. Scaffold a fresh copy with:

```bash
node ~/Projects/home/skills/distill-paper-site/scripts/scaffold.mjs \
  --out ./my-paper-site \
  --name "My Paper Explained" \
  --slug my-paper-site
```

Then follow the `distill-paper-site` skill (`~/.agents/skills/distill-paper-site/SKILL.md`).
