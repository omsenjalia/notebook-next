import { memo, type CSSProperties } from "react";
import { component$, type QRL } from "@/lib/qwik-compat";
import { PageView } from "./page-view";
import type { BookBrand, PageDef, Spread } from "./types";
import { CloseIcon, ChevronLeft, ChevronRight } from "./icons";

/**
 * The physical, open-book view (tablet + desktop).
 *
 * Layers, back to front:
 *   hard back cover -> inner cover pages (title page + first TOC page)
 *   -> stack of leaves -> hard front cover -> turn buttons.
 *
 * Geometry:
 *   - the container is shifted left by a quarter while closed, so the single
 *     cover sits in the middle of the stage;
 *   - when open it slides to 0% and the yellow covers frame the two pages;
 *   - sheets are anchored at the spine and rotate in 3D.
 *
 * This component is presentation only. `reader.tsx` owns the state.
 */

type Props = {
  brand: BookBrand;
  open: boolean;
  /** Number of turned sheets; also the index of the visible spread. */
  flipped: number;
  /** Sheets that have already been turned back; only they keep `unflipped`. */
  unflippedSheets: ReadonlySet<number>;
  /** Highest spread index that can be shown. */
  maxSpread: number;
  coverSpread: Spread;
  leaves: Spread[];
  onCoverClick: QRL<() => void>;
  onPrev: QRL<() => void>;
  onNext: QRL<() => void>;
  onClose: QRL<() => void>;
  onJump: QRL<(page: string) => void>;
  onNote: QRL<(text: string) => void>;
};

const blankPage: PageDef = { kind: "blank" };

