# Elective 2 — Robotics (agent notes)

Before building or changing UI, read DESIGN.md.

## Gates before deploy

```bash
npm run typecheck
python3 ~/Projects/home/skills/distill-paper-site/scripts/check_distill_invariants.py src
npm run build
npm run check:chrome
npm run check:prose
# bounds sweep needs dist served locally, e.g.:
#   python3 -m http.server 4241 --directory dist &
#   BOUNDS_BASE_URL=http://127.0.0.1:4241 npm run check:bounds
NODE_PATH=~/node_modules node ~/Projects/home/skills/distill-paper-site/scripts/verify_site.mjs --root . --out .site-check --brand "Elective 2 — Robotics" --min-reports 16
npx wrangler deploy
```

Local-only directories (git-ignored, never commit): `paper/`, `plans/`,
`design/`, `docs/`, `dist/`, `.site-check/`, `.wrangler/`, `node_modules/`
(a symlink into the kit checkout during development).
