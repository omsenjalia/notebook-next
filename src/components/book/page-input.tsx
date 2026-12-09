"use client";

import { useState } from "react";
import type { QRL } from "@/lib/qwik-compat";

/**
 * The "page box" input from the original notebook.
 *
 * In Qwik the input's `value` was only rewritten when the reader re-rendered
 * from a state change, so typing "11" stayed in the box while the page jumped.
 * A plain React controlled input would snap back to the derived label after
 * every keystroke, so the typed text is kept in a local draft until the field
 * loses focus (Enter blurs it, exactly like the original).
 */
export const PageInput = (props: {
  value: string;
  onPage: QRL<(value: string) => void>;
  className: string;
  ariaLabel?: string;
}) => {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      type="text"
      value={draft ?? props.value}
      aria-label={props.ariaLabel ?? "Page number"}
      className={props.className}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          (event.target as HTMLInputElement).blur();
        }
      }}
      onChange={(event) => {
        const next = (event.target as HTMLInputElement).value;
        setDraft(next);
        props.onPage(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
};
