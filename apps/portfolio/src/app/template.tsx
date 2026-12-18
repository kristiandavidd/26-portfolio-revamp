"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { getSlideDirection, usePageRevealState } from "@/lib/page-reveal";

/**
 * Remounts on every route change, so each page arrives from the direction that
 * was travelled. The slide stays parked under the loader curtain and starts the
 * instant the curtain lifts, which keeps the swap reading as one motion.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reveal = usePageRevealState();
  const [vector] = useState(getSlideDirection);

  const style = {
    "--slide-x": `${vector.x}px`,
    "--slide-y": `${vector.y}px`,
  } as CSSProperties;

  return (
    <div
      style={style}
      className={`route-slide flex flex-1 flex-col overflow-x-clip ${reveal === "animated"
        ? "is-revealed"
        : reveal === "instant"
          ? "is-live"
          : ""
        }`}
    >
      {children}
    </div>
  );
}
