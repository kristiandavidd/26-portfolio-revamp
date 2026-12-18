"use client";

import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";

/**
 * Set by the section dock just before it navigates back to the home page. The
 * target travels in memory rather than in the URL, so the address stays
 * hash-free and the click still lands on the section that was asked for.
 */
let pendingSection: string | null = null;

export function setPendingSection(id: string) {
  pendingSection = id;
}

/**
 * A route change swaps the document under a running scroll controller, and Lenis
 * then re-applies its own target position to whatever page has just arrived —
 * which is why a case could open at the bottom when the previous page was left
 * there. Every route starts at the top instead, reset as soon as the new
 * document is committed. A section the dock carried over from a case page wins
 * over the top. It also runs on the first mount, so a reload lands at the top
 * rather than wherever the browser last left the reader.
 */
function ScrollReset() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    const pending = pendingSection;
    pendingSection = null;
    const target = pending ? document.getElementById(pending) : null;

    if (lenis) {
      // Measured first: the new document is a different height, and Lenis clamps
      // every target to the height it has cached.
      lenis.resize();
      if (target) {
        // The same offset the dock uses on the home page; the hero is clamped
        // to the top by Lenis.
        lenis.scrollTo(target, { offset: -24, immediate: true });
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

/**
 * Keeps the artwork from being saved or dragged out by accident: right-click
 * is cancelled on images, and drags that start on an image never begin. Text
 * selection and links are untouched.
 */
function ImageGuard() {
  useEffect(() => {
    const fromImage = (target: EventTarget | null) =>
      target instanceof Element && target.closest("img") !== null;

    const onContextMenu = (event: MouseEvent) => {
      if (fromImage(event.target)) event.preventDefault();
    };
    const onDragStart = (event: DragEvent) => {
      if (fromImage(event.target)) event.preventDefault();
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
    };
  }, []);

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
      <ImageGuard />
      {children}
    </ReactLenis>
  );
}
