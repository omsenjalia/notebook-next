<div align="center">

<img src="docs/screenshots/shelf.png" alt="A closed notebook resting on a wooden shelf" width="640">

# Notebook

**A portfolio that lives on a shelf, opens like a real book, and reads beautifully on a phone.**

![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.3.1-149eca?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178c6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-38bdf8?style=flat-square&logo=tailwindcss)
![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)

A reusable, content-driven notebook template: a 3D book on a shelf, two-page
desktop spreads with staggered page turns, a swipeable single-page mobile reader,
deep links, bookmarks, a print/PDF view — and **no animation library**. The book
runs on carefully tuned CSS keyframes and compositor-only pointer effects.

All content is generic placeholder text. No personal data, photos or links from
the inspiration site are included.

</div>

## Preview

| On the shelf | Open spread | In your pocket |
| :---: | :---: | :---: |
| <img src="docs/screenshots/shelf.png" alt="Closed notebook on a shelf" width="260"> | <img src="docs/screenshots/open-book.png" alt="Open notebook showing the table of contents" width="260"> | <img src="docs/screenshots/mobile-reader.png" alt="Mobile reader showing a single printed page" width="130"><br><img src="docs/screenshots/mobile-shelf.png" alt="Mobile closed notebook" width="130"> |

## Why you'd want it

- **A real sense of place.** The notebook starts closed on a wooden shelf with
  decorative spines, a plaque and a soft spotlight that follows the pointer.
  Click the cover and the book lifts, slides to centre and opens in 3D.
- **Page turns that feel printed.** Sheets rotate around the spine one at a time
  with a 50 ms stagger, a travelling edge glow and correctly mirrored backsides.
  Forward, backward, jumps and closing all use the same sequencing.
- **Responsive by design.** Desktop/tablet get the two-page spread; phones get a
  single-page reader with swipe, edge taps and the same table of contents.
- **Actually usable.** Deep links (`/?page=11`), a TOC with jumpable rows, saved
  bookmarks, copy-link, a page-number box, keyboard navigation and an A4
  landscape print view.
- **Fast.** No GSAP, Three.js or WebGL in the reader. Pointer motion is coalesced
  to one update per frame; the book's keyframes are the same plain `1s ease-out`
  used by the original. Full page turns measure zero frames over 32 ms on a
  typical desktop browser.
- **Yours to rebrand.** One content object, self-hosted fonts, generated inline
  SVG artwork and a small set of CSS tokens.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build        # production build (the route is fully static)
