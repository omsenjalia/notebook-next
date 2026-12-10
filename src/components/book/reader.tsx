"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  $,
  component$,
  isBrowser,
  useOnWindow,
  useSignal,
} from "@/lib/qwik-compat";
import { SpreadBook } from "./spread-book";
import { MobileReader } from "./mobile-reader";
import { MobileShelf, ShelfScene } from "./shelf";
import { NavBar, NoteModal, Toast, TopBar, type Bookmark } from "./chrome";
import { PageView } from "./page-view";
import type { BookContent, PageDef, Spread } from "./types";

/**
 * Reusable notebook reader.
 *
 * It owns every piece of state (shelf -> cover -> reading, turned sheets,
 * mobile page, bookmarks, deep links) and renders three presentations:
 *
 *   - desktop/tablet: the 3D two-page spread
 *   - phone: one page at a time, with swipe
 *   - print: a plain paginated layout
 *
 * Use it as a component:
 *   <BookReader content={{ brand, cover, leaves, pageIndex }} />
 */

type ReaderState = "shelf" | "opening" | "reading";

type Props = {
  content: BookContent;
  /** Where bookmarks are stored. Give each book a unique key. */
  storageKey?: string;
  /** Start on the shelf (default) or straight in the open book. */
  startOnShelf?: boolean;
  /** Called after the close animation finishes, so a host scene can take over. */
  onExit?: () => void;
};