/** One printed side of a sheet: paper, dotted background and page padding. */
const PageSideImpl = component$<{
  page: PageDef;
  /** Which physical side of the spread the sheet is on. */
  side: "left" | "right";
  /** Printed page number in the outer bottom corner. */
  pageNumber?: string;
  /** True for the back of a sheet, whose content is rendered mirrored. */
  rotate?: boolean;
  onJump?: QRL<(page: string) => void>;
  onNote?: QRL<(text: string) => void>;
}>(({ page, side, pageNumber, rotate, onJump, onNote }) => {
  return (
    <div className="book-page paper-dots relative h-full min-w-0 flex-1 overflow-hidden">
      {/*
       * `rotate` is true for the back of a leaf. The whole sheet is flipped in
       * 3D, so the content wrapper is rotated back to keep the page readable.
       * The page number lives *inside* that wrapper: putting it outside would
       * leave it physically mirrored (and let numbers from hidden backsides
       * bleed through at the spine). The extra bottom padding keeps the footer
       * clear of the printed number.
       */}
      <div
        className={[
          "relative h-full w-full px-6 pt-6 pb-10",
          rotate ? "rotate-y-180" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="relative flex h-full w-full flex-col px-3.5">
          <PageView
            page={page}
            onJump={onJump}
            onNote={onNote}
          />
        </div>

        {/* Printed page number, outer bottom corner (hidden while printing,
            where the print view renders its own numbers). */}
        {pageNumber && (
          <div
            className={[
              "pointer-events-none absolute bottom-3.5 z-10 select-none text-[10px] font-medium tracking-[0.18em] text-stone-400 tabular-nums print:hidden",
              side === "left" ? "left-4" : "right-4",
            ].join(" ")}
            aria-hidden="true"
          >
            {pageNumber}
          </div>
        )}
      </div>
    </div>
  );
});

/**
 * Page sides are immutable for a given page object, so a flip only needs to
 * touch the sheets whose class names change — not every printed side in the
 * stack. Handlers are intentionally ignored: they are stable in behaviour.
 */
const PageSide = memo(
  PageSideImpl,
  (prev, next) =>
    prev.page === next.page &&
    prev.side === next.side &&
    prev.pageNumber === next.pageNumber &&
    prev.rotate === next.rotate,
);

const SpreadBookImpl = component$<Props>((props) => {
  const { leaves, flipped, unflippedSheets, open, coverSpread } = props;
  const state = open ? "book-cover-opened" : "book-cover-closed";

  /* Sheet i carries spread i on its front and spread i+1 on its back. */
  const sheetCount = leaves.length + 1;
  const sheets = Array.from({ length: sheetCount }, (_, i) => i);

  return (
    <div
      className={[
        "book-container flex h-full w-full max-h-[45rem] flex-col",
        state,
      ].join(" ")}
    >
      <div className="relative flex h-full w-full flex-row">
        {/* Hard front cover (also the click target while closed) --------- */}
        <div
          className={[
            "book-front-cover flex h-full w-full max-h-full translate-x-full cursor-pointer",
            state,
          ].join(" ")}
          onClick={props.onCoverClick}
          role="button"
          tabIndex={open ? -1 : 0}
          aria-label={open ? "Close the notebook" : "Open the notebook"}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              props.onCoverClick();
            }
          }}
        >
          <div className="relative h-full w-full">
            <div className="book-hard-cover relative h-full w-full">
              {/* Embossed title on the outside of the closed cover */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-12 text-center">
                <span className="script text-[clamp(34px,4vw,46px)] leading-none text-[#7a5200]/80">
                  {props.brand.wordmark}
                </span>
                <span className="text-[8px] font-semibold tracking-[0.32em] text-[#7a5200]/50 uppercase">
                  Notebook
                </span>
              </div>
            </div>
            {/* Hover cue that fades in without re-painting the cover. */}
            <span className="book-front-cover-hover" aria-hidden="true" />
          </div>
        </div>

        {/* Hard back cover ----------------------------------------------- */}
        <div className="book-back-cover h-full w-full">
          <div className="relative h-full w-full">
            <div className="book-hard-cover h-full w-full" />
          </div>
        </div>

        {/* Inner cover: title page + first table of contents page ------- */}
        <div className="absolute flex h-full w-full p-2">
          <div
            className={[
              "book-cover-inner-left book-page m-2 mr-0 max-h-full w-1/2 translate-x-full",
              state,
            ].join(" ")}
          >
            <div className="relative h-full w-full rotate-y-180 p-6">
              <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                <div className="script text-center text-[46px] leading-none text-stone-900">
                  {props.brand.wordmark}
                </div>
                <div className="text-center text-[11.5px] text-stone-600">
                  {props.brand.tagline}
                </div>
              </div>
            </div>
          </div>

          {/* The inside of the back cover is plain endpaper. The first TOC
              page belongs to sheet 0's frontside, so rendering it here as well
              would stack two copies of the same page on top of each other. */}
          <div className="book-cover-inner-right book-page paper-dots m-2 ml-0 max-h-full w-1/2">
            <div className="relative h-full w-full p-6" aria-hidden="true">
              <div className="relative flex h-full w-full flex-col px-3.5">
                <PageView page={blankPage} />
              </div>
            </div>
          </div>
        </div>

        {/* Leaves -------------------------------------------------------- */}
        {sheets
          .slice()
          .reverse()
          .map((i) => {
            const front = i === 0 ? coverSpread.right : leaves[i - 1]?.right;
            const back = i < leaves.length ? leaves[i].left : blankPage;
            const isFlipped = i < flipped;
            const wasFlipped = !isFlipped && unflippedSheets.has(i);
            /* Sheet 0 carries the cover TOC page (unnumbered) on the front. */
            const frontNumber = i === 0 ? undefined : String(i * 2);
            const backNumber = i < leaves.length ? String(i * 2 + 1) : undefined;
            return (
              <div
                key={i}
                className={[
                  "book-leaf h-full w-1/2 max-w-1/2 overflow-hidden py-4",
                  isFlipped ? "flipped" : wasFlipped ? "unflipped" : "",
                ].join(" ")}
                style={{ "--leaf-index": i } as CSSProperties}
              >
                <div className="relative h-full w-full">
                  <div className="backside absolute flex h-full w-full flex-row">
                    <PageSide
                      page={back}
                      side="left"
                      pageNumber={backNumber}
                      rotate
                      onJump={props.onJump}
                      onNote={props.onNote}
                    />
                    <div className="h-full w-4 min-w-4 shrink-0 rotate-y-180" />
                  </div>
                  <div className="frontside absolute flex h-full w-full flex-row">
                    <PageSide
                      page={front}
                      side="right"
                      pageNumber={frontNumber}
                      onJump={props.onJump}
                      onNote={props.onNote}
                    />
                    <div className="h-full w-4 min-w-4 shrink-0" />
                  </div>
                </div>
              </div>
            );
          })}

        {/* Spine shadow -------------------------------------------------- */}
        <div className="book-spine-shadow pointer-events-none absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 opacity-60" />

        {/* Turn buttons on the outer edges of the yellow frame ----------- */}
        {open && (
          <>
            <button
              type="button"
              onClick={flipped <= 0 ? props.onClose : props.onPrev}
              className="book-edge-button group absolute top-1/2 left-0 z-[2000] flex h-full w-6 -translate-y-1/2 cursor-pointer items-center justify-center"
              aria-label={flipped <= 0 ? "Close the notebook" : "Previous page"}
              title={flipped <= 0 ? "Close the notebook" : "Previous page"}
            >
              <span className="rounded-full bg-page p-1.5 text-stone-500 shadow-sm transition-all duration-200 group-hover:scale-110 group-hover:text-stone-900 group-hover:shadow-md">
                {flipped <= 0 ? (
                  <CloseIcon className="text-[14px]" />
                ) : (
                  <ChevronLeft className="text-[16px]" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={props.onNext}
              disabled={flipped >= props.maxSpread}
              className="book-edge-button group absolute top-1/2 right-0 z-[2000] flex h-full w-6 -translate-y-1/2 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
              title="Next page"
            >
              <span className="rounded-full bg-page p-1.5 text-stone-500 shadow-sm transition-all duration-200 group-hover:scale-110 group-hover:text-stone-900 group-hover:shadow-md group-disabled:group-hover:scale-100">
                <ChevronRight className="text-[16px]" />
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
});

/**
 * The open-book view only depends on its geometry props. Re-rendering it for
 * unrelated reader state (a toast, a bookmark, a note being typed) used to
 * rebuild every sheet, which is what made page turns drop frames.
 */
export const SpreadBook = memo(
  SpreadBookImpl,
  (prev, next) =>
    prev.open === next.open &&
    prev.flipped === next.flipped &&
    prev.unflippedSheets === next.unflippedSheets &&
    prev.maxSpread === next.maxSpread &&
    prev.coverSpread === next.coverSpread &&
    prev.leaves === next.leaves &&
    prev.brand === next.brand,
);
