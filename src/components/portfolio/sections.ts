/**
 * The five books of the enchanting library.
 *
 * One spec per section, one builder for every BookContent. This is the only
 * file a portfolio owner needs to touch: names, palette and page copy live
 * here, and both the 3D scene and the reader are derived from it.
 *
 * Content is deliberately mixed: the section names and colours are real,
 * the page copy is placeholder text to replace later.
 */

import type { ArtKind } from "@/components/book/artwork";
import type {
  Block,
  BookContent,
  ChapterTheme,
  PageDef,
  Spread,
  TocLine,
} from "@/components/book/types";

export type SectionSpec = {
  id: string;
  title: string;
  tagline: string;
  colour: string;
  glow: string;
  art: ArtKind;
  pages: { title: string; key: string; blocks: Block[] }[];
};

export const SECTIONS: SectionSpec[] = [
  {
    id: "blog",
    title: "Blog",
    tagline: "Notes from the workbench",
    colour: "#d9793b",
    glow: "#ffb066",
    art: "editorial",
    pages: [
      {
        title: "Field Notes",
        key: "field-notes",
        blocks: [
          {
            type: "p",
            text: "Short entries on building things for the web: what worked, what broke, and what I would do differently next time.",
          },
          {
            type: "bullets",
            items: [
              { text: "Designing for the small screen first", note: "A working note" },
              { text: "Why the simplest animation is often the best", note: "A working note" },
              { text: "Notes on typography and rhythm", note: "A working note" },
            ],
          },
          {
            type: "quote",
            text: "A notebook is a place for unfinished thoughts, not a gallery of finished ones.",
            author: "A placeholder quote",
          },
        ],
      },
      {
        title: "Reading List",
        key: "reading-list",
        blocks: [
          { type: "p", text: "Books and articles that keep finding their way back onto this page." },
          {
            type: "list",
            items: [
              { title: "A book about systems", subtitle: "Placeholder reference", tag: "Reading" },
              { title: "A book about craft", subtitle: "Placeholder reference", tag: "Reading" },
              { title: "An essay about tools", subtitle: "Placeholder reference", tag: "Saved" },
            ],
          },
        ],
      },
      {
        title: "Process",
        key: "process",
        blocks: [
          { type: "p", text: "Sketches, rough cuts and the small decisions that never make it into the finished piece." },
          { type: "figure", art: "desk", caption: "A placeholder desk study", ratio: "wide" },
        ],
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    tagline: "Things made and shipped",
    colour: "#4e9a68",
    glow: "#8ce6a8",
    art: "blueprint",
    pages: [
      {
        title: "Selected Work",
        key: "selected-work",
        blocks: [
          { type: "p", text: "A small shelf of projects. Each one is a chance to try an idea properly rather than perfectly." },
          {
            type: "cards",
            items: [
              { title: "Project Title", subtitle: "A short placeholder description", tag: "Web", art: "blocks" },
              { title: "Another Project", subtitle: "A short placeholder description", tag: "Tool", art: "city" },
            ],
          },
        ],
      },
      {
        title: "Case Study",
        key: "case-study",
        blocks: [
          { type: "p", text: "The problem, the constraint, the detour, and the result. Written here as placeholder copy." },
          { type: "figure", art: "blueprint", caption: "A placeholder diagram", ratio: "wide" },
          {
            type: "stats",
            items: [
              { label: "Timeline", value: "6 weeks" },
              { label: "Role", value: "Design & build" },
              { label: "Outcome", value: "Shipped" },
            ],
          },
        ],
      },
      {
        title: "Experiments",
        key: "experiments",
        blocks: [
          {
            type: "gallery",
            items: [
              { art: "waves", label: "Study 01" },
              { art: "dunes", label: "Study 02" },
              { art: "botanical", label: "Study 03" },
            ],
          },
          { type: "p", text: "Small sketches kept for their own sake." },
        ],
      },
    ],
  },
  {
    id: "resume",
    title: "Resume",
    tagline: "A short version of the long story",
    colour: "#3f73b5",
    glow: "#7fb6ff",
    art: "desk",
    pages: [
      {
        title: "Profile",
        key: "profile",
        blocks: [
          { type: "p", text: "A builder who likes interfaces that feel considered and systems that stay out of the way." },
          { type: "links", items: [{ label: "Email", value: "hello@example.com", href: "mailto:hello@example.com" }] },
        ],
      },
      {
        title: "Experience",
        key: "experience",
        blocks: [
          {
            type: "list",
            items: [
              { title: "Role Title", subtitle: "Studio Name · 2024 — now", tag: "Current" },
              { title: "Previous Role", subtitle: "Company Name · 2021 — 2024" },
              { title: "First Role", subtitle: "Company Name · 2019 — 2021" },
            ],
          },
        ],
      },
      {
        title: "Skills",
        key: "skills",
        blocks: [
          {
            type: "bullets",
            items: [
              { text: "Interface design and front-end engineering" },
              { text: "Design systems and component libraries" },
              { text: "Prototyping, motion and small interactions" },
            ],
          },
          { type: "callout", title: "Available", text: "Open to thoughtful projects. Replace this placeholder with your own availability." },
        ],
      },
    ],
  },
  {
    id: "about",
    title: "About",
    tagline: "The person behind the notebook",
    colour: "#a268b6",
    glow: "#d9a8f0",
    art: "portrait",
    pages: [
      {
        title: "Hello",
        key: "hello",
        blocks: [
          { type: "p", text: "This is where a real introduction goes. For now it is a placeholder, waiting for a better sentence." },
          { type: "figure", art: "portrait", caption: "A placeholder portrait", ratio: "tall" },
        ],
      },
      {
        title: "How I Work",
        key: "how-i-work",
        blocks: [
          { type: "p", text: "Small steps, visible progress, and a preference for showing the work rather than describing it." },
          {
            type: "quote",
            text: "Make the thing, then make the thing better.",
            author: "A placeholder quote",
          },
        ],
      },
      {
        title: "Off the Page",
        key: "off-the-page",
        blocks: [
          { type: "gallery", items: [{ art: "hills" }, { art: "jungle" }] },
          { type: "p", text: "Placeholder hobbies, placeholder places, placeholder weekends." },
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    tagline: "Leave a note on the table",
    colour: "#c14d5d",
    glow: "#ff96a5",
    art: "waves",
    pages: [
      {
        title: "Say Hello",
        key: "say-hello",
        blocks: [
          { type: "p", text: "The best way to reach me is email. Everything else is a slower route to the same place." },
          { type: "links", items: [{ label: "Email", value: "hello@example.com", href: "mailto:hello@example.com" }] },
        ],
      },
      {
        title: "Elsewhere",
        key: "elsewhere",
        blocks: [
          {
            type: "social",
            items: [
              { label: "GitHub", href: "https://example.com" },
              { label: "LinkedIn", href: "https://example.com" },
              { label: "Writing", href: "https://example.com" },
            ],
          },
        ],
      },
      {
        title: "Colophon",
        key: "colophon",
        blocks: [
          { type: "p", text: "Built with Next.js and Three.js. The book reader is inherited from the notebook template." },
          { type: "callout", title: "Deep links", text: "Try /?book=contact&page=3 once the library is running." },
        ],
      },
    ],
  },
  {
    id: "credits",
    title: "Credits",
    tagline: "Who made the library",
    colour: "#b98b3c",
    glow: "#ffd98a",
    art: "blocks",
    pages: [
      {
        title: "Acknowledgements",
        key: "acknowledgements",
        blocks: [
          { type: "p", text: "This site stands on the work of other people. Their names belong here, clearly and permanently." },
          {
            type: "list",
            items: [
              { title: "Notebook reader", subtitle: "Inherited from the notebook-next template", tag: "Foundation" },
              { title: "The enchanting room", subtitle: "Inspired by Minecraft library builds", tag: "Scene" },
              { title: "You", subtitle: "For reading this far", tag: "Reader" },
            ],
          },
        ],
      },
      {
        title: "Built With",
        key: "built-with",
        blocks: [
          {
            type: "bullets",
            items: [
              { text: "Next.js and React", note: "The application shell" },
              { text: "Three.js", note: "The voxel library and book flight" },
              { text: "Tailwind CSS", note: "Type and layout tokens" },
            ],
          },
          { type: "figure", art: "blocks", caption: "A placeholder stack diagram", ratio: "wide" },
        ],
      },
      {
        title: "Licences",
        key: "licences",
        blocks: [
          { type: "p", text: "All textures in the scene are generated at runtime from a colour palette. No Minecraft asset files are bundled or shipped." },
          {
            type: "links",
            items: [
              { label: "Next.js", value: "MIT", href: "https://nextjs.org" },
              { label: "Three.js", value: "MIT", href: "https://threejs.org" },
              { label: "Fonts", value: "SIL OFL 1.1", href: "https://fonts.google.com" },
            ],
          },
        ],
      },
    ],
  },
];

/** One theme per book, derived from the section palette. */
const themeFor = (spec: SectionSpec, index: number): ChapterTheme => ({
  accent: spec.colour,
  soft: `color-mix(in srgb, ${spec.colour} 12%, #fafbed)`,
  art: spec.art,
  number: String(index + 1).padStart(2, "0"),
  title: spec.title,
  subtitle: spec.tagline,
});

/**
 * Build a complete BookContent from a section spec.
 * Spread 0 is the cover/TOC; printed page N lives on spread N.
 */
const buildContent = (spec: SectionSpec, index: number): BookContent => {
  const theme = themeFor(spec, index);
  const tocLines: TocLine[] = [
    { level: 0, text: spec.title },
    ...spec.pages.map((page, i) => ({
      level: 1 as const,
      text: page.title,
      page: String(3 + i * 2),
      target: page.key,
    })),
  ];

  const pageDef = (page: (typeof spec.pages)[number], i: number): PageDef => ({
    kind: "content",
    theme,
    title: page.title,
    subtitle: spec.tagline,
    meta: `Notebook · ${spec.title}`,
    eyebrow: `Chapter ${String(i + 1).padStart(2, "0")}`,
    blocks: page.blocks,
    key: page.key,
  });

  /* Pair pages into spreads. An odd last page faces an "end" page. */
  const leaves: Spread[] = [];
  for (let i = 0; i < spec.pages.length; i += 2) {
    const left = pageDef(spec.pages[i], i);
    const right = spec.pages[i + 1]
      ? pageDef(spec.pages[i + 1], i + 1)
      : ({ kind: "end", theme } satisfies PageDef);
    leaves.push({ left, right });
  }

  return {
    brand: { wordmark: spec.title, tagline: spec.tagline },
    cover: {
      left: { kind: "blank" },
      right: { kind: "toc", lines: tocLines },
    },
    leaves,
    pageIndex: {
      [spec.id]: "3",
      toc: "0",
      ...Object.fromEntries(
        spec.pages.map((page, i) => [page.key, String(3 + i * 2)]),
      ),
    },
  };
};

export const SECTION_CONTENT: Record<string, BookContent> = Object.fromEntries(
  SECTIONS.map((spec, index) => [spec.id, buildContent(spec, index)]),
);

export const sectionById = (id: string) =>
  SECTIONS.find((section) => section.id === id) ?? SECTIONS[0];
