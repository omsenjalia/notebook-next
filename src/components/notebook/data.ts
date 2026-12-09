/**
 * Content model for the notebook.
 *
 * Every page is plain data so the same page can be rendered on-screen and in
 * the print view, and so the table of contents can calculate page numbers
 * after the content has been laid out.
 *
 * All copy here is placeholder content — see README.md for where to replace it.
 */

import type {
  Block,
  ChapterTheme,
  FooterItem,
  PageDef,
  Spread,
  TocLine,
} from "../book/types";

/* Re-export the shared types so existing imports keep working. */
export type { Block, ChapterTheme, FooterItem, PageDef, Spread, TocLine };


/* ------------------------------------------------------------------ */
/* Brand + themes                                                      */
/* ------------------------------------------------------------------ */

export const BRAND = {
  name: "Your Name",
  wordmark: "yourname",
  tagline: "Personal Notebook & Portfolio",
  role: "Software Engineer",
  email: "hello@example.com",
  links: {
    email: "mailto:hello@example.com",
    github: "https://github.com",
    linkedin: "https://www.linkedin.com",
  },
};

export const themes = {
  prologue: {
    accent: "#b45309",
    soft: "#fef3c7",
    art: "stage",
    number: "",
    title: "Prologue",
    subtitle: "A few pages before the story",
  },
  foundation: {
    accent: "#c2410c",
    soft: "#ffedd5",
    art: "hills",
    number: "Chapter I",
    title: "The Foundation",
    subtitle: "Internships, freelancing and work",
  },
  learnings: {
    accent: "#166534",
    soft: "#dcfce7",
    art: "botanical",
    number: "Chapter II",
    title: "Learnings",
    subtitle: "Languages, school and training",
  },
  stack: {
    accent: "#1d4ed8",
    soft: "#dbeafe",
    art: "blueprint",
    number: "Chapter III",
    title: "Working with the Stack",
    subtitle: "The tools behind the work",
  },
  projects: {
    accent: "#be123c",
    soft: "#ffe4e6",
    art: "blocks",
    number: "Chapter IV",
    title: "Projects",
    subtitle: "Things made for the fun of it",
  },
  scratch: {
    accent: "#4d7c0f",
    soft: "#ecfccb",
    art: "jungle",
    number: "Chapter V",
    title: "Scratch Pad",
    subtitle: "Sketches, stories and experiments",
  },
  invitation: {
    accent: "#7e22ce",
    soft: "#f3e8ff",
    art: "editorial",
    number: "Chapter VI",
    title: "Invitation",
    subtitle: "Selected decks and documents",
  },
} satisfies Record<string, ChapterTheme>;

export type ThemeKey = keyof typeof themes;

/* ------------------------------------------------------------------ */
/* Table of contents source                                            */
/* ------------------------------------------------------------------ */

type TocSourceEntry = { text: string; target?: string };
type TocSourceSection = {
  text: string;
  target?: string;
  entries: TocSourceEntry[];
};
type TocSourceChapter = {
  number: string;
  text: string;
  target?: string;
  sections: TocSourceSection[];
};

