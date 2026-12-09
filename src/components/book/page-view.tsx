import { memo } from "react";
import { component$, type QRL } from "@/lib/qwik-compat";
import { Artwork, type ArtKind } from "./artwork";
import { PlayIcon } from "./icons";
import type { Block, ChapterTheme, FooterItem, PageDef, TocLine } from "./types";

/**
 * Renders one page of the notebook.
 *
 * The page is presentational only: navigation and notes are handed in as QRL
 * callbacks so the same renderer works for the live book and the print view.
 * The paper background, outer padding and page shadow are provided by the
 * sheet component in `book.tsx`.
 */

type Props = {
  page: PageDef;
  onJump?: QRL<(page: string) => void>;
  onNote?: QRL<(text: string) => void>;
  /** Hides the footer / decoration when the page is used as a preview. */
  compact?: boolean;
};

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const BrandMark = component$<{ color: string }>(({ color }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 opacity-70"
    aria-hidden="true"
    style={{ color }}
  >
    <path d="M12 3l3.5 6.5L22 12l-6.5 2.5L12 21l-3.5-6.5L2 12l6.5-2.5z" fill="currentColor" opacity="0.85" />
  </svg>
));

const PageFooter = component$<{ items: FooterItem[]; accent: string }>(
  ({ items, accent }) => (
    <div className="mt-4 flex shrink-0 items-end justify-between gap-3 border-t border-stone-200/80 pt-2.5">
      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          <div key={index} className="text-[11.5px] leading-tight">
            <div className="font-bold text-stone-800">{item.label}</div>
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current"
                style={{ color: accent }}
              >
                {item.value}
              </a>
            ) : (
              <div style={{ color: accent }}>{item.value}</div>
            )}
          </div>
        ))}
      </div>
      <BrandMark color={accent} />
    </div>
  ),
);

const CodeBlock = component$<{
  filename: string;
  lines: string[];
  description?: string;
}>(({ filename, lines, description }) => (
  <div className="my-3">
    <div className="overflow-hidden rounded-md border border-stone-300 bg-[#fdfbf4] shadow-sm">
      <div className="flex items-center border-b border-stone-200 bg-[#f3efe2] px-3 py-2">
        <div className="flex gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f26b5e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f5c04a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#74c46b]" />
        </div>
        <span className="ml-2 truncate text-[9px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
          {filename}
        </span>
      </div>
      <pre className="book-scroll overflow-x-auto p-3 text-[11px] leading-[1.75] text-stone-700">
        <code>
          {lines.map((line, index) => (
            <span key={index} className="block whitespace-pre">
              {line || "\u00a0"}
            </span>
          ))}
        </code>
      </pre>
    </div>
    {description && (
      <p className="mt-2 text-[11px] leading-relaxed text-stone-500 italic">
        {description}
      </p>
    )}
  </div>
));

const Figure = component$<{
  art: ArtKind;
  caption?: string;
  ratio?: "wide" | "tall";
}>(({ art, caption, ratio = "wide" }) => (
  <figure className="my-3">
    <div
      className={`relative w-full overflow-hidden border border-stone-300/70 bg-stone-200 shadow-[0_10px_24px_-16px_#00000080] ${
        ratio === "wide" ? "aspect-[16/9]" : "aspect-[4/5]"
      }`}
    >
      <Artwork kind={art} grain />
    </div>
    {caption && (
      <figcaption className="mt-1.5 text-[10.5px] text-stone-500 italic">
        {caption}
      </figcaption>
    )}
  </figure>
));

/* ------------------------------------------------------------------ */
/* Block renderer                                                      */
/* ------------------------------------------------------------------ */

