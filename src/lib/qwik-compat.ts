"use client";

/**
 * Migration bridge: the notebook was written with Qwik primitives, so this
 * module gives React the same small surface (`component$`, signals, `$`,
 * `useOnWindow`) while the real implementation is React.
 *
 * It is intentionally tiny and dependency-free. New code should prefer
 * ordinary React state and effects; this exists so the ported components keep
 * their original structure and behaviour.
 */

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { FC, ReactNode } from "react";

/** Qwik's lazy-loadable function type; in React it is just a function. */
export type QRL<T> = T;
/** Qwik's serialisable handler type; in React it is just a function. */
export type PropFunction<T> = T;

/**
 * Qwik wraps handlers in `$()` so they can be serialised. React handlers stay
 * in the component, so this is the identity function.
 */
export function $<T>(fn: T): T {
  return fn;
}

/**
 * Qwik component factory. The returned function is a normal React component;
 * `component$` only kept the JSX readable during the port.
 */
export function component$<P extends object = object>(
  fn: (props: P) => ReactNode,
): FC<P> {
  return fn as unknown as FC<P>;
}

/**
 * Module-level browser check. Client components are also rendered on the
 * server for the initial HTML, where this is false; the browser bundle
 * evaluates its own copy as true.
 */
export const isBrowser = typeof window !== "undefined";

export type Signal<T> = { value: T };

/**
 * Qwik-style signal.
 *
 * The returned object is stable and mutable: `signal.value = next` updates the
 * stored value immediately and schedules a React render, so the ported logic
 * (including callbacks inside timers) reads the latest value exactly as it did
 * under Qwik. Prefer `useState` in new code.
 */
export function useSignal<T>(initial?: T | (() => T)): Signal<T> {
  const [, force] = useReducer((n: number) => n + 1, 0);
  const [box] = useState<Signal<T>>(() => ({
    value: (typeof initial === "function" ? (initial as () => T)() : initial) as T,
  }));

  return useMemo(
    () =>
      new Proxy(box, {
        get(object, property) {
          if (property === "current") return object.value;
          return Reflect.get(object, property);
        },
        set(object, property, value) {
          if (property === "current") object.value = value as T;
          else Reflect.set(object, property, value);
          force();
          return true;
        },
      }) as Signal<T>,
    [box],
  );
}

/** Qwik's global event helper, implemented with a latest-handler ref. */
export function useOnWindow<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
) {
  const latest = useRef(handler);

  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    const listener = (event: Event) =>
      latest.current(event as WindowEventMap[K]);
    window.addEventListener(type, listener as EventListener);
    return () => window.removeEventListener(type, listener as EventListener);
  }, [type]);
}
