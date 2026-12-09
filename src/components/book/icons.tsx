import { component$, type PropFunction } from "@/lib/qwik-compat";

type IconProps = {
  className?: string;
  /** When true the strokes animate in, like the original site's icons. */
  animate?: boolean;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  "strokeLinecap": "round",
  "strokeLinejoin": "round",
  "strokeWidth": 2,
} as const;

/** Small helper that renders a draw-on animation for a path. */
const draw = (delay: number) => (
  <animate
    fill="freeze"
    attributeName="strokeDashoffset"
    begin={`${delay}s`}
    dur="0.3s"
    values="12;0"
  />
);

export const ChevronsLeft = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <g {...stroke}>
      <path d="M5 12l7 -7M5 12l7 7" strokeDasharray="12" strokeDashoffset="12">
        {draw(0)}
      </path>
      <path
        d="M11 12l7 -7M11 12l7 7"
        strokeDasharray="12"
        strokeDashoffset="12"
      >
        {draw(0.3)}
      </path>
    </g>
  </svg>
));

export const ChevronsRight = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <g {...stroke}>
      <path d="M7 6l6 6l-6 6" strokeDasharray="18" strokeDashoffset="18">
        {draw(0)}
      </path>
      <path d="M13 6l6 6l-6 6" strokeDasharray="18" strokeDashoffset="18">
        {draw(0.25)}
      </path>
    </g>
  </svg>
));

export const ChevronLeft = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      {...stroke}
      d="M8 12l7 -7M8 12l7 7"
      strokeDasharray="12"
      strokeDashoffset="12"
    >
      {draw(0)}
    </path>
  </svg>
));

export const ChevronRight = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      {...stroke}
      d="M16 12l-7 -7M16 12l-7 7"
      strokeDasharray="12"
      strokeDashoffset="12"
    >
      {draw(0)}
    </path>
  </svg>
));

export const ChevronsLeftEnd = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <g {...stroke}>
      <path d="M5 12l7 -7M5 12l7 7" strokeDasharray="12" strokeDashoffset="12">
        {draw(0)}
      </path>
      <path d="M11 12l7 -7M11 12l7 7" strokeDasharray="12" strokeDashoffset="12">
        {draw(0.3)}
      </path>
    </g>
  </svg>
));

export const LinkIcon = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M10.59 13.41c.41.39.41 1.03 0 1.42c-.39.39-1.03.39-1.42 0a5.003 5.003 0 0 1 0-7.07l3.54-3.54a5.003 5.003 0 0 1 7.07 0a5.003 5.003 0 0 1 0 7.07l-1.49 1.49c.01-.82-.12-1.64-.4-2.42l.47-.48a2.98 2.98 0 0 0 0-4.24a2.98 2.98 0 0 0-4.24 0l-3.53 3.53a2.98 2.98 0 0 0 0 4.24m2.82-4.24c.39-.39 1.03-.39 1.42 0a5.003 5.003 0 0 1 0 7.07l-3.54 3.54a5.003 5.003 0 0 1-7.07 0a5.003 5.003 0 0 1 0-7.07l1.49-1.49c-.01.82.12 1.64.4 2.43l-.47.47a2.98 2.98 0 0 0 0 4.24a2.98 2.98 0 0 0 4.24 0l3.53-3.53a2.98 2.98 0 0 0 0-4.24a.973.973 0 0 1 0-1.42"
    />
  </svg>
));

export const BookmarkAdd = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M17 18V5H7v13l5-2.18zm0-15a2 2 0 0 1 2 2v16l-7-3l-7 3V5a2 2 0 0 1 2-2zm-6 4h2v2h2v2h-2v2h-2v-2H9V9h2z"
    />
  </svg>
));

export const BookmarkRemove = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M17 3a2 2 0 0 1 2 2v16l-7-3l-7 3V5a2 2 0 0 1 2-2zm-6 11l6.25-6.24l-1.41-1.42L11 11.18L8.41 8.59L7 10z"
    />
  </svg>
));

export const BookmarkFilled = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path fill="currentColor" d="M17 3a2 2 0 0 1 2 2v16l-7-3l-7 3V5a2 2 0 0 1 2-2z" />
  </svg>
));

export const CloseIcon = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      strokeDasharray="12"
      strokeDashoffset="12"
      d="M12 12l7 7M12 12l-7 -7M12 12l-7 7M12 12l7 -7"
    >
      <animate
        fill="freeze"
        attributeName="strokeDashoffset"
        dur="0.3s"
        values="12;0"
      />
    </path>
  </svg>
));

export const StarIcon = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2L9.19 8.63L2 9.24l5.46 4.73L5.82 21z"
    />
  </svg>
));

export const PlayIcon = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path fill="currentColor" d="M8 5.14v13.72L19 12z" />
  </svg>
));

export const DownloadIcon = component$<IconProps>(({ className: cls }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    className={cls}
    aria-hidden="true"
  >
    <path
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M12 4v10m0 0l4 -4m-4 4l-4 -4M5 19h14"
    />
  </svg>
));

export type VoidHandler = PropFunction<() => void>;