const FLIP_STEP = 55; // ms between two sheets, like the original
const MOBILE_QUERY = "(max-width: 767px)";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Keep the `unflipped` class on sheets that have been turned back (the
    original keeps it in each leaf's DOM state), so only the sheet currently
    moving gets a fresh animation. */
const turnSheet = (set: ReadonlySet<number>, sheet: number, back: boolean) => {
  const next = new Set(set);
  if (back) next.add(sheet);
  else next.delete(sheet);
  return next;
};

const withTurnedSheets = (
  set: ReadonlySet<number>,
  from: number,
  target: number,
) => {
  let next = set;
  const dir = target > from ? 1 : -1;
  for (let i = 0; i < Math.abs(target - from); i++)
    next = turnSheet(next, dir < 0 ? from - i - 1 : from + i, dir < 0);
  return next;
};

/** Decorative pointer motion is skipped for people who asked for less motion. */
const wantsMotion = () =>
  !isBrowser || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Page label shown in the navigation box (desktop).
 * The cover spread is unnumbered ("TOC"); every spread after it shows the two
 * physical page numbers it contains.
 */
export const labelFor = (spread: number) =>
  spread === 0 ? "TOC" : `${spread * 2 - 1},${spread * 2}`;

const asPageNumber = (raw: string): number | null => {
  const match = raw.match(/\d+/);
  if (!match) return null;
  const page = Number(match[0]);
  return Number.isFinite(page) ? page : null;
};

/** Page number -> spread index. Pages 1 and 2 share spread 1. */
const spreadOfPage = (page: number, maxSpread: number) =>
  clamp(Math.ceil(page / 2), 0, maxSpread);

/** Read the page box: "toc", a keyword, or any number. */
const targetFromRaw = (
  raw: string,
  pageIndex: Record<string, string> | undefined,
  maxSpread: number,
): { spread: number; side: 0 | 1 } | null => {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (value === "toc" || value === "cover") return { spread: 0, side: 0 };

  const keyword = pageIndex?.[value];
  const page = asPageNumber(keyword ?? value);
  if (page === null) return null;
  if (page < 1) return { spread: 0, side: 0 };
  return { spread: spreadOfPage(page, maxSpread), side: page % 2 === 0 ? 1 : 0 };
};

const titleFor = (leaves: Spread[], spread: number): string => {
  if (spread === 0) return "Table of Contents";
  const current = leaves[spread - 1];
  if (!current) return "Notebook";
  for (const page of [current.right, current.left]) {
    if (page.kind === "content" && page.title) return page.title;
    if (page.kind === "chapter") return page.theme.title;
    if (page.kind === "end") return "The End";
  }
  return "Notebook";
};

const mobilePageIndex = (flipped: number, side: 0 | 1) =>
  flipped === 0 ? 0 : (flipped - 1) * 2 + 1 + side;

export const BookReader = component$<Props>((props) => {
  const { content } = props;
  const { brand, cover, leaves } = content;
  const MAX_SPREAD = leaves.length;
  const startOnShelf = props.startOnShelf !== false;

  const view = useSignal<ReaderState>(startOnShelf ? "shelf" : "reading");
  const open = useSignal(!startOnShelf);
  const flipped = useSignal(0);
  /** Sheets that have been turned back; only these get the `unflipped` class.
      Marking a whole range made 8-10 sheets animate at the same time. */
  const unflippedSheets = useSignal<ReadonlySet<number>>(new Set());
  /** The destination of the current flip sequence. Rapid clicks add to this
      instead of being lost while `flipped` is still catching up. */
  const desiredSpread = useRef(0);
  /** On phones a spread is shown as two pages: 0 = left, 1 = right. */
  const mobileSide = useSignal<0 | 1>(0);
  const direction = useSignal<"next" | "prev">("next");
  const panelOpen = useSignal(false);
  const toast = useSignal("");
  const noteText = useSignal("");
  const bookmarks = useSignal<Bookmark[]>([]);
  const isMobile = useSignal(false);
  /** True once bookmarks have been read, so we never persist the empty default. */
  const storageReady = useSignal(false);

  const stageRef = useSignal<HTMLElement | undefined>(undefined);
  const shelfRef = useSignal<HTMLElement | undefined>(undefined);
  const toastTimer = useSignal<ReturnType<typeof setTimeout> | undefined>(undefined);
  const flipTimers = useSignal<ReturnType<typeof setTimeout>[]>([]);
  const viewTimers = useSignal<ReturnType<typeof setTimeout>[]>([]);
  const flipToken = useSignal(0);
  /* Tilt coalescing. Raw mouse streams (a gaming mouse fires far more events
     than frames) used to run a rect read plus a style write per event, which
     restyled the whole preserve-3d scene every time and stalled page turns.
     Plain refs on purpose: signals would re-render the reader per move. */
  const tiltPoint = useRef<{ x: number; y: number } | null>(null);
  const tiltRaf = useRef(0);

  const storeKey = props.storageKey ?? "notebook-bookmarks-v1";
  /** Latest host callback; a changing prop must not stale-close the host. */
  const exitRef = useRef(props.onExit);
  exitRef.current = props.onExit;

  const setShelfRef = useCallback(
    (element: HTMLDivElement | null) => {
      shelfRef.value = element ?? undefined;
    },
    [shelfRef],
  );
  const setStageRef = useCallback(
    (element: HTMLDivElement | null) => {
      stageRef.value = element ?? undefined;
    },
    [stageRef],
  );

  const showToast = $((message: string) => {
    toast.value = message;
    if (toastTimer.value) clearTimeout(toastTimer.value);
    toastTimer.value = setTimeout(() => {
      toast.value = "";
    }, 2400);
  });

  /* ------------------------------ page maths ----------------------- */

  /* Spread 0 shows the TOC page on the right. Later spreads map to a leaf. */
  const mobilePage: PageDef =
    flipped.value === 0
      ? cover.right
      : (leaves[flipped.value - 1]?.[mobileSide.value === 0 ? "left" : "right"] ??
        cover.right);

  const mobileNumber =
    flipped.value === 0 ? undefined : String(flipped.value * 2 - 1 + mobileSide.value);

  const mobileKey = flipped.value === 0 ? "toc" : `${flipped.value}-${mobileSide.value}`;

  const mobileLabel = flipped.value === 0 ? "TOC" : (mobileNumber as string);

  const totalMobilePages = leaves.length * 2 + 1;

  /* ------------------------------ navigation ----------------------- */

  const goTo = $((targetRaw: number, options?: { animate?: boolean; page?: number }) => {
    const target = clamp(Math.round(targetRaw), 0, MAX_SPREAD);
    const animate = options?.animate !== false;
    desiredSpread.current = target;

    if (view.value !== "reading") view.value = "reading";
    if (!open.value) open.value = true;

    flipTimers.value.forEach(clearTimeout);
    flipTimers.value = [];
    flipToken.value += 1;

    if (isBrowser) {
      const printed = options?.page ?? (target === 0 ? undefined : target * 2 - 1);
      const url = printed
        ? `${window.location.pathname}?page=${printed}`
        : window.location.pathname;
      window.history.replaceState(null, "", url);
    }

    const from = flipped.value;
    const distance = Math.abs(target - from);

    if (from === 0 && target === 0) {
      mobileSide.value = 0;
      return;
    }

    if (target === 0) mobileSide.value = 0;
    direction.value = target >= from ? "next" : "prev";

    if (!animate || distance === 0) {
      flipped.value = target;
      unflippedSheets.value = withTurnedSheets(unflippedSheets.value, from, target);
      return;
    }

    /* One sheet at a time, like the original reader (h * 50ms). Turning all
       the crossed sheets at once made a page-box jump look like a teleport. */
    const token = flipToken.value;
    const dir = target > from ? 1 : -1;
    for (let h = 1; h <= distance; h++) {
      const next = from + h * dir;
      /* Turning forward flips the sheet we are entering (`next - 1`);
         turning back unflips the sheet we are leaving (`next`). */
      const sheet = dir < 0 ? next : next - 1;
      flipTimers.value.push(
        setTimeout(() => {
          if (token !== flipToken.value) return;
          flipped.value = next;
          unflippedSheets.value = turnSheet(unflippedSheets.value, sheet, dir < 0);
        }, h * FLIP_STEP),
      );
    }
  });

  const openFromShelf = $(() => {
    /* A click while the close sequence is still running must be able to
       reopen; the old `view === reading` guard swallowed that click. */
    if (open.value && view.value === "reading") return;
    viewTimers.value.forEach(clearTimeout);
    viewTimers.value = [];
    view.value = "opening";
    if (isMobile.value) {
      view.value = "reading";
      open.value = true;
      return;
    }
    viewTimers.value.push(
      setTimeout(() => {
        open.value = true;
      }, 260),
    );
    viewTimers.value.push(
      setTimeout(() => {
        view.value = "reading";
      }, 900),
    );
  });

  const closeBook = $(() => {
    open.value = false;
    panelOpen.value = false;
    desiredSpread.current = 0;
    flipTimers.value.forEach(clearTimeout);
    flipTimers.value = [];
    viewTimers.value.forEach(clearTimeout);
    viewTimers.value = [];

    if (isBrowser) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    if (isMobile.value) {
      mobileSide.value = 0;
      viewTimers.value.push(
        setTimeout(() => {
          flipped.value = 0;
          unflippedSheets.value = new Set();
          view.value = "shelf";
          exitRef.current?.();
        }, 220),
      );
      return;
    }

    /* Let the cover start closing, then turn the sheets back one by one. */
    const steps = flipped.value;
    direction.value = "prev";
    for (let h = 1; h <= steps; h++) {
      const sheet = steps - h;
      viewTimers.value.push(
        setTimeout(() => {
          flipped.value = sheet;
          unflippedSheets.value = turnSheet(unflippedSheets.value, sheet, true);
        }, 420 + (h - 1) * FLIP_STEP),
      );
    }
    viewTimers.value.push(
      setTimeout(() => {
        unflippedSheets.value = new Set();
        mobileSide.value = 0;
        view.value = "shelf";
        exitRef.current?.();
      }, 420 + Math.max(steps - 1, 0) * FLIP_STEP + 1050),
    );
  });

  const toggleCover = $(() => {
    if (open.value) closeBook();
    else openFromShelf();
  });

  const nextPage = $(() => {
    if (open.value && desiredSpread.current < MAX_SPREAD) {
      direction.value = "next";
      mobileSide.value = 0;
      goTo(desiredSpread.current + 1);
    }
  });

  const previousPage = $(() => {
    if (!open.value) return;
    if (desiredSpread.current <= 0) closeBook();
    else {
      direction.value = "prev";
      mobileSide.value = 0;
      goTo(desiredSpread.current - 1);
    }
  });

  const nextMobile = $(() => {
    direction.value = "next";
    if (flipped.value === 0) {
      mobileSide.value = 0;
      goTo(1, { page: 1, animate: false });
    } else if (mobileSide.value === 0) {
      mobileSide.value = 1;
      if (isBrowser) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}?page=${flipped.value * 2}`,
        );
      }
    } else if (flipped.value < MAX_SPREAD) {
      mobileSide.value = 0;
      goTo(flipped.value + 1, { animate: false });
    }
  });

  const prevMobile = $(() => {
    direction.value = "prev";
    if (flipped.value === 0) return;
    if (mobileSide.value === 1) {
      mobileSide.value = 0;
      if (isBrowser) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}?page=${flipped.value * 2 - 1}`,
        );
      }
    } else if (flipped.value === 1) {
      mobileSide.value = 0;
      goTo(0, { animate: false });
    } else {
      mobileSide.value = 1;
      goTo(flipped.value - 1, { animate: false });
    }
  });

  const jump = $((raw: string) => {
    if (raw.startsWith("spread:")) {
      mobileSide.value = 0;
      goTo(Number(raw.slice(7)));
    } else {
      const target = targetFromRaw(raw, content.pageIndex, MAX_SPREAD);
      if (!target) return;
      mobileSide.value = target.side;
      goTo(target.spread);
    }
    panelOpen.value = false;
  });

  const submitPage = $((raw: string) => {
    const target = targetFromRaw(raw, content.pageIndex, MAX_SPREAD);
    if (!target) return;
    direction.value = mobilePageIndex(flipped.value, mobileSide.value) < target.spread * 2 ? "next" : "prev";
    mobileSide.value = target.side;
    goTo(target.spread);
  });

  /* ------------------------------ bookmarks ------------------------ */

  const toggleBookmark = $(() => {
    const spread = flipped.value;
    if (bookmarks.value.some((bookmark) => bookmark.spread === spread)) {
      bookmarks.value = bookmarks.value.filter((b) => b.spread !== spread);
      showToast("Bookmark removed");
      return;
    }
    bookmarks.value = [
      ...bookmarks.value,
      { spread, label: titleFor(leaves, spread), page: labelFor(spread) },
    ].sort((a, b) => a.spread - b.spread);
    showToast("Page bookmarked");
  });

  const removeBookmark = $((spread: number) => {
    bookmarks.value = bookmarks.value.filter((b) => b.spread !== spread);
    showToast("Bookmark removed");
  });

  const copyLink = $(() => {
    const spread = flipped.value;
    const base = isBrowser
      ? window.location.origin + window.location.pathname
      : "https://example.com/";
    const printed =
      spread === 0 ? undefined : spread * 2 - 1 + (isMobile.value ? mobileSide.value : 0);
    const url = printed ? `${base}?page=${printed}` : base;

    /* Clipboard API first, legacy execCommand as a fallback for browsers or
       contexts where the async API is blocked. */
    const copyText = async (text: string) => {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          /* fall through */
        }
      }
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(area);
        return copied;
      } catch {
        return false;
      }
    };

    if (isBrowser) {
      copyText(url).then(
        (copied) =>
          showToast(copied ? "Link copied to clipboard" : `Copy this link: ${url}`),
      );
    } else {
      showToast(url);
    }
  });

  const printBook = $(() => {
    if (isBrowser) window.print();
  });

  const openNote = $((text: string) => {
    noteText.value = text;
  });

  /* ------------------------------ side effects --------------------- */

  useEffect(() => {
    if (!isBrowser || !storageReady.value) return;
    try {
      window.localStorage.setItem(storeKey, JSON.stringify(bookmarks.value));
    } catch {
      /* storage can be full or blocked */
    }
  }, [bookmarks.value, storageReady.value, storeKey]);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    isMobile.value = media.matches;
    const onChange = (event: MediaQueryListEvent) => {
      isMobile.value = event.matches;
    };
    media.addEventListener("change", onChange);

    try {
      const stored = window.localStorage.getItem(storeKey);
      if (stored) {
        const parsed = JSON.parse(stored) as Bookmark[];
        if (Array.isArray(parsed)) {
          bookmarks.value = parsed.filter(
            (bookmark) =>
              typeof bookmark?.spread === "number" &&
              typeof bookmark?.label === "string" &&
              typeof bookmark?.page === "string",
          );
        }
      }
    } catch {
      /* ignore malformed storage */
    }

    storageReady.value = true;

    const params = new URLSearchParams(window.location.search);
    const page = params.get("page");
    const wantsBookmarks =
      params.get("open_bookmarks") === "true" || params.get("bookmarks") === "1";

    const timers: ReturnType<typeof setTimeout>[] = [];

    if (page) {
      const target = targetFromRaw(page, content.pageIndex, MAX_SPREAD);
      if (target) {
        mobileSide.value = target.side;
        view.value = "opening";
        open.value = true;
        timers.push(
          setTimeout(() => {
            view.value = "reading";
            goTo(target.spread, { animate: false, page: asPageNumber(page) ?? undefined });
          }, 500),
        );
      }
    }

    if (wantsBookmarks) {
      timers.push(
        setTimeout(() => {
          view.value = "reading";
          open.value = true;
          panelOpen.value = true;
        }, page ? 1200 : 500),
      );
    }

    return () => {
      media.removeEventListener("change", onChange);
      timers.forEach(clearTimeout);
      flipTimers.value.forEach(clearTimeout);
      viewTimers.value.forEach(clearTimeout);
      if (toastTimer.value) clearTimeout(toastTimer.value);
      if (tiltRaf.current) cancelAnimationFrame(tiltRaf.current);
    };
    // Runs once on mount: restore bookmarks and open any deep-linked page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * Two pointer effects, both native (no animation library):
   *  - while closed, a soft spotlight follows the pointer across the shelf;
   *  - while reading, the open book tilts a couple of degrees in 3D.
   *
   * The tilt is coalesced to one update per animation frame and only written
   * when the angle actually changes, so moving the mouse never restyles the
   * book more than once per frame.
   */
  useOnWindow(
    "pointermove",
    $((event: PointerEvent) => {
      if (event.pointerType === "touch" || !wantsMotion()) return;

      if (!open.value) {
        const shelf = shelfRef.value;
        if (!shelf) return;
        const spotlight = shelf.querySelector<HTMLElement>(".shelf-spotlight");
        if (!spotlight) return;
        const sr = shelf.getBoundingClientRect();
        if (sr.width === 0) return;
        /* The highlight is one pre-rasterised disc that only translates, so we
           hand it a damped, clamped offset from the shelf centre instead of a
           gradient position (which would repaint the whole layer). */
        const dx = clamp((event.clientX - (sr.left + sr.width / 2)) * 0.16, -170, 170);
        const dy = clamp((event.clientY - (sr.top + sr.height / 2)) * 0.16, -120, 120);
        spotlight.style.setProperty("--spot-x", `${dx.toFixed(1)}px`);
        spotlight.style.setProperty("--spot-y", `${dy.toFixed(1)}px`);
        return;
      }

      tiltPoint.current = { x: event.clientX, y: event.clientY };
      if (tiltRaf.current) return;
      tiltRaf.current = requestAnimationFrame(() => {
        tiltRaf.current = 0;
        const point = tiltPoint.current;
        tiltPoint.current = null;
        const stage = stageRef.value;
        if (!point || !stage) return;
        const rect = stage.getBoundingClientRect();
        if (rect.width === 0) return;
        const nx = (point.x - rect.left) / rect.width - 0.5;
        const ny = (point.y - rect.top) / rect.height - 0.5;
        const ty = `${(nx * 2.4).toFixed(2)}deg`;
        const tx = `${(-ny * 1.6).toFixed(2)}deg`;
        if (stage.style.getPropertyValue("--tilt-y") !== ty)
          stage.style.setProperty("--tilt-y", ty);
        if (stage.style.getPropertyValue("--tilt-x") !== tx)
          stage.style.setProperty("--tilt-x", tx);
      });
    }),
  );

  useOnWindow(
    "keydown",
    $((event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (event.key === "Escape") {
        noteText.value = "";
        panelOpen.value = false;
        return;
      }
      if (noteText.value || panelOpen.value) return;

      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        if (view.value === "shelf") openFromShelf();
        else if (isMobile.value) nextMobile();
        else nextPage();
      } else if (event.key === "ArrowLeft") {
        if (view.value !== "shelf" && open.value) {
          if (isMobile.value) prevMobile();
          else previousPage();
        }
      } else if (event.key === "ArrowDown") {
        if (open.value) closeBook();
      }
    }),
  );

  const coverSpread: Spread = cover;
  const stageClass =
    view.value === "shelf"
      ? "is-shelf"
      : view.value === "opening"
        ? "is-opening"
        : "is-reading";

  const bookmarked = bookmarks.value.some((b) => b.spread === flipped.value);

  return (
    <main className="library relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="screen-only relative flex h-full w-full max-w-[68rem] flex-col items-center justify-center p-4">
        {/* Desktop / tablet: two-page spread --------------------------- */}
        <div className="desktop-reader hidden h-full max-h-[80vh] w-full flex-col items-center justify-center gap-1 md:flex">
          <TopBar
            visible={open.value}
            panelOpen={panelOpen.value}
            bookmarked={bookmarked}
            bookmarks={bookmarks.value}
            onToc={$(() => {
              mobileSide.value = 0;
              goTo(0);
            })}
            onBookmarks={$(() => {
              panelOpen.value = !panelOpen.value;
            })}
            onCopyLink={copyLink}
            onToggleBookmark={toggleBookmark}
            onJump={jump}
            onRemoveBookmark={removeBookmark}
          />

          <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center">
            {/*
             * The shelf lives inside the same box as the book stage, so its
             * plank can be aligned to the bottom edge of the scaled book with
             * percentages instead of magic viewport offsets.
             */}
            <div className="shelf-frame" ref={setShelfRef}>
              <ShelfScene visible={view.value !== "reading"} brand={brand} />
            </div>

            <div
              ref={setStageRef}
              className={["book-stage", stageClass].join(" ")}
              onMouseLeave={(event) => {
                (event.currentTarget as HTMLElement).style.setProperty("--tilt-y", "0deg");
                (event.currentTarget as HTMLElement).style.setProperty("--tilt-x", "0deg");
              }}
            >
              <SpreadBook
                brand={brand}
                open={open.value}
                flipped={flipped.value}
                unflippedSheets={unflippedSheets.value}
                maxSpread={MAX_SPREAD}
                coverSpread={coverSpread}
                leaves={leaves}
                onCoverClick={toggleCover}
                onPrev={previousPage}
                onNext={nextPage}
                onClose={closeBook}
                onJump={jump}
                onNote={openNote}
              />
            </div>
          </div>

          <NavBar
            visible={open.value}
            pageLabel={labelFor(flipped.value)}
            canPrev={desiredSpread.current > 0}
            canNext={desiredSpread.current < MAX_SPREAD}
            onStart={$(() => {
              mobileSide.value = 0;
              goTo(0);
            })}
            onPrev={previousPage}
            onNext={nextPage}
            onEnd={$(() => goTo(MAX_SPREAD))}
            onPage={submitPage}
            onPrint={printBook}
          />
        </div>

        {/* Phone: shelf or single page -------------------------------- */}
        <div className="flex h-full w-full flex-col md:hidden">
          {view.value === "reading" ? (
            <MobileReader
              wordmark={brand.wordmark}
              page={mobilePage}
              pageKey={mobileKey}
              pageNumber={mobileNumber}
              side={mobileSide.value === 0 ? "left" : "right"}
              direction={direction.value}
              pageLabel={mobileLabel}
              canPrev={flipped.value > 0 || mobileSide.value > 0}
              canNext={mobilePageIndex(flipped.value, mobileSide.value) < totalMobilePages - 1}
              bookmarked={bookmarked}
              onPrev={prevMobile}
              onNext={nextMobile}
              onClose={closeBook}
              onToc={$(() => {
                mobileSide.value = 0;
                goTo(0);
              })}
              onJump={jump}
              onNote={openNote}
              onPage={submitPage}
              onBookmark={toggleBookmark}
              onCopyLink={copyLink}
            />
          ) : (
            <MobileShelf brand={brand} onOpen={openFromShelf} />
          )}
        </div>
      </div>

      {/* Print / PDF layout -------------------------------------------- */}
      <div className="print-only">
        <PrintView content={content} />
      </div>

      {noteText.value && (
        <NoteModal
          text={noteText.value}
          onClose={$(() => {
            noteText.value = "";
          })}
        />
      )}

      <Toast message={toast.value} />
    </main>
  );
});

/** Plain paginated version used by `window.print()` (and "Save as PDF"). */
const PrintView = component$<{ content: BookContent }>(({ content }) => {
  const spreads: Spread[] = [content.cover, ...content.leaves];
  return (
    <div className="text-stone-800">
      <div className="mb-6 border-b border-stone-300 pb-3">
        <div className="script text-4xl">{content.brand.wordmark}</div>
        <div className="text-xs text-stone-500">{content.brand.tagline}</div>
      </div>
      {spreads.map((spread, index) => (
        <div className="print-spread" key={index}>
          <div className="print-page relative">
            <PageView page={spread.left} />
            {index > 0 && (
              <span className="absolute bottom-3 left-4 text-[9px] tracking-[0.16em] text-stone-400">
                {index * 2 - 1}
              </span>
            )}
          </div>
          <div className="print-page relative">
            <PageView page={spread.right} />
            {index > 0 && (
              <span className="absolute right-4 bottom-3 text-[9px] tracking-[0.16em] text-stone-400">
                {index * 2}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});