npm start            # serve the production build
npm run lint
npx tsc --noEmit
```

Node 20+ is recommended. Fonts are bundled in `public/fonts/`, so nothing is
fetched from a CDN at runtime.

## How to use it

### Read

| Action | Control |
| --- | --- |
| Open / close the book | Click the cover, or the edge arrow |
| Next / previous spread | `→` / `←` (also `↑` / `↓`), footer arrows, or edge taps on mobile |
| Jump to a page | Click a TOC row, or type a number / keyword in the page box and press Enter |
| Go to the table of contents | The `TOC` link (or `/?page=toc`) |
| Save a spot | The bookmark icon; reopen the list with `BOOKMARKS` |
| Share a page | The copy-link icon |
| Print / save as PDF | `npm run build && npm start`, then the browser's print dialog |
| Dismiss a panel | `Esc` |

Useful URLs: `/?page=11`, `/?page=toc`, `/?page=guide`,
`/?open_bookmarks=true`.

### Make it yours

All reader-visible content lives in **one place**:

- `src/components/notebook/data.ts` — brand, themes, chapters, sections, page
  blocks, footer fields, TOC source, page index and TOC pagination budget.
- `src/components/notebook/notebook.tsx` — the demo instance:
  `<BookReader content={...} storageKey="notebook-bookmarks-v1" />`.
- `src/app/page.tsx` — the single route; render your own book here.
- `src/app/layout.tsx` — page metadata and global styles.

A second book is just another content object with its own storage key:

```tsx
<BookReader content={otherBook} storageKey="other-book-bookmarks-v1" />
```

Spread `0` is the cover/TOC; spread `N` shows printed pages `2N - 1` and `2N`.
The TOC uses a height budget (`PAGE_BUDGET` in `data.ts`) — changing it shifts
TOC pagination and every `?page=` deep link.

## The enchanting library

The home page is now a Minecraft-styled enchanting room. Six books — Blog,
Projects, Resume, About, Contact and Credits — start on the shelves.

| Control | What it does |
| --- | --- |
| Scroll / wheel / arrow up-down | Books leave the shelves, orbit the table twice and settle in front of it. Scrolling back retraces the path exactly. |
| Click a displayed book | Opens that book in the inherited `BookReader` (same TOC, bookmarks, deep links, keyboard and print). |
| `Scroll animation on/off` | Switches to direct mode: books glow on the shelf, hover highlights them, click opens directly. |
| `← Library` / `↓` / `Esc` | Closes the book with the original animation and returns to the room. |
| `Next: <book> →` | Reads the next section without going back to the shelf. |
| Phone | Direct mode by default: six glowing books, tap to open, swipe to turn pages. |

Each 3D book has its section name gilded on the front board, and every book
faces the camera on the shelf so the title stays readable from either wall.
Opening a book keeps the dimmed library visible behind the pages; the hover
label is clamped to the viewport so it never disappears behind the header or
the shelf bar.

Everything about the library comes from one file,
`src/components/portfolio/sections.ts`: section names, palette, art and page
copy. The 3D room and each open book share the section colour. All textures are
generated at runtime as 32px procedural tiles with paired bump maps (wood grain
and knots, chipped brick mortar, crystalline obsidian, stitched leather, woven
carpet), so no Minecraft asset files are bundled or shipped. Software WebGL
drops the bump maps to protect frame rate.

### Verification

With the production server running on port 3000:

```bash
npm run verify
```

The suite covers six books × three input modes × three viewports × three
states, plus scroll reversibility, inherited reader invariants, frame timing
and draw-call cost. Results are written to `verification/result.txt`;
screenshots to `verification/shots/`.

## Project structure

```
src/
  app/
    layout.tsx            metadata, viewport, global CSS
    page.tsx              renders <Notebook />
    globals.css           design tokens, paper, 3D book, shelf, phone reader, print
  components/
    notebook/
      data.ts             all placeholder content + TOC pagination + page index
      notebook.tsx        demo instance of the reusable reader
    portfolio/
      portfolio.tsx       scene ⇄ reader host, scroll timeline, mode toggle
      enchant-scene.tsx   one parametric Three.js room for all six books
      sections.ts         the only content/palette file for the library
    book/
      reader.tsx          state machine: shelf → opening → reading; navigation,
                          deep links, bookmarks, keyboard, pointer effects
      spread-book.tsx     desktop 3D spread and staggered leaf turns
      mobile-reader.tsx   phone single-page reader (swipe + edge taps)
      shelf.tsx           desktop and mobile shelf scenes
      page-view.tsx       block renderers, TOC rows, print pages
      chrome.tsx          top bar, nav, bookmarks panel, note modal, toast
      page-input.tsx      page-number box with draft handling
      artwork.tsx         inline SVG illustrations
      icons.tsx           inline SVG icon set
      types.ts            BookContent / PageDef / Block / Spread types
  lib/qwik-compat.ts      tiny React bridge for the ported components
public/fonts/             self-hosted woff2 fonts
```

`reader.tsx` owns state; the other components are presentational. `PageView` is
shared by the live book and the print layout. The `qwik-compat` bridge keeps the
ported components' original shape (`component$`, `useSignal`, `QRL`); **new code
should use ordinary React hooks**.

## Design and animation notes

The original site's book is built from plain CSS keyframes — cover `1s ease-out`
with a `0.5s` delay, sheets `1s ease-out`, and one sheet every `50ms` — with GSAP
reserved for its note modal. This port follows the same approach rather than
introducing an animation library:

- custom-property tilt values are registered with `@property { inherits: false }`
  so a pointer move doesn't restyle every page;
- pointer handlers are coalesced to one update per animation frame;
- the shelf spotlight and cover hover are compositor-only (transform / opacity);
- only the sheets in motion get `will-change: transform`;
- reduced-motion preferences disable perpetual decorative motion, but keep the
  short, meaningful page turns.

See `CHANGELOG.md` for the measured before/after and the full list of fixes.

## Accessibility and print

- Visible keyboard focus uses one amber ring; mouse clicks don't leave a ring.
- Buttons have real labels; the book, panels and toast use appropriate roles.
- Body text stays in the DOM (selectable, searchable, screen-reader friendly).
- The print view is A4 landscape with two pages per sheet and its own numbers.

## Deployment

The route is static, so any host that serves a Next.js build works — Vercel,
Netlify, or a simple Node host:

```bash
npm run build
npm start            # or: npx next start
```

Set the repository's Node version to 20+ and no environment variables are
needed.

## Credits

**Original concept, layout and interaction design: [Aliyss](https://aliyss.is-a.dev/).**
This is an independent, from-scratch template inspired by
[Aliyss' Portfolio](https://aliyss.is-a.dev/). It re-creates the *idea* of a
notebook on a shelf with generic placeholder content; none of the original
owner's text, images, links or personal details are used.

Fonts bundled in `public/fonts/`:

- **Google Sans** and **Google Sans Flex** — Google, SIL Open Font License 1.1.
- **Alex Brush** — Google Fonts, SIL Open Font License 1.1.

The illustrations, icons, shelf scene and mobile reader are original to this
template and generated as inline SVG / CSS.

## License

MIT — see [LICENSE](LICENSE). Font licences remain as noted above.
