# Changelog — animation, interaction and polish

This is the engineering log behind the current reader. Every entry was found
by reproducing the problem in a browser (DOM state, computed styles, frame
timings), not by guesswork.

## Motion and rendering

| Symptom | Measured cause | Fix |
| --- | --- | --- |
| Mouse movement over the open book dropped 24 of 61 frames (worst 62 ms) | `--tilt-x` / `--tilt-y` were unregistered custom properties, so each pointer move inherited into all 22 leaves and every TOC row → 30 ms+ `UpdateLayoutTree` per frame | Registered both with `@property { inherits: false }`; coalesced the handler to one rAF update per frame, skipping no-op writes |
| The book "swims" behind the cursor | The 900 ms stage transition also governed the pointer tilt | `.book-stage.is-reading` now eases transform in 200 ms; the shelf/open scale keeps 900 ms |
| Closed-book hover stalled up to 190 ms | `:hover` scale + `filter` re-rasterised the whole cover | Replaced with `.book-front-cover-hover`, a pre-rendered glow that only fades |
| Shelf spotlight stalled ~100 ms | The radial gradient's `at` position was rewritten each move → full-layer repaint | One pre-rasterised disc translated with `--spot-x` / `--spot-y` and `will-change: transform` |
| First page turn stalled ~132 ms | A custom cubic-bezier, a halfway `translateZ` pop and a travelling dark shade forced extra raster work | Matched the original's plain `1s ease-out` keyframes, with no midpoint; every subsequent and first turn now has **0 frames over 32 ms** (worst 21 ms) |
| With reduced motion enabled the book had *no* animation | A blanket `prefers-reduced-motion` rule set every animation to 0.01 ms | Only perpetual decorative motion is reduced; page turns and the cover still animate, and pointer effects are skipped |

The book's keyframe timing now matches the inspiration site exactly: cover
`1s ease-out` after a `0.5s` delay, sheets `1s ease-out`, one sheet every
`50ms`. GSAP is not used — the original only uses it for its note modal.

## Interaction bugs

- **Rapid clicks were lost.** Two Next clicks 12 ms apart advanced one sheet.
  Navigation now targets a stable desired spread, so clicks accumulate.
- **Jumps teleported.** A page-box jump set `flipped` to the destination after
  one delay, turning 8–10 sheets at once. Sheets now turn one at a time with the
  original's 50 ms stagger, in both directions and when closing.
- **Whole ranges looked "unflipped".** `maxFlipped` marked every crossed sheet
  with the reverse-animation class. That class is now held only by the sheets
  actually turned back, mirroring the original's per-leaf DOM state.
- **Backward turns snapped.** An off-by-one marked sheet `k` instead of `k-1`
  when going from spread `k` to `k-1`, so the visible sheet lost its animation
  and a hidden sheet played it instead. The turning sheet is now `next - 1`
  going forward and `next` going backward.
- **A click during closing was swallowed** by a `view === "reading"` guard and
  the book ended up back on the shelf. It now reopens correctly.
- **Rapid mobile taps** could be lost the same way as desktop clicks; mobile
  page turns now apply state immediately and let the CSS page-enter animation
  supply the motion.

## Look and feel

- `TOC` page numbers: one fixed right-aligned column for every row (hover
  padding is identical on all rows), bold for main entries, light for
  sub-sections.
- Focus rings: the browser's black ring is cleared on mouse focus and replaced
  with a single brand-amber ring for keyboard focus only.
- Moving sheets get `will-change: transform`; text buttons use
  `transition-colors` instead of `transition-all`.

## Verification

- 20-check interaction suite: **20 PASS / 0 FAIL** on dev and production, clean
  console.
- Frame probes: 0 long frames for mouse sweeps, page turns, backward jumps and
  flip+sweep; worst frame ~21 ms.
- `npm run lint`, `npx tsc --noEmit` and `npm run build` are clean.
- Both motion preferences (`no-preference` and `reduce`) were sampled during a
  page turn: the leaf rotates smoothly in each.

If animations ever look instant, check the browser/OS motion setting and hard
reload (Ctrl+Shift+R) to discard a cached dev stylesheet.
