"use client";

import { useEffect, useState } from "react";

const REVEAL_EVENT = "page:reveal";

export type SlideVector = { x: number; y: number };

/**
 * - `instant`: show the route at once, no slide (first paint).
 * - `waiting`: parked under the loader curtain until it lifts.
 * - `animated`: the curtain has started lifting, slide the route in.
 */
export type RevealState = "instant" | "waiting" | "animated";

/** Start pose for the very first paint: a soft rise from below. */
const FIRST_PAINT: SlideVector = { x: 0, y: 24 };

let revealState: RevealState = "instant";
let slide: SlideVector = FIRST_PAINT;

/**
 * The direction a route change should arrive from: sideways into a case (and
 * from case to case), the other way back to the wall, and a small lift for
 * anything else.
 */
export function setSlideDirection(from: string | null, to: string) {
  if (!from || from === to) {
    slide = { x: 0, y: 20 };
    return;
  }

  const fromCase = from.startsWith("/projects/");
  const toCase = to.startsWith("/projects/");

  if (!fromCase && toCase) {
    slide = { x: 48, y: 0 };
    return;
  }

  if (fromCase && !toCase && to === "/") {
    slide = { x: -48, y: 0 };
    return;
  }

  if (fromCase && toCase) {
    slide = { x: 48, y: 0 };
    return;
  }

  slide = { x: 0, y: 20 };
}

export function getSlideDirection() {
  return slide;
}

/** Called as a navigation begins so the incoming route waits for the curtain. */
export function resetPageReveal() {
  revealState = "waiting";
}

/** Called by the loader the moment the curtain starts lifting. */
export function signalPageReveal() {
  revealState = "animated";
  window.dispatchEvent(new Event(REVEAL_EVENT));
}

export function usePageRevealState(): RevealState {
  const [state, setState] = useState<RevealState>(() => revealState);

  useEffect(() => {
    if (revealState !== "waiting") {
      setState(revealState);
      return;
    }

    const onReveal = () => setState(revealState === "waiting" ? "instant" : revealState);
    window.addEventListener(REVEAL_EVENT, onReveal, { once: true });
    // Safety net: never leave a page hidden if the loader is absent.
    const fallback = window.setTimeout(() => {
      if (revealState === "waiting") revealState = "animated";
      setState(revealState);
    }, 1800);

    return () => {
      window.removeEventListener(REVEAL_EVENT, onReveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return state;
}

/** Flips to true once the loader has begun lifting the curtain. */
export function usePageReveal() {
  return usePageRevealState() !== "waiting";
}
