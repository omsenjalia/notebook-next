/**
 * Shared types for the reusable book component.
 *
 * Nothing in `src/components/book` imports the demo content directly: a page
 * is just data, so the same renderer works for the live book, the mobile
 * reader and the print view. Replace `notebook/data.ts` to make it yours.
 */

import type { ArtKind } from "./artwork";

export type ChapterTheme = {
  accent: string;
  soft: string;
  art: ArtKind;
  number: string;
  title: string;
  subtitle: string;
};

export type FooterItem = {
  label: string;
  value: string;
  href?: string;
};

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "bullets"; items: { text: string; note?: string }[] }
  | { type: "quote"; text: string; author?: string }
  | {
      type: "list";
      items: { title: string; subtitle?: string; tag?: string; accent?: string }[];
    }
  | {
      type: "cards";
      items: {
        title: string;
        subtitle: string;
        tag?: string;
        art: ArtKind;
        accent?: string;
      }[];
    }
  | {
      type: "gallery";
      items: { art: ArtKind; label?: string }[];
      columns?: 2 | 3;
    }
  | { type: "figure"; art: ArtKind; caption?: string; ratio?: "wide" | "tall" }
  | {
      type: "code";
      filename: string;
      lines: string[];
      description?: string;
    }
  | {
      type: "links";
      items: { label: string; value: string; href?: string }[];
    }
  | {
      type: "stats";
      items: { label: string; value: string }[];
    }
  | { type: "social"; items: { label: string; href: string }[] }
  | {
      type: "video";
      title: string;
      meta: string;
      art: ArtKind;
    }
  | { type: "callout"; title: string; text: string };

export type PageDef =
  | { kind: "blank" }
  | { kind: "toc"; lines: TocLine[]; breadcrumb?: string }
  | {
      kind: "chapter";
      theme: ChapterTheme;
      caption: string;
      key?: string;
    }
  | {
      kind: "content";
      theme: ChapterTheme;
      title?: string;
      subtitle?: string;
      meta?: string;
      eyebrow?: string;
      blocks: Block[];
      footer?: FooterItem[];
      serif?: boolean;
      note?: { text: string };
      key?: string;
    }
  | {
      kind: "end";
      theme: ChapterTheme;
    };

export type Spread = { left: PageDef; right: PageDef };

export type TocLine = {
  level: 0 | 1 | 2 | 3;
  text: string;
  page?: string;
  target?: string;
};

/** Text shown on the inside title page of the cover. */
export type BookBrand = {
  wordmark: string;
  tagline: string;
};

/**
 * Everything the reader needs. `cover` is the spread that is visible first
 * (left = inside title page area, right = first table-of-contents page);
 * `leaves` are the sheets that follow, in reading order.
 */
export type BookContent = {
  brand: BookBrand;
  cover: Spread;
  leaves: Spread[];
  /** Optional keyword -> printed page lookup for the page box ("bio", "projects"). */
  pageIndex?: Record<string, string>;
};
