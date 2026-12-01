"use client";

import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";

/**
 * A route change swaps the document under a running scroll controller, and Lenis
 * then re-applies its own target position to whatever page has just arrived —
 * which is why a case could open at the bottom when the previous page was left
 * there. Every route starts at the top instead, reset as soon as the new
 * document is committed. A hash in the URL wins over the top, so the section
 * nav can send the reader back to a named section from a case page. It also
 * runs on the first mount, so a reload lands where the URL points rather than
 * wherever the browser last left the reader.
 */
function ScrollReset() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const target = hash
      ? document.getElementById(decodeURIComponent(hash))
      : null;

    if (lenis) {
      // Measured first: the new document is a different height, and Lenis clamps
      // every target to the height it has cached.
      lenis.resize();
      if (target) {
        // Matches the offset the section nav uses when it scrolls on the home
        // page itself; the hero sits flush against the top.
        lenis.scrollTo(target, {
          offset: hash === "hero" ? 0 : -24,
          immediate: true,
        });
        return;
      }
      lenis.scrollTo(0, { immediate: true });
      return;
    }

    if (target) {
      target.scrollIntoView();
      return;
    }

    window.scrollTo(0, 0);
  }, [pathname, lenis]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 1.2,
      }}
    >
      <ScrollReset />
      {children}
    </ReactLenis>
  );
}
