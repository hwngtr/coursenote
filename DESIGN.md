# Design Rules — Distill Effect Kit (Study C Reconciled)

Source of truth: `~/Projects/home/taste/distill-synthesis/COMPARISON.md` and `src/styles.css`.

## Core Invariants
- **Dark Only (Institute Black):** `#000000` ground, sticky opaque masthead (`60px` → `70px` at `>=1080px`), no footer, zero prose/heading webfonts (OS system sans + monospace), bone ink ladder (`--ink-strong` titles/deck vs `--ink-body` article text). There is no light mode and no theme toggle.
- **Exact 14-Track `.base-grid`:** Desktop (`>=1180px`) tracks `704px` (`text`), `888px` (`middle` via `.l-body-outset`), `1072px` (`page`), `152px` (`kicker`/`gutter`), `100%` (`screen`). Upstream v2 has **no** `.l-middle` class.
- **KaTeX & Hover Notes:** `span.katex { font-size: 1.18em }`, flush-left `1em`-indented display math, `0ms` snap `<d-hover-box>` with `300ms`/`500ms` asymmetric grace and `backdrop-filter: blur(2px)`.
- **Border-Radius Data Ontology:** `0px` raw tensors/matrices (`tensor`), `4px` dense tiles/UI chrome (`tile`), `5px` interactive lab containers (`container`), `8px` organic visualizations (`organic`), `50%` circular slider knobs/optics.
- **Interactive Figures:** Zero blank canvases (synchronous first paint), 5-tier Distill stroke ladder (`0.8/1/1.5/2/3px`), haloed leaders, `12px` minimum label size, `mathText` for any `^`/`_` math on canvas, Pause/Play & `prefers-reduced-motion` on move-and-dwell loops.
- **Accessibility & Motion Hygiene:** `:focus-visible` (`2px solid #0f2e3d` / `#ffffff`), zero `transition: all`, zero bare `ease-in`, zero decorative `@keyframes`, zero horizontal overflow at `320px`.

## Share Menu (promoted 2026-12-14)

Chosen from two prototype rounds: the *Quiet* shell (round 1, variant 1) and the *Card* artifact (round 2, variant 3).

- **Share is a byline affordance.** One small ghost button (`26px`, hairline border, `3px` radius) in the article's byline metadata row, opening a `300px` anchored popover. Never a floating launcher, a bottom sheet, or a command palette for the same action.
  *Why (inferred from the pick):* the reader shares rarely and deliberately; the affordance belongs where the article's provenance already lives, and a floating control competes with the prose. **Correct this reason if it is wrong.**

- **The card is a destination inside that menu, not a second trigger.** "Share as card…" is the last row of the popover, separated by a hairline; it opens the `1200 × 630` card sheet with Download PNG and Copy as Markdown.
  *Why (inferred from the pick):* the shell and the artifact were chosen separately, so the card joins the menu rather than adding a second share control to the chrome. **Correct this reason if it is wrong.**

- **Motion budget for both surfaces.** Popover: `140 ms` in / `100 ms` out, `scale(0.97)` + `4px` rise, `transform-origin: top right`. Card sheet (modal): `220 ms` in / `140 ms` out, `scale(0.99)`. Only `opacity` and `transform`; `visibility` is delayed in CSS so no timer decides when a surface disappears. Reduced motion keeps a `120 ms` fade and drops all travel.

- **One control, one job.** The menu carries no section-scope toggle: the only trigger sits above the first section, so a section control could never appear. A quote-the-passage feature needs its own affordance, not a checkbox here.

## Elective 2 site corrections (2026-12-14)

User-stated taste for this site. User-stated taste for this site, collected via /learn-taste. Where an older invariant above conflicts with a rule here, the rule here wins.
<!-- 2026-12-14: collected via /learn-taste -->

- **One theme: dark. No light/paper mode, no theme toggle.**
  Why: user decision, stated repeatedly (no deeper reason given).
  <!-- 2026-12-14: "One theme only: dark (Institute black). No paper/light mode, no toggle." -->

- **Uniform dark ground everywhere: no tinted/gray figure bands, no dot texture, no glow over figures.**
  Why: user decision (no deeper reason given); shaded zones separate by hairline rules only.
  <!-- 2026-12-14: "No tinted/gray figure bands, no dot texture, no glow/dip effects over figures" -->

- **Footnote and citation markers use the page's own ink (`color: inherit`), never a foreign colour.**
  Why: user decision (no deeper reason given).
  <!-- 2026-12-14: "Footnotes must use the page's own ink colour, not a different colour." -->

