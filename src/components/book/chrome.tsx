import { component$, type QRL } from "@/lib/qwik-compat";
import {
  BookmarkAdd,
  BookmarkFilled,
  ChevronLeft,
  ChevronRight,
  ChevronsLeftEnd,
  ChevronsRight,
  CloseIcon,
  DownloadIcon,
  LinkIcon,
} from "./icons";
import { PageInput } from "./page-input";

/* ------------------------------------------------------------------ */
/* Top bar: TOC | BOOKMARKS ................ link & bookmark actions   */
/* ------------------------------------------------------------------ */

export type Bookmark = { spread: number; label: string; page: string };

export const TopBar = component$<{
  visible: boolean;
  panelOpen: boolean;
  bookmarked: boolean;
  bookmarks: Bookmark[];
  onToc: QRL<() => void>;
  onBookmarks: QRL<() => void>;
  onCopyLink: QRL<() => void>;
  onToggleBookmark: QRL<() => void>;
  onJump: QRL<(page: string) => void>;
  onRemoveBookmark: QRL<(spread: number) => void>;
}>((props) => (
  <div
    className={[
      "relative z-[1200] flex min-h-6 w-full flex-row items-center justify-between px-4 transition-opacity duration-500",
      props.visible ? "opacity-100" : "pointer-events-none opacity-0",
    ].join(" ")}
  >
    <div className="relative flex w-fit flex-row items-center gap-2">
      <button
        type="button"
        onClick={props.onToc}
        className="font-display cursor-pointer rounded-sm text-sm font-bold tracking-widest text-stone-600 uppercase transition-colors duration-300 hover:text-stone-900 hover:underline"
        title="Open the table of contents"
      >
        TOC
      </button>
      <div className="h-4 border-l border-stone-400" />
      <button
        type="button"
        onClick={props.onBookmarks}
        className="font-display cursor-pointer rounded-sm text-sm font-bold tracking-widest text-stone-600 uppercase transition-colors duration-300 hover:text-stone-900 hover:underline"
        aria-expanded={props.panelOpen}
      >
        Bookmarks
      </button>

      {/* Bookmarks panel --------------------------------------------- */}
      {props.panelOpen && (
        <div className="absolute top-8 left-24 z-[1300] w-72 max-w-[70vw]">
          <div className="rounded-b-md border-2 border-t-0 border-stone-500 bg-page py-3 text-sm text-stone-500 shadow-xl">
            <div className="px-4">
              <h2 className="mb-2 text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase">
                Saved bookmarks
              </h2>
              <div className="mb-1 w-full border-t border-stone-300" />
            </div>
            {props.bookmarks.length === 0 ? (
              <div className="flex h-28 flex-col items-center justify-center gap-1.5 px-4 text-center">
                <p className="text-[12px] text-stone-400 italic">
                  No bookmarks saved yet.
                </p>
                <p className="text-[10px] text-stone-400">
                  Use the bookmark icon while reading.
                </p>
              </div>
            ) : (
              <ul className="book-scroll max-h-64 overflow-y-auto px-2">
                {props.bookmarks.map((bookmark) => (
                  <li key={bookmark.spread} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => props.onJump("spread:" + bookmark.spread)}
                      className="flex min-w-0 flex-1 flex-col items-start rounded px-2 py-1.5 text-left transition-colors hover:bg-stone-200/60"
                    >
                      <span className="w-full truncate text-[12px] font-semibold text-stone-700">
                        {bookmark.label}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Page {bookmark.page}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => props.onRemoveBookmark(bookmark.spread)}
                      className="cursor-pointer p-1 text-stone-300 transition-colors hover:text-stone-600"
                      aria-label="Remove bookmark"
                      title="Remove bookmark"
                    >
                      <CloseIcon className="text-[10px]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 border-t border-stone-200 px-4 pt-2">
              <span className="text-[9px] tracking-[0.14em] text-stone-400 uppercase">
                {props.bookmarks.length} saved · stored in this browser
              </span>
            </div>
          </div>
        </div>
      )}
    </div>

    <div className="flex flex-row items-center justify-end gap-2">
      <button
        type="button"
        onClick={props.onCopyLink}
        className="icon-action cursor-pointer text-[22px] text-stone-600 hover:text-stone-900"
        aria-label="Copy the link to this page"
        title="Copy the link to this page"
      >
        <LinkIcon />
      </button>
      <button
        type="button"
        onClick={props.onToggleBookmark}
        className={[
          "icon-action cursor-pointer text-[21px]",
          props.bookmarked
            ? "text-amber-600 hover:text-amber-700"
            : "text-stone-600 hover:text-stone-900",
        ].join(" ")}
        aria-label={props.bookmarked ? "Remove bookmark" : "Bookmark this page"}
        title={props.bookmarked ? "Remove bookmark" : "Bookmark this page"}
      >
        {props.bookmarked ? <BookmarkFilled /> : <BookmarkAdd />}
      </button>
    </div>
  </div>
));

/* ------------------------------------------------------------------ */
/* Bottom navigation                                                   */
/* ------------------------------------------------------------------ */

export const NavBar = component$<{
  visible: boolean;
  pageLabel: string;
  canPrev: boolean;
  canNext: boolean;
  onStart: QRL<() => void>;
  onPrev: QRL<() => void>;
  onNext: QRL<() => void>;
  onEnd: QRL<() => void>;
  onPage: QRL<(value: string) => void>;
  onPrint: QRL<() => void>;
}>((props) => (
  <div
    className={[
      "flex min-h-6 w-full flex-row items-center justify-end gap-2 px-4 transition-opacity duration-500",
      props.visible ? "opacity-100" : "pointer-events-none opacity-0",
    ].join(" ")}
  >
    {/* Hidden on screen, shown when printing — like the original */}
    <button
      type="button"
      onClick={props.onPrint}
      className="hidden cursor-pointer items-center gap-1 p-1 text-[10px] font-semibold tracking-[0.16em] text-stone-400 uppercase hover:text-stone-800 print:flex"
      title="Print the notebook or save it as a PDF"
    >
      <DownloadIcon className="text-[13px]" />
      PDF
    </button>

    <div className="font-display flex flex-row items-center justify-center gap-0 text-xl font-bold tracking-widest text-stone-500 uppercase">
      <button
        type="button"
        onClick={props.onStart}
        disabled={!props.canPrev}
        className="cursor-pointer p-1 transition-colors hover:text-stone-900 disabled:cursor-not-allowed disabled:text-stone-500 disabled:opacity-50"
        title="Skip to start"
        aria-label="Skip to start"
      >
        <ChevronsLeftEnd />
      </button>
      <button
        type="button"
        onClick={props.onPrev}
        disabled={!props.canPrev}
        className="cursor-pointer p-1 transition-colors hover:text-stone-900 disabled:cursor-not-allowed disabled:text-stone-500 disabled:opacity-50"
        title="Previous page"
        aria-label="Previous page"
      >
        <ChevronLeft />
      </button>

      <PageInput
        value={props.pageLabel}
        onPage={props.onPage}
        className="w-16 rounded py-1 pt-1.5 text-center text-sm font-bold tracking-widest text-stone-500 uppercase transition-colors duration-300 outline-none hover:text-stone-900 hover:underline focus-visible:text-stone-900"
      />

      <button
        type="button"
        onClick={props.onNext}
        disabled={!props.canNext}
        className="cursor-pointer p-1 transition-colors hover:text-stone-900 disabled:cursor-not-allowed disabled:text-stone-500 disabled:opacity-50"
        title="Next page"
        aria-label="Next page"
      >
        <ChevronRight />
      </button>
      <button
        type="button"
        onClick={props.onEnd}
        disabled={!props.canNext}
        className="cursor-pointer p-1 transition-colors hover:text-stone-900 disabled:cursor-not-allowed disabled:text-stone-500 disabled:opacity-50"
        title="Skip to end"
        aria-label="Skip to end"
      >
        <ChevronsRight />
      </button>
    </div>
  </div>
));

/* ------------------------------------------------------------------ */
/* Toast                                                               */
/* ------------------------------------------------------------------ */

export const Toast = component$<{ message: string }>(({ message }) => (
  <div
    className={[
      "fixed bottom-8 left-1/2 z-[1400] -translate-x-1/2 rounded-full bg-stone-900 px-4 py-2 text-[11px] font-medium tracking-wide text-white shadow-xl transition-all duration-300",
      message
        ? "translate-y-0 opacity-100"
        : "pointer-events-none translate-y-1 opacity-0",
    ].join(" ")}
    role="status"
    aria-live="polite"
  >
    {message}
  </div>
));

/* ------------------------------------------------------------------ */
/* Original-note modal                                                 */
/* ------------------------------------------------------------------ */

export const NoteModal = component$<{
  text: string;
  onClose: QRL<() => void>;
}>(({ text, onClose }) => (
  <div
    className="fixed inset-0 z-[1500] flex items-center justify-center bg-stone-900/25 p-6 backdrop-blur-sm"
    onClick={onClose}
    role="presentation"
  >
    <div
      className="sticky-note relative w-full max-w-md -rotate-1 p-8 text-stone-800"
      onClick={(event) => event.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label="Original note"
    >
      <div className="absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 bg-white/40 shadow-sm backdrop-blur-sm" />
      <button
        type="button"
        onClick={onClose}
        className="absolute top-2 right-2 cursor-pointer rounded-full p-1 text-stone-500 hover:bg-stone-900/10"
        aria-label="Close note"
      >
        <CloseIcon className="text-[12px]" />
      </button>
      <div className="text-[9px] font-semibold tracking-[0.24em] text-stone-500 uppercase">
        Original note
      </div>
      <p className="mt-3 font-serif text-[15px] leading-relaxed text-stone-700">
        {text}
      </p>
      <div className="mt-6 text-[9px] tracking-wide text-stone-500/70 italic">
        Placeholder note — replace it in data.ts
      </div>
    </div>
  </div>
));

