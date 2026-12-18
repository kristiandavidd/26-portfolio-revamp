"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  resetPageReveal,
  setSlideDirection,
  signalPageReveal,
} from "@/lib/page-reveal";

/** How long the curtain stays up at minimum, so a fast hop still reads. */
const MIN_SHOW = 700;
const REVEAL_MS = 700;
/** Safety net: never leave the page covered if a navigation stalls. */
const MAX_WAIT = 6000;

/**
 * Full-screen loader used on the very first paint and on every route change.
 *
 * The ring does not spin: it fills 0 → 100, drains 100 → 0 and fills again,
 * while the butterfly sits still in the middle. Links are caught in the
 * capture phase so the curtain drops before Next swaps the route, and lifts
 * once the new pathname has committed.
 */
export function PageLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);

  const shownAt = useRef(Date.now());
  const pendingNav = useRef(false);
  const pathRef = useRef(pathname);
  const hideTimer = useRef<number | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const stallTimer = useRef<number | null>(null);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  const clearTimers = useCallback(() => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    if (stallTimer.current) window.clearTimeout(stallTimer.current);
    hideTimer.current = null;
    fadeTimer.current = null;
    stallTimer.current = null;
  }, []);

  const open = useCallback(() => {
    clearTimers();
    resetPageReveal();
    shownAt.current = Date.now();
    setClosing(false);
    setVisible(true);
  }, [clearTimers]);

  const close = useCallback(() => {
    clearTimers();
    const wait = Math.max(0, MIN_SHOW - (Date.now() - shownAt.current));
    hideTimer.current = window.setTimeout(() => {
      setClosing(true);
      signalPageReveal();
      fadeTimer.current = window.setTimeout(() => setVisible(false), REVEAL_MS);
    }, wait);
  }, [clearTimers]);

  // First load: wait for the window load event, then lift the curtain.
  // No "already ran" guard here: StrictMode remounts effects in dev, and a
  // one-shot flag would leave the curtain down for good on the second pass.
  useEffect(() => {
    const finish = () => close();
    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish, { once: true });
    }
    const fallback = window.setTimeout(finish, 2500);
    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(fallback);
    };
  }, [close]);

  // Lock the page while the curtain is down.
  useEffect(() => {
    if (!visible) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [visible]);

  // Route changes: catch internal link clicks and history hops.
  useEffect(() => {
    const startNav = (targetPath: string) => {
      pendingNav.current = true;
      setSlideDirection(pathRef.current, targetPath);
      open();
      if (stallTimer.current) window.clearTimeout(stallTimer.current);
      stallTimer.current = window.setTimeout(() => {
        pendingNav.current = false;
        close();
      }, MAX_WAIT);
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (in-page hash links) needs no curtain.
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }
      startNav(url.pathname);
    };

    const onPopState = () => startNav(window.location.pathname);

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [open, close]);

  // New page has committed: lift the curtain on the next frame.
  useEffect(() => {
    if (!pendingNav.current) return;
    pendingNav.current = false;
    if (stallTimer.current) window.clearTimeout(stallTimer.current);
    const frame = window.requestAnimationFrame(() => close());
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, close]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-black/50 transition-[clip-path] duration-[700ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${closing
        ? "pointer-events-none [clip-path:circle(0%_at_50%_50%)]"
        : "[clip-path:circle(150%_at_50%_50%)]"
        }`}
    >
      <div className="relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24">
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          className="absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            className="text-white/15"
          />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="var(--color-orange)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="289"
            className="loader-ring"
          />
        </svg>

        <span className="relative block h-12 w-12 sm:h-14 sm:w-14">
          <Image
            src="/butterfly-loader.webp"
            alt=""
            fill
            priority
            sizes="56px"
            className="object-contain"
          />
        </span>
      </div>
    </div>
  );
}
