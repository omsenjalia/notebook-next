import { memo } from "react";
import { component$, type QRL } from "@/lib/qwik-compat";
import type { BookBrand } from "./types";

/**
 * Decorative shelf that sits behind the closed notebook.
 *
 * It is pure scenery: the real notebook is rendered on top of it (the book
 * component itself), so clicking still goes through the cover. The shelf fades
 * away as the book is pulled out of it.
 */
const ShelfSceneImpl = component$<{
  visible: boolean;
  brand: BookBrand;
}>(({ visible, brand }) => (
  <div
    className={["shelf-scene", visible ? "is-visible" : "is-hidden"].join(" ")}
    aria-hidden={!visible}
  >
    <div className="shelf-glow" />
    <div className="shelf-spotlight" />
    <div className="shelf-contact-shadow" />

    <div className="shelf-decor shelf-decor-left">
      <span className="shelf-spine spine-slate" />
      <span className="shelf-spine spine-clay" />
      <span className="shelf-spine spine-olive" />
    </div>

    <div className="shelf-plank">
      <div className="shelf-plank-top" />
      <div className="shelf-plank-front" />
      <div className="shelf-bracket shelf-bracket-left" />
      <div className="shelf-bracket shelf-bracket-right" />
    </div>

    <div className="shelf-plaque">{brand.wordmark}</div>

    <div className="shelf-decor shelf-decor-right">
      <span className="shelf-spine spine-navy" />
      <span className="shelf-spine spine-gold shelf-spine-leaning" />
    </div>
  </div>
));

/** Scenery is static: only the visibility flag can change. */
export const ShelfScene = memo(
  ShelfSceneImpl,
  (prev, next) => prev.visible === next.visible && prev.brand === next.brand,
);

/**
 * Small-screen equivalent: one closed notebook standing on a shelf. Tapping
 * it opens the single-page mobile reader.
 */
const MobileShelfImpl = component$<{
  brand: BookBrand;
  onOpen: QRL<() => void>;
}>(({ brand, onOpen }) => (
  <div className="mobile-shelf">
    <button
      type="button"
      className="mobile-shelf-book"
      onClick={onOpen}
      aria-label="Open the notebook"
    >
      <span className="mobile-shelf-book-cover" />
      <span className="mobile-shelf-book-spine" />
      <span className="mobile-shelf-book-stitch" />
      <span className="mobile-shelf-book-shine" />
      <span className="mobile-shelf-book-title script">{brand.wordmark}</span>
    </button>

    <div className="mobile-shelf-plank" aria-hidden="true">
      <div className="shelf-plank-top" />
      <div className="shelf-plank-front" />
    </div>

    <div className="mobile-shelf-caption">
      <span className="script text-[38px] leading-none text-stone-800">
        {brand.wordmark}
      </span>
      <span className="mt-1 text-[9px] font-semibold tracking-[0.28em] text-stone-400 uppercase">
        {brand.tagline}
      </span>
      <span className="mt-3 rounded-full border border-stone-300/70 px-3 py-1 text-[8.5px] font-semibold tracking-[0.2em] text-stone-400 uppercase">
        Tap the notebook to open
      </span>
    </div>
  </div>
));

export const MobileShelf = memo(
  MobileShelfImpl,
  (prev, next) => prev.brand === next.brand,
);
