"use client";

import { useEffect, useRef } from "react";

export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `action` once, the first time enough of the element is on screen. */
export function useFirstSight<T extends HTMLElement>(action: () => void, threshold = 0.5) {
  const element = useRef<T>(null);
  const latest = useRef(action);
  useEffect(() => {
    latest.current = action;
  });
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        latest.current();
      },
      { threshold },
    );
    if (element.current) seen.observe(element.current);
    return () => seen.disconnect();
  }, [threshold]);
  return element;
}