- **The contents sidebar is an IDE-style toggle: off by default, toggling pushes the layout and re-centres the content, and it never overlays figures or text. A persistent toggle follows every scroll position.**
  Why (user's words): the content must stay visible with "nothing to cover it up, nothing overlaying it"; the reader mid-article must be able to open it without scrolling back up: "You're supposed to scroll up to click the contents button? No. Something should follow you consistently on every scroll."
  <!-- 2026-12-14 -->

- **Grid rails render symmetric or not at all, at equal weight; the content measure stays centred in the space remaining.**
  Why (user's words): "There's only one vertical line... the one on the left is missing" and "The straight line is not so straight" when the sidebar state mismatched the rails.
  <!-- 2026-12-14 -->

- **Repeated agents (robots, particles) are uniform circles; settled agents are hollow dashed rings; counts and legends sit outside the collision field, never inside it.**
  Why (user's words): the previous robot glyphs were "very, very ugly"; the user asked for a cleaner representation.
  <!-- 2026-12-14 -->

- **Stepper/segment active states use reticle corner brackets, never a pale fill or invert highlight.**
  Why: user rejected the pale fill/invert highlight for step buttons.
  <!-- 2026-12-14 -->

- **Interactive figures are grabbable: the manipulated thing lives inside the figure and tracks the pointer 1:1 (time bar, pivot, arrows); sliders underneath remain for precision.**
  Why (user's words): the brief was an approach that "feels easy to look at, and easy to interact with"; confirmed by picking the Time Scrub variant over slider-only frames.
  <!-- 2026-12-14: "loved the time scrub" -->

- **All figure ink stays inside its plot box or reserved margin band at every parameter extreme and viewport width: text never clips off-plate, labels never collide, and moving bodies never cross the claim/readout zones.**
  Why (user's words): "when we tweak the value… what's inside the figures just sort of go out of bounds… All of the movement should be fixed in a certain bound or zone so that whatever we tweak it or we view it on the phone… does not interfere with whatever we're seeing on the page."
  Check: `tools/bounds-sweep.mjs` (0 violations at adoption).
  <!-- 2026-12-15 -->

- **The masthead is sticky and opaque: wordmark (home), Articles, and the Contents toggle remain visible at every scroll depth (`.distill-header { position: sticky; top: 0; z-index: 80; background-color: var(--ground) }` in `src/matrix.css`).**
  Why (user's words): "no matter how down you scroll the header… will follow and stay still at the top."
  <!-- 2026-12-15 -->

- **All user-facing prose (body, captions, callouts, labels) follows unslop + STE-flavored + research-writing sentence rules: at most 25 words per sentence, one idea per sentence, active voice, no em dashes or semicolons as prose punctuation, plain verbs, numbers over adjectives. Facts, numbers, equations, and hedges never change in a simplification pass.**
  Why (user's words): run the skills "to make it easier to understand"; the full-site pass preserved every number and footnote reference (automated multiset check).
  Check: `tools/check-prose.py` against the baseline in `tools/prose-baseline.txt`.
  <!-- 2026-12-15 -->

- **Page chrome (masthead/footer) carries only reader-facing navigation and identity, never builder credits or stack provenance.**
  Why: user removed the "built with Effect v4, Foldkit…" footer line on sight; provenance belongs in this repo's README and code, not on the reading surface.
  Check: `tools/check-chrome-text.sh` (no "built with" in `src/site.ts`/`src/view.ts`).
  <!-- 2026-12-15 -->

- **The committed tree is the cleanest reproducible final form: buildable source plus deployed public assets only. Local artifacts (`paper/`, `plans/`, root `design/`, `docs/`, `dist/`, `.site-check/`) stay git-ignored with anchored patterns (`/design/`, never bare `design/`, which also ignores `public/design/`).**
  Why (user's words): "commit only the cleanest final form of this webpage, and not junks unnecessary details."
  <!-- 2026-12-15 -->

- **Text over coloured backgrounds uses additive light blending, never alpha/opacity mixing: `mix-blend-mode: plus-lighter` in CSS and `globalCompositeOperation = 'lighter'` on canvas (`Plot.text` / `mathText`) so glyphs add to the ground like light instead of turning muddy. Dark ink on a light fill and knockout halos stay source-over.**
  Why (user's words): "Opacity mixes text and background colors which can look muddy. Plus-lighter adds the text color to the background, making it behave more like light."
  <!-- 2026-12-15 -->

- **One brand mark everywhere it appears (navbar wordmark, favicon, apple-touch-icon): the user-supplied orbital artwork, extracted clean for the dark UI (transparent ground, bone-white ink, no source-image watermarks, texture, or generator artifacts).**
  Why (user's words): "we can use this for logo of the webpage, website navbar and favicon"; "remove that [sparkle]… make that not stand out too much."
  <!-- 2026-12-15: "There's a logo of Gemini generated image. At the bottom right of the photo, I need you to remove that" -->
