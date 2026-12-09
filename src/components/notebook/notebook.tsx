"use client";

import { component$ } from "@/lib/qwik-compat";
import { BookReader } from "../book/reader";
import type { BookContent } from "../book/types";
import { BRAND, leaves, pageIndex, tocCoverPage } from "./data";

/**
 * Demo: the notebook shown on the home page.
 *
 * All of the behaviour lives in the reusable `BookReader` component. To make
 * this notebook yours, edit `data.ts` (brand, chapters, pages, TOC). To embed a
 * second notebook elsewhere, render another `BookReader` with different
 * content and a different `storageKey`.
 */
const content: BookContent = {
  brand: { wordmark: BRAND.wordmark, tagline: BRAND.tagline },
  cover: {
    left: { kind: "blank" },
    right: tocCoverPage,
  },
  leaves,
  pageIndex,
};

export const Notebook = component$(() => (
  <BookReader content={content} storageKey="notebook-bookmarks-v1" />
));
