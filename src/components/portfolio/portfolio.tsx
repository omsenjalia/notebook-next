"use client";

/**
 * Host for the enchanting library.
 *
 * Two states only: EXPLORE (3D scene + scroll timeline) and READING
 * (the inherited BookReader). The reader owns all page state; this component
 * only decides which book is open and when to hand control back to the scene.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { BookReader } from "@/components/book/reader";
import { EnchantScene } from "./enchant-scene";
import { SECTIONS, SECTION_CONTENT, sectionById } from "./sections";

const MODE_KEY = "enchant-library-mode-v1";
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const initialMode = (phone: boolean): "scroll" | "direct" => {
  if (typeof window === "undefined") return "scroll";
  const saved = window.localStorage.getItem(MODE_KEY);
  if (saved === "scroll" || saved === "direct") return saved;
  return phone ? "direct" : "scroll";
};

const bookParam = () => {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("book");
};

const setBookParam = (id: string | null) => {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("book", id);
  else url.searchParams.delete("book");
  window.history.replaceState(null, "", url);
};

export function Portfolio() {
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<"scroll" | "direct">("scroll");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const progressRef = useRef(0);
  const pendingDelta = useRef(0);
  const progressRaf = useRef(0);
  const touchY = useRef<number | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  /* Environment and deep links. */
  useEffect(() => {
    /* Defer to a frame so the rule against cascading setState in an effect
       body is respected, and so SSR markup always matches the first paint. */
    const frame = requestAnimationFrame(() => {
      const phone = window.matchMedia("(max-width: 767px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setIsPhone(phone);
      setReducedMotion(reduce);
      setMode(phone || reduce ? "direct" : initialMode(phone));
      const linked = bookParam();
      if (linked && SECTION_CONTENT[linked]) setActiveId(linked);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  /* Scroll → progress. A virtual runway keeps the canvas clickable: no
     transparent scroll layer sits over the books. The value is a pure
     accumulator, so wheel-up retraces wheel-down exactly. */
  useEffect(() => {
    if (activeId || mode !== "scroll") return;
    /* Coalesce wheel/touch bursts into one state update per frame. */
    const add = (delta: number) => {
      pendingDelta.current += delta;
      if (progressRaf.current) return;
      progressRaf.current = requestAnimationFrame(() => {
        progressRaf.current = 0;
        const next = clamp01(progressRef.current + pendingDelta.current);
        pendingDelta.current = 0;
        progressRef.current = next;
        setProgress(next);
      });
    };
    const onWheel = (event: WheelEvent) => add(event.deltaY * 0.00055);
    const onTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (y === undefined || touchY.current === null) return;
      add((touchY.current - y) * 0.003);
      touchY.current = y;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "PageDown" || event.key === "ArrowDown") add(0.1);
      if (event.key === "PageUp" || event.key === "ArrowUp") add(-0.1);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      if (progressRaf.current) cancelAnimationFrame(progressRaf.current);
      progressRaf.current = 0;
      pendingDelta.current = 0;
    };
  }, [activeId, mode]);

  const select = useCallback((id: string) => {
    setActiveId(id);
    setBookParam(id);
  }, []);

  const exit = useCallback(() => {
    setActiveId(null);
    setBookParam(null);
  }, []);

  const toggleMode = useCallback(() => {
    setMode((current) => {
      const next = current === "scroll" ? "direct" : "scroll";
      window.localStorage.setItem(MODE_KEY, next);
      return next;
    });
  }, []);

  const onFallback = useCallback(() => setFallback(true), []);

  const activeSpec = activeId ? sectionById(activeId) : null;
  const nextIndex = activeId
    ? (SECTIONS.findIndex((section) => section.id === activeId) + 1) % SECTIONS.length
    : 0;
  const nextSpec = SECTIONS[nextIndex];
  const content = useMemo(
    () => (activeId ? SECTION_CONTENT[activeId] : null),
    [activeId],
  );

  return (
    <div
      className="portfolio-root"
      data-state={activeId ? "reading" : "explore"}
      data-book={activeId ?? ""}
      data-progress={progress.toFixed(3)}
      data-mode={mode}
    >
      <div className="scene-layer" aria-hidden={Boolean(activeId)} inert={Boolean(activeId)}>
        {fallback ? (
          <div className="scene-fallback">
            <p className="scene-eyebrow">The enchanting library</p>
            <h1>Choose a book</h1>
            <div className="fallback-spines">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  style={{ backgroundColor: section.colour }}
                  onClick={() => select(section.id)}
                  aria-label={`Open the ${section.title} book`}
                >
                  {section.title}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <EnchantScene
            progress={progress}
            mode={mode}
            reducedMotion={reducedMotion}
            paused={Boolean(activeId)}
            onSelect={select}
            onFallback={onFallback}
            tooltipRef={tooltipRef}
          />
        )}
      </div>

      <div
        className="scene-tooltip"
        ref={tooltipRef}
        data-visible="false"
        aria-hidden="true"
      />

      {!activeId && (
        <div
          className="scene-ui"
          style={{
            opacity: mode === "scroll" && progress < 0.02 ? 0 : 1,
            pointerEvents: mode === "scroll" && progress < 0.02 ? "none" : "auto",
            transition: "opacity 0.35s ease",
          }}
        >
          <div className="scene-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <header className="scene-header">
            <div>
              <p className="scene-eyebrow">A notebook portfolio</p>
              <h1>The Enchanting Library</h1>
            </div>
            <button
              type="button"
              className="scene-toggle"
              onClick={toggleMode}
              aria-pressed={mode === "scroll"}
              aria-label="Toggle scroll animations"
            >
              <span className="scene-toggle-dot" />
              Scroll animation {mode === "scroll" ? "on" : "off"}
            </button>
          </header>

          <nav className="scene-shelf-nav" aria-label="Books">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                style={{ ["--spine" as string]: section.colour }}
                onClick={() => select(section.id)}
              >
                <span className="nav-spine" />
                {section.title}
              </button>
            ))}
          </nav>

          {mode === "scroll" && !reducedMotion && !isPhone && (
            <p className="scene-hint" data-progress={progress.toFixed(2)}>
              Scroll to call the books from the shelves
            </p>
          )}
          {mode === "direct" && (
            <p className="scene-hint">
              {isPhone
                ? "Tap a glowing book to open"
                : "Hover a glowing spine, then click to open"}
            </p>
          )}
        </div>
      )}

      {activeId && content && (
        <div
          className="reader-layer"
          style={
            {
              "--color-book": activeSpec?.colour,
              "--color-book-glow": activeSpec?.glow,
            } as CSSProperties
          }
        >
          <BookReader
            key={activeId}
            content={content}
            storageKey={`enchant-${activeId}-bookmarks-v1`}
            startOnShelf={false}
            onExit={exit}
          />
          <div className="reader-switch">
            <button type="button" onClick={exit} aria-label="Close book and return to the library">
              ← Library
            </button>
            <span>{activeSpec?.title}</span>
            <button
              type="button"
              onClick={() => select(nextSpec.id)}
              aria-label={`Read the next book: ${nextSpec.title}`}
            >
              Next: {nextSpec.title} →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