const BlockView = component$<{
  block: Block;
  theme: ChapterTheme;
  serif: boolean;
}>(({ block, theme, serif }) => {
  switch (block.type) {
    case "p":
      return (
        <p
          className={`mb-3 text-stone-700 ${
            serif
              ? "font-serif text-[14px] leading-[1.75]"
              : "text-[13.5px] leading-[1.55]"
          }`}
        >
          {block.text}
        </p>
      );

    case "h":
      return (
        <h3 className="mt-5 mb-1.5 text-[13px] font-bold text-stone-800 first:mt-0">
          {block.text}
        </h3>
      );

    case "bullets":
      return (
        <ul className="mt-1 mb-3 flex flex-col gap-2.5">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-2.5">
              <span className="mt-[6px] h-[5px] w-[5px] shrink-0 rounded-full bg-stone-700" />
              <div>
                <div className="text-[12.5px] leading-snug font-semibold text-stone-800">
                  {item.text}
                </div>
                {item.note && (
                  <div className="mt-0.5 text-[11px] leading-snug text-stone-400">
                    {item.note}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      );

    case "quote":
      return (
        <blockquote className="my-4 border-l-2 pl-4" style={{ borderColor: theme.accent }}>
          <p className="font-serif text-[13.5px] leading-relaxed text-stone-600 italic">
            {block.text}
          </p>
          {block.author && (
            <footer className="mt-1.5 text-right text-[10px] tracking-wide text-stone-400">
              — {block.author}
            </footer>
          )}
        </blockquote>
      );

    case "list":
      return (
        <ul className="my-1 flex flex-col">
          {block.items.map((item, index) => (
            <li
              key={index}
              className="flex items-baseline justify-between gap-3 border-l-2 py-1.5 pl-3"
              style={{ borderColor: item.accent ?? theme.accent }}
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-stone-800">
                  {item.title}
                </div>
                {item.subtitle && (
                  <div className="mt-0.5 text-[10.5px] leading-snug text-stone-500">
                    {item.subtitle}
                  </div>
                )}
              </div>
              {item.tag && (
                <div
                  className="shrink-0 text-[8.5px] font-semibold tracking-[0.12em] uppercase"
                  style={{ color: item.accent ?? theme.accent }}
                >
                  {item.tag}
                </div>
              )}
            </li>
          ))}
        </ul>
      );

    case "cards":
      return (
        <div className="my-2 flex flex-col gap-2.5">
          {block.items.map((item, index) => (
            <div
              key={index}
              className="flex items-stretch gap-3 overflow-hidden border border-stone-200/80 bg-white/30 p-2"
            >
              <div className="relative h-[64px] w-[86px] shrink-0 overflow-hidden border border-stone-200">
                <Artwork kind={item.art} grain={false} />
              </div>
              <div className="flex min-w-0 flex-col justify-center">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-bold text-stone-800">
                    {item.title}
                  </span>
                  {item.tag && (
                    <span
                      className="border px-1.5 py-[1px] text-[8px] font-semibold tracking-wide uppercase"
                      style={{
                        color: item.accent ?? theme.accent,
                        borderColor: item.accent ?? theme.accent,
                      }}
                    >
                      {item.tag}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[10.5px] leading-snug text-stone-500">
                  {item.subtitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      );

    case "gallery":
      return (
        <div
          className={`grid gap-x-3 gap-y-4 ${block.columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}
        >
          {block.items.map((item, index) => (
            <div
              key={index}
              style={{ transform: `rotate(${index % 2 === 0 ? -1.2 : 1.1}deg)` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden border border-stone-300 bg-stone-100 shadow-[inset_0_0_14px_#00000022,0_4px_10px_-6px_#00000040]">
                <Artwork kind={item.art} grain />
              </div>
              {item.label && (
                <div className="mt-1 text-center text-[9px] tracking-[0.14em] text-stone-400 uppercase">
                  {item.label}
                </div>
              )}
            </div>
          ))}
        </div>
      );

    case "figure":
      return <Figure art={block.art} caption={block.caption} ratio={block.ratio} />;

    case "code":
      return (
        <CodeBlock
          filename={block.filename}
          lines={block.lines}
          description={block.description}
        />
      );

    case "links":
      return (
        <div className="my-2 flex flex-col gap-2">
          {block.items.map((item, index) => (
            <div key={index} className="flex items-baseline justify-between gap-3">
              <span className="text-[11px] font-semibold text-stone-700">
                {item.label}
              </span>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate text-[11px] underline decoration-transparent hover:decoration-current"
                  style={{ color: theme.accent }}
                >
                  {item.value}
                </a>
              ) : (
                <span className="text-[11px] text-stone-500">{item.value}</span>
              )}
            </div>
          ))}
        </div>
      );

    case "stats":
      return (
        <div className="my-4 grid grid-cols-3 gap-2 border-y border-stone-200 py-3">
          {block.items.map((item, index) => (
            <div key={index}>
              <div
                className="font-serif text-lg font-semibold"
                style={{ color: theme.accent }}
              >
                {item.value}
              </div>
              <div className="text-[9px] tracking-[0.14em] text-stone-400 uppercase">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      );

    case "social":
      return (
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
          {block.items.map((item, index) => (
            <a
              key={index}
              href={item.href}
              target={item.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="text-[11px] font-semibold tracking-wide underline decoration-stone-300 underline-offset-4 hover:decoration-current"
              style={{ color: theme.accent }}
            >
              {item.label}
            </a>
          ))}
        </div>
      );

    case "video":
      return (
        <div className="my-3">
          <div className="group relative aspect-[16/10] w-full overflow-hidden border border-stone-300 bg-stone-800">
            <Artwork kind={block.art} grain />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/20 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                <PlayIcon className="ml-0.5 text-lg" />
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2.5 text-white">
              <div className="text-[12px] font-semibold">{block.title}</div>
              <div className="text-[9px] text-white/75">{block.meta}</div>
            </div>
          </div>
        </div>
      );

    case "callout":
      return (
        <div
          className="my-3 border-l-2 bg-white/40 px-3 py-2"
          style={{ borderColor: theme.accent }}
        >
          <div className="text-[11px] font-bold text-stone-800">{block.title}</div>
          <div className="mt-0.5 text-[11px] leading-snug text-stone-600">
            {block.text}
          </div>
        </div>
      );
  }
  return null;
});

/* ------------------------------------------------------------------ */
/* Table of contents page                                              */
/* ------------------------------------------------------------------ */

const TocPage = component$<{
  lines: TocLine[];
  breadcrumb?: string;
  onJump?: QRL<(page: string) => void>;
}>(({ lines, breadcrumb, onJump }) => (
  <div className="book-scroll toc-page h-full overflow-y-auto pb-2 pr-3">
    {breadcrumb && (
      <div className="toc-breadcrumb mb-3 truncate text-[11px] text-stone-400 italic">{breadcrumb}</div>
    )}
    <div className="flex flex-col">
      {lines.map((line, index) => {
        const target = line.target;
        const clickable = Boolean(target && line.page && onJump);
        /* "Main" rows are the big section entries; their page number is bold.
           Sub-section numbers stay light, and both sit in the same column. */
        const main = line.level === 1;
        /*
         * Title and page number are two flex children: the title takes the
         * remaining width, the number sits in a fixed, right-aligned column.
         * Indentation is applied to the title only, so every number lands on
         * the same vertical line regardless of its section level.
         */
        const titleClass =
          line.level === 0
            ? "font-display text-[10px] font-bold tracking-[0.18em] text-stone-500 uppercase"
            : line.level === 1
              ? "font-display text-[18px] leading-tight font-bold tracking-tight text-stone-900"
              : line.level === 2
                ? "text-[15px] leading-snug font-light text-stone-600"
                : "ml-2 border-l border-stone-200 pl-4 text-[12.5px] leading-snug font-light text-stone-500";

        const content = (
          <>
            <span className={`min-w-0 flex-1 ${titleClass}`}>{line.text}</span>
            {main ? (
              <span className="w-8 shrink-0 text-right text-[12.5px] font-bold text-stone-600 tabular-nums">
                {line.page ?? ""}
              </span>
            ) : (
              <span className="w-8 shrink-0 text-right text-[12px] font-normal text-stone-400 tabular-nums">
                {line.page ?? ""}
              </span>
            )}
          </>
        );

        const spacing =
          line.level === 0
            ? "mt-6 first:mt-0 pb-0.5"
            : line.level === 1
              ? "pb-2"
              : line.level === 2
                ? "pt-1 pb-1"
                : "py-[5px]";

        /* -mx-1 px-1 on every row (not only clickable ones) keeps the page
           numbers on one straight vertical line regardless of whether the
           row is a link, and the hover box cannot shift the column. */
        const base = `toc-row toc-level-${line.level} -mx-1 flex w-full items-baseline gap-3 px-1 text-left`;
        // Only rows that resolve to a page get the hover affordance.
        const rowClass = clickable
          ? `${base} ${spacing} cursor-pointer rounded-sm transition-colors hover:bg-stone-200/50`
          : `${base} ${spacing}`;

        if (!clickable) {
          return (
            <div key={index} className={rowClass}>
              {content}
            </div>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={() => onJump?.(line.page as string)}
            className={rowClass}
          >
            {content}
          </button>
        );
      })}
    </div>
  </div>
));

/* ------------------------------------------------------------------ */
/* Page shell                                                          */
/* ------------------------------------------------------------------ */

const PageViewImpl = component$<Props>((props) => {
  const { page } = props;

  /* --------------------------- chapter art ------------------------ */
  if (page.kind === "chapter") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-page">
        <div className="absolute inset-0">
          <Artwork kind={page.theme.art} grain />
        </div>
        {/* Feather the artwork into the paper, like a printed illustration */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,#fafbed_96%)]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div
            className="script max-w-full text-[clamp(38px,4.2vw,58px)] leading-none"
            style={{
              color: page.theme.accent,
              textShadow: "0 1px 16px #ffffffd9, 0 0 4px #ffffffb3",
            }}
          >
            {page.theme.title}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ blank --------------------------- */
  if (page.kind === "blank") {
    return <div className="h-full w-full" />;
  }

  /* ------------------------------- TOC ---------------------------- */
  if (page.kind === "toc") {
    return <TocPage lines={page.lines} breadcrumb={page.breadcrumb} onJump={props.onJump} />;
  }

  /* ------------------------------- end ---------------------------- */
  if (page.kind === "end") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <Artwork kind="dunes" grain={false} />
        </div>
        <div className="relative z-10 flex flex-col items-center px-6 text-center">
          <div className="script text-[clamp(44px,4vw,58px)]" style={{ color: page.theme.accent }}>
            The End
          </div>
          <div className="mt-4 max-w-[26ch] font-serif text-[13px] leading-relaxed text-stone-600 italic">
            Thank you for reading. Replace these pages with your own work and the
            notebook is ready to share.
          </div>
          <div className="mt-6 flex items-center gap-4 text-[9.5px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
            {/* A full page reload is intentional: it returns the reader to the
                shelf, which a client-side link would not do. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="underline decoration-stone-300 underline-offset-4 hover:decoration-current">
              Home
            </a>
            <span className="h-3 border-l border-stone-300" />
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-stone-300 underline-offset-4 hover:decoration-current"
            >
              Source
            </a>
          </div>
        </div>
      </div>
    );
  }

  /* ----------------------------- content -------------------------- */
  const serif = page.serif ?? false;
  return (
    <div className="relative flex h-full w-full flex-col">
      {page.note && (
        <button
          type="button"
          title="Open the original note"
          onClick={() => {
            if (page.note) props.onNote?.(page.note.text);
          }}
          className="note-cutout absolute -top-1 right-0 z-20 h-10 w-10 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:rotate-2"
          aria-label="Open the original note"
        >
          <span className="absolute inset-1.5 border border-stone-300/60" />
          <span className="absolute top-0 left-1/2 h-2 w-5 -translate-x-1/2 bg-[#e8d7a8]/80" />
        </button>
      )}

      <header className="shrink-0">
        {page.title && (
          <h2
            className="text-[20px] leading-[1.3] font-bold"
            style={{ color: page.theme.accent }}
          >
            {page.title}
          </h2>
        )}
        {page.subtitle && (
          <div className="mt-0.5 text-[11.5px] text-stone-700">{page.subtitle}</div>
        )}
        {page.meta && <div className="mt-0.5 text-[11px] text-stone-700">{page.meta}</div>}
      </header>

      <div className="book-scroll page-body mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
        {page.blocks.map((block, index) => (
          <BlockView key={index} block={block} theme={page.theme} serif={serif} />
        ))}

        {/* Printed end mark. It is pushed to the foot of short pages so a
            half-empty page reads as a finished page rather than a mistake. */}
        {!props.compact && (
          <div className="page-end-mark mt-auto" aria-hidden="true">
            <span />
            <svg viewBox="0 0 24 12" className="h-2.5 w-5">
              <path
                d="M12 1l2.1 5-2.1 5-2.1-5z"
                fill="currentColor"
                opacity="0.8"
              />
            </svg>
            <span />
          </div>
        )}
      </div>

      {page.footer && !props.compact && (
        <PageFooter items={page.footer} accent={page.theme.accent} />
      )}
    </div>
  );
});

/**
 * Pages are immutable content objects, so a flip only needs to re-render the
 * two sides that actually change. Callbacks are stable in behaviour (they read
 * the reader's signals by reference), so their identity is ignored here.
 */
export const PageView = memo(
  PageViewImpl,
  (prev, next) => prev.page === next.page && prev.compact === next.compact,
);