const tocSource: TocSourceChapter[] = [
  {
    number: "Chapter I",
    text: "Prologue",
    target: "prologue",
    sections: [
      {
        text: "Start here",
        target: "guide",
        entries: [{ text: "Notebook Guide", target: "guide" }],
      },
      { text: "About the author", target: "author", entries: [] },
    ],
  },
  {
    number: "Chapter II",
    text: "The Foundation",
    target: "foundation",
    sections: [
      {
        text: "Internships",
        target: "studio-north",
        entries: [
          { text: "Studio North", target: "studio-north" },
          { text: "Bright Labs", target: "bright-labs" },
        ],
      },
      {
        text: "Freelancing",
        target: "harbour-studio",
        entries: [{ text: "Harbour Studio", target: "harbour-studio" }],
      },
      {
        text: "Work Experience",
        target: "northwind",
        entries: [{ text: "Northwind Systems", target: "northwind" }],
      },
    ],
  },
  {
    number: "Chapter III",
    text: "Learnings",
    target: "learnings",
    sections: [
      {
        text: "Languages",
        target: "languages",
        entries: [
          { text: "Mother Tongues", target: "languages" },
          { text: "Other Languages", target: "languages" },
        ],
      },
      {
        text: "School",
        target: "school",
        entries: [{ text: "Example High School", target: "school" }],
      },
      {
        text: "Universities",
        target: "university",
        entries: [
          { text: "Example University", target: "university" },
          { text: "Other Universities", target: "university" },
        ],
      },
      {
        text: "Trainings",
        target: "trainings",
        entries: [
          { text: "Sample Certificate", target: "trainings" },
          { text: "Other Trainings", target: "trainings" },
        ],
      },
    ],
  },
  {
    number: "Chapter IV",
    text: "Working with the Stack",
    target: "stack",
    sections: [
      { text: "Work", target: "stack-work", entries: [] },
      {
        text: "Personal",
        target: "stack-personal",
        entries: [
          { text: "Editor & Terminal", target: "stack-personal" },
          { text: "Version Control", target: "stack-personal" },
        ],
      },
    ],
  },
  {
    number: "Chapter V",
    text: "Projects",
    target: "projects",
    sections: [
      {
        text: "Making life easier",
        target: "project-list",
        entries: [
          { text: "Ledger", target: "project-list" },
          { text: "Field Notes", target: "project-list" },
          { text: "Atlas CLI", target: "project-list" },
        ],
      },
      {
        text: "Websites & Case Studies",
        target: "case-study",
        entries: [
          { text: "Harbour Studio", target: "case-study" },
          { text: "Café Example", target: "case-study" },
          { text: "Portfolio Site", target: "case-study" },
        ],
      },
      { text: "Small experiments", target: "other-projects", entries: [] },
    ],
  },
  {
    number: "Chapter VI",
    text: "Scratch Pad",
    target: "scratch",
    sections: [
      {
        text: "Personal Curiosities",
        target: "curiosities",
        entries: [
          { text: "Model Trains", target: "curiosities" },
          { text: "Floating Food", target: "curiosities" },
          { text: "Subtitles", target: "curiosities" },
        ],
      },
      {
        text: "Drawings & Paintings",
        target: "sketches",
        entries: [
          { text: "Sketches", target: "sketches" },
          { text: "Paintings (Coming Soon)", target: "sketches" },
        ],
      },
      {
        text: "Short Stories",
        target: "story",
        entries: [
          { text: "The Lighthouse", target: "story" },
          { text: "Knock Knock", target: "story" },
        ],
      },
      {
        text: "Short Videos",
        target: "videos",
        entries: [{ text: "Purple Rain", target: "videos" }],
      },
    ],
  },
  {
    number: "Chapter VII",
    text: "Invitation",
    target: "invitation",
    sections: [
      {
        text: "Sample Deck",
        target: "deck",
        entries: [{ text: "A small look inside", target: "deck" }],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Content spreads                                                     */
/* ------------------------------------------------------------------ */

const foundation = themes.foundation;
const learnings = themes.learnings;
const stack = themes.stack;
const projects = themes.projects;
const scratch = themes.scratch;
const invitation = themes.invitation;

const CONTENT: Spread[] = [
  /* Prologue ------------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: themes.prologue,
      caption: "Placeholder artwork — replace with your own cover image.",
      key: "prologue",
    },
    right: {
      kind: "content",
      theme: themes.prologue,
      eyebrow: "Start here",
      title: "Notebook Guide",
      subtitle: "A short tour of this personal notebook",
      blocks: [
        {
          type: "p",
          text: "The notebook is organised into chapters. Each chapter gathers one part of the story: work, learning, tools, projects and the occasional detour.",
        },
        {
          type: "p",
          text: "You can see every chapter at a glance by opening the table of contents at the top-left of the book, or by using the navigation at the bottom-right.",
        },
        { type: "h", text: "Contents" },
        {
          type: "p",
          text: "The table of contents lists chapters, sections and individual pages. Every line is a link — click one to jump straight to that spread.",
        },
        { type: "h", text: "Reading" },
        {
          type: "p",
          text: "Turn one spread at a time with the arrows beside the book, or enter a page number in the box at the bottom-right. The arrow keys work too.",
        },
      ],
      footer: [
        { label: "Tip", value: "Press ← or → to turn a page" },
      ],
      key: "guide",
    },
  },
  {
    left: {
      kind: "content",
      theme: themes.prologue,
      title: "Bookmarks & Links",
      subtitle: "Keep a page close at hand",
      blocks: [
        { type: "h", text: "Links" },
        {
          type: "p",
          text: "Every spread has its own link. Use the link icon at the top-right of the book to copy the current page address and share it with someone.",
        },
        { type: "h", text: "Bookmarks" },
        {
          type: "p",
          text: "Click BOOKMARKS at the top-left to see the pages you saved. To add the current page, click the bookmark icon beside the link icon.",
        },
        {
          type: "p",
          text: "Bookmarks are stored locally in your browser. Nothing is sent anywhere, and you can remove a bookmark from the panel at any time.",
        },
        { type: "h", text: "Notes" },
        {
          type: "p",
          text: "Some pages have a small paper cut-out in the top-right corner. Click it to open the note that came before the finished page.",
        },
      ],
      footer: [{ label: "Storage", value: "Bookmarks stay in this browser" }],
      key: "guide-2",
    },
    right: {
      kind: "content",
      theme: themes.prologue,
      title: "About the author",
      subtitle: "A placeholder introduction",
      blocks: [
        {
          type: "figure",
          art: "portrait",
          caption: "Placeholder portrait — swap in your own photo",
          ratio: "wide",
        },
        {
          type: "p",
          text: "This page is where your short introduction goes. Say who you are, what you like to build, and what a reader should look at first.",
        },
        {
          type: "p",
          text: "The original notebook used this space for a short biography and a quote. The layout keeps room for both, but the words here are intentionally generic.",
        },
        { type: "h", text: "Elsewhere" },
        {
          type: "social",
          items: [
            { label: "E-Mail", href: "mailto:hello@example.com" },
            { label: "GitHub", href: "https://github.com" },
            { label: "LinkedIn", href: "https://www.linkedin.com" },
          ],
        },
      ],
      footer: [{ label: "Replace", value: "Content lives in src/components/notebook/data.ts" }],
      key: "author",
    },
  },

  /* Foundation ----------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: foundation,
      caption: "Placeholder artwork — a quiet hill at the end of the day.",
      key: "foundation",
    },
    right: {
      kind: "content",
      theme: foundation,
      title: "Studio North",
      meta: "0000 Example Street · 3 months in 20XX",
      eyebrow: "Internship",
      blocks: [
        {
          type: "p",
          text: "A first internship is mostly about learning how a real team works: how decisions are made, how work is reviewed and how a product reaches people.",
        },
        {
          type: "p",
          text: "At Studio North the work started with small fixes, then gradually moved to whole features. The most useful lesson was learning to ask a precise question early.",
        },
        { type: "h", text: "Role" },
        {
          type: "p",
          text: "Junior developer, supporting the design and engineering team on internal tools and customer-facing pages.",
        },
      ],
      footer: [
        { label: "Website", value: "https://example.com", href: "https://example.com" },
      ],
      key: "studio-north",
    },
  },
  {
    left: {
      kind: "content",
      theme: foundation,
      title: "Studio North",
      subtitle: "What the days looked like",
      blocks: [
        { type: "h", text: "Tasks" },
        {
          type: "bullets",
          items: [
            {
              text: "Built small interface components from design files",
              note: "Accessibility, keyboard states and responsive behaviour",
            },
            {
              text: "Wrote documentation for internal tools",
              note: "Short guides that answered the questions people actually asked",
            },
            {
              text: "Joined weekly reviews and took notes",
              note: "Learned how feedback turns into a backlog",
            },
          ],
        },
        { type: "h", text: "What stayed" },
        {
          type: "p",
          text: "The habit of writing things down. A short note at the end of each day made the next morning much easier.",
        },
      ],
      footer: [{ label: "Period", value: "Summer 20XX" }],
    },
    right: {
      kind: "content",
      theme: foundation,
      title: "Bright Labs",
      meta: "Remote · 6 months in 20XX",
      eyebrow: "Internship",
      blocks: [
        {
          type: "p",
          text: "Bright Labs was a small team building an analytics product. Everyone touched a little bit of everything, which meant the learning curve was steep and useful.",
        },
        {
          type: "p",
          text: "Most of the work sat between the data layer and the interface: making numbers arrive quickly, and making them make sense once they arrived.",
        },
        { type: "h", text: "Role" },
        {
          type: "p",
          text: "Full-stack intern. Responsible for a small reporting screen and the queries behind it.",
        },
      ],
      footer: [{ label: "Website", value: "https://example.com", href: "https://example.com" }],
      key: "bright-labs",
    },
  },
  {
    left: {
      kind: "content",
      theme: foundation,
      title: "Bright Labs",
      subtitle: "Notes from the analytics team",
      blocks: [
        { type: "h", text: "Tasks" },
        {
          type: "bullets",
          items: [
            {
              text: "Designed and shipped a reporting screen",
              note: "From first sketch to the production release",
            },
            {
              text: "Moved slow queries into scheduled jobs",
              note: "The page went from seconds to instant",
            },
            {
              text: "Set up a small test suite",
              note: "Enough coverage to make refactoring calm",
            },
          ],
        },
        {
          type: "quote",
          text: "Make it work, make it right, make it fast — in that order.",
          author: "A note on the office wall",
        },
      ],
      footer: [{ label: "Stack", value: "TypeScript, SQL, a little Python" }],
    },
    right: {
      kind: "content",
      theme: foundation,
      title: "Harbour Studio",
      meta: "Freelance · 20XX — present",
      eyebrow: "Freelancing",
      blocks: [
        {
          type: "p",
          text: "Harbour Studio is the name used for independent work: mostly small websites, a few internal tools, and the occasional rescue of a project that grew too quickly.",
        },
        {
          type: "p",
          text: "Freelancing taught a different set of skills: scoping, estimating, writing clear updates and saying no before a project becomes a problem.",
        },
        { type: "h", text: "What is offered" },
        {
          type: "bullets",
          items: [
            { text: "Design-led websites", note: "Small, fast, easy to maintain" },
            { text: "Front-end consulting", note: "Audits, performance, accessibility" },
            { text: "Prototypes", note: "A working idea before a bigger commitment" },
          ],
        },
      ],
      footer: [{ label: "Website", value: "https://example.com", href: "https://example.com" }],
      key: "harbour-studio",
    },
  },
  {
    left: {
      kind: "content",
      theme: foundation,
      title: "Harbour Studio",
      subtitle: "How a project runs",
      blocks: [
        { type: "h", text: "The shape of a project" },
        {
          type: "bullets",
          items: [
            { text: "A short conversation", note: "What is needed, what is possible, what is not" },
            { text: "A written scope", note: "Pages, features, dates and a fixed price" },
            { text: "Weekly progress", note: "A link, a few notes, no surprises" },
            { text: "Handover", note: "A repository, a guide and a walkthrough" },
          ],
        },
        { type: "h", text: "Principles" },
        {
          type: "p",
          text: "Keep the stack boring. Keep the pages light. Leave the client with something they can actually edit.",
        },
      ],
      footer: [{ label: "Availability", value: "One project at a time" }],
    },
    right: {
      kind: "content",
      theme: foundation,
      title: "Northwind Systems",
      meta: "Full-time · 20XX — present",
      eyebrow: "Work Experience",
      blocks: [
        {
          type: "p",
          text: "Northwind builds workflow software for operations teams. The work sits at the point where a clean interface meets a complicated process.",
        },
        {
          type: "p",
          text: "Day to day this means turning a messy set of requirements into a small number of clear screens, then making those screens quick and dependable.",
        },
        { type: "h", text: "Role" },
        {
          type: "p",
          text: "Product engineer, working across the front end and the API that feeds it.",
        },
      ],
      footer: [{ label: "Website", value: "https://example.com", href: "https://example.com" }],
      key: "northwind",
    },
  },
  {
    left: {
      kind: "content",
      theme: foundation,
      title: "Northwind Systems",
      subtitle: "A typical quarter",
      blocks: [
        { type: "h", text: "Responsibilities" },
        {
          type: "bullets",
          items: [
            {
              text: "Front-end development of the workflow editor",
              note: "A canvas, a properties panel and a lot of keyboard shortcuts",
            },
            {
              text: "API design with the backend team",
              note: "Clear names, predictable errors, small responses",
            },
            {
              text: "Design reviews and prototypes",
              note: "Trying the idea before building the idea",
            },
          ],
        },
        { type: "h", text: "A useful habit" },
        {
          type: "p",
          text: "Write down the decision, not just the outcome. Six months later the reason matters more than the code.",
        },
      ],
      footer: [{ label: "Focus", value: "Workflow tooling & design systems" }],
    },
    right: {
      kind: "chapter",
      theme: learnings,
      caption: "Placeholder artwork — leaves for a chapter about learning.",
      key: "learnings",
    },
  },

  /* Learnings ------------------------------------------------------ */
  {
    left: {
      kind: "content",
      theme: learnings,
      title: "Languages",
      subtitle: "The ones I can speak",
      blocks: [
        { type: "h", text: "Mother tongues" },
        {
          type: "list",
          items: [
            { title: "Example language", subtitle: "Native", tag: "C2" },
            { title: "Another language", subtitle: "Native", tag: "C2" },
          ],
        },
        { type: "h", text: "Other languages" },
        {
          type: "list",
          items: [
            { title: "English", subtitle: "Full professional", tag: "C1" },
            { title: "German", subtitle: "Working knowledge", tag: "B1" },
            { title: "French", subtitle: "School level", tag: "A2" },
          ],
        },
        {
          type: "p",
          text: "Languages are placeholders here. Replace the rows and levels with your own.",
        },
      ],
      footer: [{ label: "Note", value: "Levels use the CEFR scale" }],
      key: "languages",
    },
    right: {
      kind: "content",
      theme: learnings,
      title: "School & University",
      subtitle: "Where the foundations were laid",
      blocks: [
        { type: "h", text: "School" },
        {
          type: "list",
          items: [
            {
              title: "Example High School",
              subtitle: "Secondary education · 20XX — 20XX",
              tag: "Diploma",
            },
          ],
        },
        { type: "h", text: "University" },
        {
          type: "list",
          items: [
            {
              title: "Example University",
              subtitle: "BSc Computer Science · 20XX — 20XX",
              tag: "Degree",
            },
            {
              title: "Other Universities",
              subtitle: "Exchange semesters and short courses",
              tag: "Visiting",
            },
          ],
        },
        { type: "h", text: "Trainings" },
        {
          type: "list",
          items: [
            { title: "Sample Certificate", subtitle: "Cloud fundamentals", tag: "20XX" },
            { title: "Other Trainings", subtitle: "Workshops, courses, self-study", tag: "—" },
          ],
        },
      ],
      footer: [{ label: "Always", value: "Still learning" }],
      key: "school",
    },
  },

  /* Stack ---------------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: stack,
      caption: "Placeholder artwork — a blueprint for the tools chapter.",
      key: "stack",
    },
    right: {
      kind: "content",
      theme: stack,
      title: "The everyday stack",
      subtitle: "What the work is made with",
      blocks: [
        {
          type: "p",
          text: "The tools change, but the shape stays the same: a quiet editor, a terminal, a small set of languages and a way to ship.",
        },
        { type: "h", text: "Work" },
        {
          type: "list",
          items: [
            { title: "TypeScript & JavaScript", subtitle: "Front end and tooling", tag: "Daily" },
            { title: "Qwik & React", subtitle: "Component-driven interfaces", tag: "Daily" },
            { title: "Node & Python", subtitle: "APIs, scripts, data", tag: "Often" },
            { title: "PostgreSQL & SQLite", subtitle: "Storage that stays simple", tag: "Often" },
          ],
        },
      ],
      footer: [{ label: "Rule", value: "Choose boring tools, then use them well" }],
      key: "stack-work",
    },
  },
  {
    left: {
      kind: "content",
      theme: stack,
      title: "Personal setup",
      subtitle: "The same tools, at home",
      blocks: [
        { type: "h", text: "Editor & terminal" },
        {
          type: "bullets",
          items: [
            { text: "Neovim with a small configuration", note: "Fast, predictable, easy to rebuild" },
            { text: "A tiling terminal and tmux", note: "One window, many contexts" },
            { text: "Git for everything", note: "Including notes and configuration" },
          ],
        },
        { type: "h", text: "Version control" },
        {
          type: "p",
          text: "Small commits, clear messages, and a branch for anything that might take longer than an afternoon.",
        },
      ],
      footer: [{ label: "Config", value: "Dotfiles are kept in a private repository" }],
      key: "stack-personal",
    },
    right: {
      kind: "content",
      theme: stack,
      title: "A small configuration",
      subtitle: "An example of the kind of code in this chapter",
      blocks: [
        {
          type: "code",
          filename: "configuration.example",
          lines: [
            "{ config, ... }: {",
            '  imports = [ ./hardware.nix ];',
            "",
            '  networking.hostName = "example";',
            "",
            "  environment.systemPackages = with pkgs; [",
            "    neovim git tmux ripgrep fd fzf",
            "  ];",
            "}",
          ],
          description:
            "Placeholder code. The pages in this chapter can hold snippets, screenshots or both.",
        },
      ],
      footer: [{ label: "Related", value: "More notes in Projects" }],
    },
  },

  /* Projects ------------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: projects,
      caption: "Placeholder artwork — arches for the projects chapter.",
      key: "projects",
    },
    right: {
      kind: "content",
      theme: projects,
      title: "Making life easier",
      subtitle: "Small tools with a clear job",
      blocks: [
        {
          type: "cards",
          items: [
            {
              title: "Ledger",
              subtitle: "A quiet place for receipts and budgets",
              tag: "TypeScript",
              art: "desk",
              accent: "#be123c",
            },
            {
              title: "Field Notes",
              subtitle: "Offline-first notes for long walks",
              tag: "Rust",
              art: "dunes",
              accent: "#c2410c",
            },
            {
              title: "Atlas CLI",
              subtitle: "A command line atlas for big folders",
              tag: "Go",
              art: "city",
              accent: "#1d4ed8",
            },
          ],
        },
      ],
      footer: [{ label: "Source", value: "https://github.com", href: "https://github.com" }],
      key: "project-list",
    },
  },
  {
    left: {
      kind: "content",
      theme: projects,
      title: "Selected details",
      subtitle: "What is inside a few of the projects",
      blocks: [
        { type: "h", text: "Ledger" },
        {
          type: "p",
          text: "A local-first budget tool. Import a statement, categorise the rows, and see where the month went without sending any data to a server.",
        },
        { type: "h", text: "Field Notes" },
        {
          type: "p",
          text: "A tiny notes app built around plain files. It works without a connection and syncs when one is available.",
        },
        {
          type: "quote",
          text: "The best tool is the one you stop noticing.",
          author: "Design note",
        },
      ],
      footer: [{ label: "Status", value: "Maintained when time allows" }],
    },
    right: {
      kind: "content",
      theme: projects,
      title: "Small experiments",
      subtitle: "What happens when there is a free weekend",
      blocks: [
        {
          type: "list",
          items: [
            {
              title: "dotfiles-tutorial",
              subtitle: "A short guide to a reproducible setup",
              tag: "Guide",
              accent: "#1d4ed8",
            },
            {
              title: "qwik-notes",
              subtitle: "A markdown notebook built with Qwik",
              tag: "Open source",
              accent: "#15803d",
            },
            {
              title: "form-builder",
              subtitle: "A small form builder for internal tools",
              tag: "Stars: 12",
              accent: "#7e22ce",
            },
            {
              title: "html-builder",
              subtitle: "Generate static pages from a JSON file",
              tag: "Tool",
              accent: "#c2410c",
            },
            {
              title: "ts-scripts",
              subtitle: "A personal collection of tiny utilities",
              tag: "Snippet",
              accent: "#be123c",
            },
          ],
        },
      ],
      footer: [{ label: "All experiments", value: "https://github.com", href: "https://github.com" }],
      key: "other-projects",
    },
  },
  {
    left: {
      kind: "content",
      theme: projects,
      title: "Websites & Case Studies",
      subtitle: "A website, from first sketch to launch",
      meta: "Harbour Studio · 20XX",
      blocks: [
        {
          type: "p",
          text: "Harbour Studio needed a site that felt like their studio: calm, precise and a little warmer than the usual agency page.",
        },
        { type: "h", text: "What changed" },
        {
          type: "bullets",
          items: [
            { text: "A single page per project", note: "One story instead of a gallery of thumbnails" },
            { text: "A real type system", note: "Two sizes, one serif, enough contrast" },
            { text: "Fast by default", note: "Static pages, small images, no trackers" },
          ],
        },
        {
          type: "stats",
          items: [
            { label: "Pages", value: "8" },
            { label: "Weight", value: "< 250 KB" },
            { label: "Build", value: "2 weeks" },
          ],
        },
      ],
      footer: [{ label: "Live site", value: "https://example.com", href: "https://example.com" }],
      key: "case-study",
    },
    right: {
      kind: "content",
      theme: projects,
      title: "Case study",
      subtitle: "Placeholder visuals",
      blocks: [
        {
          type: "figure",
          art: "city",
          caption: "Landing page — placeholder image",
          ratio: "wide",
        },
        {
          type: "figure",
          art: "blocks",
          caption: "Project index — placeholder image",
          ratio: "wide",
        },
      ],
      footer: [{ label: "Role", value: "Design & front-end" }],
    },
  },

  /* Scratch pad ---------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: scratch,
      caption: "Placeholder artwork — something green and a little wild.",
      key: "scratch",
    },
    right: {
      kind: "content",
      theme: scratch,
      title: "Personal Curiosities",
      subtitle: "Questions followed for no good reason",
      blocks: [
        {
          type: "list",
          items: [
            {
              title: "Model Trains",
              subtitle: "A tiny railway and a lot of patience",
              tag: "Ongoing",
              accent: "#4d7c0f",
            },
            {
              title: "Floating Food",
              subtitle: "An experiment with helium and dessert",
              tag: "Idea",
              accent: "#c2410c",
            },
            {
              title: "Subtitles",
              subtitle: "How subtitles change the way a scene reads",
              tag: "Notes",
              accent: "#1d4ed8",
            },
          ],
        },
        {
          type: "p",
          text: "Curiosity pages are allowed to be unfinished. They are notes towards something, not a final answer.",
        },
      ],
      footer: [{ label: "Rule", value: "Follow the question, not the plan" }],
      key: "curiosities",
    },
  },
  {
    left: {
      kind: "content",
      theme: scratch,
      title: "Sketches",
      subtitle: "Placeholder drawings",
      blocks: [
        {
          type: "gallery",
          columns: 2,
          items: [
            { art: "dunes", label: "Sketch 01" },
            { art: "hills", label: "Sketch 02" },
            { art: "waves", label: "Sketch 03" },
            { art: "city", label: "Sketch 04" },
            { art: "botanical", label: "Sketch 05" },
            { art: "stage", label: "Sketch 06" },
          ],
        },
      ],
      footer: [{ label: "Medium", value: "Placeholder images" }],
      key: "sketches",
    },
    right: {
      kind: "content",
      theme: scratch,
      title: "The Lighthouse",
      subtitle: "A short story",
      blocks: [
        {
          type: "p",
          text: "Every evening the lighthouse keeper climbed the same one hundred and twelve steps. He knew the number because he had counted them once, as a child, and had never found a reason to count them again.",
        },
        {
          type: "p",
          text: "The lamp was older than the keeper and more reliable than the weather. On clear nights it swept the water in long, patient arcs. On bad nights it did exactly the same thing, which is what a lighthouse is for.",
        },
        {
          type: "p",
          text: "This is placeholder fiction, written to show the reading layout: a serif face, generous lines and room for a quote.",
        },
        {
          type: "quote",
          text: "“A light does not argue with the dark. It simply keeps burning.”",
        },
        {
          type: "p",
          text: "There was a boat that came past every spring, and a gull that had learned to sit on the railing. Nothing else happened for years, and that was the point.",
        },
      ],
      footer: [{ label: "Words", value: "Placeholder fiction" }],
      serif: true,
      note: {
        text: "This is the “original note” placeholder. Use it to show a first draft, a scribble or a thought that came before the page.",
      },
      key: "story",
    },
  },
  {
    left: {
      kind: "content",
      theme: scratch,
      title: "The Lighthouse",
      subtitle: "Continued",
      blocks: [
        {
          type: "p",
          text: "In spring the keeper painted the door blue. He had wanted to paint it blue for eleven years and had always found a reason not to. The reason turned out to be less interesting than the paint.",
        },
        {
          type: "p",
          text: "When the boat returned that year, someone on board waved. The keeper waved back, though he was not sure whether the wave was meant for him.",
        },
        {
          type: "p",
          text: "That is the whole story. A door, a wave, and a light that kept turning.",
        },
        {
          type: "p",
          text: "The next pages turn to other things: drawings, videos, and a small collection of documents.",
        },
      ],
      footer: [{ label: "End", value: "— placeholder story —" }],
      serif: true,
    },
    right: {
      kind: "content",
      theme: scratch,
      title: "Short Videos",
      subtitle: "Moving pictures, mostly experiments",
      blocks: [
        {
          type: "video",
          title: "Purple Rain",
          meta: "A short loop · 0:24",
          art: "waves",
        },
        {
          type: "video",
          title: "Campus Reel",
          meta: "A day in three minutes · 3:12",
          art: "city",
        },
      ],
      footer: [{ label: "Format", value: "Placeholder video posters" }],
      key: "videos",
    },
  },

  /* Invitation ----------------------------------------------------- */
  {
    left: {
      kind: "chapter",
      theme: invitation,
      caption: "Placeholder artwork — a collected set of documents.",
      key: "invitation",
    },
    right: {
      kind: "content",
      theme: invitation,
      title: "Selected Documents",
      subtitle: "Decks, one-pagers and invitations",
      blocks: [
        {
          type: "list",
          items: [
            {
              title: "A small look inside",
              subtitle: "A six-slide introduction",
              tag: "Deck",
              accent: "#7e22ce",
            },
            {
              title: "Studio overview",
              subtitle: "Services, process and examples",
              tag: "One-pager",
              accent: "#1d4ed8",
            },
            {
              title: "Event invitation",
              subtitle: "A printed invitation and its digital twin",
              tag: "Print",
              accent: "#c2410c",
            },
          ],
        },
        {
          type: "p",
          text: "These entries stand in for PDF previews. In the original notebook each one opened a document; here the pages show a preview card instead.",
        },
      ],
      footer: [{ label: "Note", value: "Placeholder documents" }],
      key: "deck",
    },
  },
  {
    left: {
      kind: "content",
      theme: invitation,
      title: "A small look inside",
      subtitle: "Preview of a six-slide deck",
      blocks: [
        {
          type: "figure",
          art: "editorial",
          caption: "Slide 01 — Title",
          ratio: "wide",
        },
        {
          type: "figure",
          art: "blocks",
          caption: "Slide 02 — A visual argument",
          ratio: "wide",
        },
      ],
      footer: [{ label: "Format", value: "16:9 · placeholder" }],
    },
    right: {
      kind: "end",
      theme: invitation,
    },
  },
];

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

/**
 * Approximate rendered heights (px) used when distributing the TOC over pages.
 * A page holds roughly 560px of content on the default spread, so the budget
 * leaves room for the page padding and the thin scrollbar.
 */
const LINE_HEIGHT: Record<TocLine["level"], number> = {
  0: 40,
  1: 30,
  2: 28,
  3: 27,
};

const PAGE_BUDGET = 520;
/** Room for the italic continuation breadcrumb at the top of a TOC page. */
const BREADCRUMB_HEIGHT = 32;

function flattenToc(): TocLine[] {
  const lines: TocLine[] = [];
  for (const chapter of tocSource) {
    lines.push({ level: 0, text: chapter.number });
    lines.push({ level: 1, text: chapter.text, target: chapter.target });
    for (const section of chapter.sections) {
      lines.push({ level: 2, text: section.text, target: section.target });
      for (const entry of section.entries) {
        lines.push({ level: 3, text: entry.text, target: entry.target });
      }
    }
  }
  return lines;
}

type TocPageDef = { lines: TocLine[]; breadcrumb?: string };

/**
 * Split the flat TOC into pages.
 *
 * Like the original, a page that continues a chapter starts with a small
 * italic breadcrumb ("Scratch Pad - Short Stories") so the reader knows where
 * they are without turning back.
 */
function paginateToc(lines: TocLine[]): TocPageDef[] {
  const pages: TocPageDef[] = [];
  let current: TocLine[] = [];
  let weight = 0;
  let chapter = "";
  let section = "";
  /* Context captured when the current page started, used for its breadcrumb. */
  let pageChapter = "";
  let pageSection = "";

  const flush = () => {
    if (current.length === 0) return;
    /*
     * Only pages that begin mid-chapter get a breadcrumb. A page that starts
     * with a fresh chapter heading already says where it is, and the label of
     * the *previous* page's last section would be misleading there.
     */
    const needsBreadcrumb = pages.length > 0 && current[0].level >= 2;
    const breadcrumb = needsBreadcrumb
      ? pageSection
        ? `${pageChapter} - ${pageSection}`
        : pageChapter || undefined
      : undefined;
    pages.push({ lines: current, breadcrumb });
    current = [];
    weight = 0;
  };

  for (const line of lines) {
    const next = LINE_HEIGHT[line.level];
    const budget = pages.length === 0 ? PAGE_BUDGET : PAGE_BUDGET - BREADCRUMB_HEIGHT;
    if (weight + next > budget) flush();
    if (current.length === 0) {
      pageChapter = chapter;
      pageSection = section;
    }
    current.push(line);
    weight += next;
    if (line.level === 1) {
      chapter = line.text;
      section = "";
    } else if (line.level === 2) {
      section = line.text;
    }
  }
  flush();
  return pages.length > 0 ? pages : [{ lines: [] }];
}

/* Build in a single pass so the TOC can reference real page numbers. */

const tocPages = paginateToc(flattenToc());
const tocLeafCount = Math.ceil(Math.max(0, tocPages.length - 1) / 2);

const tocLeaves: Spread[] = [];
for (let i = 0; i < tocLeafCount; i++) {
  const left = tocPages[1 + i * 2];
  const right = tocPages[2 + i * 2];
  tocLeaves.push({
    left: { kind: "toc", lines: left?.lines ?? [], breadcrumb: left?.breadcrumb },
    right: { kind: "toc", lines: right?.lines ?? [], breadcrumb: right?.breadcrumb },
  });
}

/** Every leaf after the TOC keeps the page numbering of the original book. */
export const leaves: Spread[] = [...tocLeaves, ...CONTENT];

/** Page number of the left page of a leaf (right page = +1). */
export const leafPageNumber = (leafIndex: number, side: 0 | 1) =>
  String(leafIndex * 2 + 1 + side);

/** The first TOC page sits on the inside of the back of the front cover. */
export const tocCoverPage: PageDef = {
  kind: "toc",
  lines: tocPages[0]?.lines ?? [],
};

/* Resolve TOC references → page numbers. */
const keyToPage = new Map<string, string>();
CONTENT.forEach((spread, index) => {
  const leafIndex = tocLeafCount + index;
  const pages: Array<[PageDef, 0 | 1]> = [
    [spread.left, 0],
    [spread.right, 1],
  ];
  for (const [page, side] of pages) {
    if (page.kind === "chapter" && page.key) {
      keyToPage.set(page.key, leafPageNumber(leafIndex, side));
    }
    if (page.kind === "content" && page.key) {
      keyToPage.set(page.key, leafPageNumber(leafIndex, side));
    }
  }
});

for (const page of tocPages) {
  for (const line of page.lines) {
    if (!line.target) continue;
    // Entries whose target has no printable page (e.g. a heading-only row)
    // keep `page` undefined so the TOC renders a blank slot instead of an
    // em dash that looks like broken content.
    const resolved = keyToPage.get(line.target);
    if (resolved) line.page = resolved;
  }
}

/** Look up the page number that a content key points at. */
export const pageOf = (key: string) => keyToPage.get(key);

/** Same lookup as pageOf, exposed as plain data for the reusable reader. */
export const pageIndex: Record<string, string> = Object.fromEntries(keyToPage);

/** TOC lines, useful for tests and for the print view. */
export const toc = tocPages.flatMap((page) => page.lines);

/** Handy metadata for the navigation bar. */
export const totalLeaves = leaves.length;

export const chapterList = tocSource.map((chapter) => ({
  number: chapter.number,
  title: chapter.text,
  page: chapter.target ? keyToPage.get(chapter.target) : undefined,
}));

export const pageLabel = (leafIndex: number) =>
  `${leafPageNumber(leafIndex, 0)},${leafPageNumber(leafIndex, 1)}`;
