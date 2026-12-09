"use client";

import { memo } from "react";
import { component$, useSignal, type QRL } from "@/lib/qwik-compat";
import { PageView } from "./page-view";
import type { PageDef } from "./types";
import {
  BookmarkAdd,
  BookmarkFilled,
  ChevronLeft,
  ChevronRight,
  CloseIcon,
  LinkIcon,
} from "./icons";
import { PageInput } from "./page-input";

/**
 * Single-page reading mode for phones.
 *
 * On a narrow screen a two-page spread would be unreadably small, so the same
 * content is shown one page at a time. Turning a page animates like a sheet
 * sliding over the spine; swiping left/right also works.
 */
type Props = {
  wordmark: string;
  page: PageDef;
  /** Changes whenever the visible page changes, to restart the animation. */
  pageKey: string;
  pageNumber?: string;
  side: "left" | "right";
  direction: "next" | "prev";
  pageLabel: string;
  canPrev: boolean;
  canNext: boolean;
  bookmarked: boolean;
  onPrev: QRL<() => void>;
  onNext: QRL<() => void>;
  onClose: QRL<() => void>;
  onToc: QRL<() => void>;
  onJump: QRL<(page: string) => void>;
  onNote: QRL<(text: string) => void>;
  onPage: QRL<(value: string) => void>;
  onBookmark: QRL<() => void>;
  onCopyLink: QRL<() => void>;
};

const MobileReaderImpl = component$<Props>((props) => {
  const touchX = useSignal<number | null>(null);
  /** Timestamp of the last swipe, so the tap-after-swipe never turns twice. */
  const lastSwipe = useSignal(0);

  return (
    <div className="mobile-reader">
      <header className="mobile-header">
        <button
          type="button"
          onClick={props.onClose}
          className="mobile-icon-button"
          aria-label="Close the notebook"
          title="Close the notebook"
        >
          <CloseIcon className="text-[15px]" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <div className="script truncate text-[26px] leading-none text-stone-800">
            {props.wordmark}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={props.onCopyLink}
            className="mobile-icon-button"
            aria-label="Copy the link to this page"
            title="Copy the link to this page"
          >
            <LinkIcon className="text-[17px]" />
          </button>
          <button
            type="button"
            onClick={props.onBookmark}
            className={[
              "mobile-icon-button",
              props.bookmarked ? "text-amber-600" : "",
            ].join(" ")}
            aria-label={props.bookmarked ? "Remove bookmark" : "Bookmark this page"}
            title={props.bookmarked ? "Remove bookmark" : "Bookmark this page"}
          >
            {props.bookmarked ? (
              <BookmarkFilled className="text-[17px]" />
            ) : (
              <BookmarkAdd className="text-[17px]" />
            )}
          </button>
        </div>
      </header>

      <div
        className="mobile-stage"
        onTouchStart={(event) => {
          touchX.value = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.value === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touchX.value) - touchX.value;
          touchX.value = null;
          if (Math.abs(delta) < 48) return;
          lastSwipe.value = Date.now();
          if (delta < 0) props.onNext();
          else props.onPrev();
        }}
        onClick={(event) => {
          // "Tap edges to turn": ignore interactive content and the synthetic
          // click that can follow a swipe.
          if (Date.now() - lastSwipe.value < 500) return;
          const target = event.target as HTMLElement | null;
          if (target?.closest("a, button, input, textarea, select, [role='button']")) {
            return;
          }
          const stage = target?.closest(".mobile-stage") as HTMLElement | null;
          if (!stage) return;
          const rect = stage.getBoundingClientRect();
          if (rect.width === 0) return;
          const x = event.clientX - rect.left;
          if (x < rect.width * 0.18) props.onPrev();
          else if (x > rect.width * 0.82) props.onNext();
        }}
      >
        <div
          key={props.pageKey}
          className={[
            "mobile-page paper-dots",
            props.side === "left" ? "mobile-page-left" : "mobile-page-right",
            props.direction === "next" ? "enter-next" : "enter-prev",
          ].join(" ")}
        >
          <div className="mobile-page-inner">
            <PageView
              page={props.page}
              onJump={props.onJump}
              onNote={props.onNote}
            />
          </div>

          {props.pageNumber && (
            <span
              data-page-number="mobile"
              className={[
                "pointer-events-none absolute bottom-4 z-10 text-[11px] font-semibold tracking-[0.14em] text-stone-500 tabular-nums",
                props.side === "left" ? "left-4" : "right-4",
              ].join(" ")}
              aria-hidden="true"
            >
              {props.pageNumber}
            </span>
          )}
        </div>
      </div>

      <footer className="mobile-footer">
        <button
          type="button"
          onClick={props.onToc}
          className="mobile-toc-button"
          title="Table of contents"
        >
          TOC
        </button>

        <button
          type="button"
          onClick={props.onPrev}
          disabled={!props.canPrev}
          className="mobile-nav-button"
          aria-label="Previous page"
          title="Previous page"
        >
          <ChevronLeft className="text-[18px]" />
        </button>

        <PageInput
          value={props.pageLabel}
          onPage={props.onPage}
          className="w-14 rounded py-1 text-center text-[12px] font-bold tracking-widest text-stone-500 uppercase outline-0 focus-visible:text-stone-900"
        />

        <button
          type="button"
          onClick={props.onNext}
          disabled={!props.canNext}
          className="mobile-nav-button"
          aria-label="Next page"
          title="Next page"
        >
          <ChevronRight className="text-[18px]" />
        </button>

        <span className="mobile-hint ml-auto text-[9px] font-semibold tracking-[0.14em] text-stone-600 uppercase">
          Swipe or tap edges
        </span>
      </footer>
    </div>
  );
});

/** Only the visible page and its labels matter; handlers stay stable. */
export const MobileReader = memo(
  MobileReaderImpl,
  (prev, next) =>
    prev.wordmark === next.wordmark &&
    prev.page === next.page &&
    prev.pageKey === next.pageKey &&
    prev.pageNumber === next.pageNumber &&
    prev.side === next.side &&
    prev.direction === next.direction &&
    prev.pageLabel === next.pageLabel &&
    prev.canPrev === next.canPrev &&
    prev.canNext === next.canNext &&
    prev.bookmarked === next.bookmarked,
);
