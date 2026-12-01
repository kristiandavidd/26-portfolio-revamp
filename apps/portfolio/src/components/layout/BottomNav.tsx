"use client";

import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Briefcase,
  FolderKanban,
  Home,
  User,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { setPendingSection } from "./SmoothScrollProvider";

/**
 * The five anchors the dock offers, in the order they appear on the page.
 * Dephilia and Community are deliberately not here: they belong to a listed
 * anchor rather than standing on their own. Dephilia is part of the work, so it
 * reads as Projects, and Community sits with the credentials, so it reads as
 * Certifications.
 */
const SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "hero", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "certifications", label: "Certifications", icon: Award },
];

// The width of one item and the gap-0.5 between them, in px. The active pill
// is placed with these rather than measured, so it never depends on where the
// fixed dock happens to sit in the page when the route changes.
const ITEM_SIZE = 40;
const ITEM_GAP = 2;

// Fraction down the viewport that counts as the "active line". A section
// becomes active once its top crosses above this line; this works regardless
// of how tall a section is, unlike ratio-based IntersectionObserver checks.
const ACTIVE_LINE = 0.35;

export function BottomNav() {
  const pathname = usePathname();

  // Remounting the dock per route drops the section measured on the page we
  // came from. Landing on the home page then places the pill by measurement
  // instead of sliding it across the dock from the old position.
  return <SectionDock key={pathname} pathname={pathname} />;
}

function SectionDock({ pathname }: { pathname: string }) {
  const onHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!onHome) return;

    const measure = () => {
      const line = window.innerHeight * ACTIVE_LINE;
      let current = SECTIONS[0].id;

      for (const section of SECTIONS) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = section.id;
      }

      if (current === activeRef.current) return;
      activeRef.current = current;
      setActive(current);
    };

    // The first read waits a frame: ScrollReset jumps to the wanted section in
    // its own effect, and measuring before that would pick the position we are
    // about to leave.
    const frame = requestAnimationFrame(measure);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [onHome]);

  // On the home page the nav scrolls to the section itself. Elsewhere the
  // anchors do not exist, so the click goes back to the home page and the
  // wanted section is handed to ScrollReset in memory — no hash in the URL.
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, {
        offset: id === SECTIONS[0].id ? 0 : -24,
        duration: 1.2,
      });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // A case page belongs to the projects section, so that is the item shown as
  // current while off the home page.
  const current = onHome
    ? active
    : pathname.startsWith("/projects/")
      ? "projects"
      : null;
  const activeIndex = SECTIONS.findIndex((section) => section.id === current);

  return (
    <nav
      aria-label="Section navigation"
      className="relative flex items-center gap-0.5 rounded-full border border-line bg-white/90 p-1.5 shadow-lg backdrop-blur"
    >
      {/* One pill, moved by its own transform. It used to be a shared layout
          animation, but the dock is fixed: a scroll jump on a route change
          changed its measured page position and the pill flew in from outside
          the container before settling. The dock remounts per route, so the
          pill is already in place on arrival instead of sliding after the user
          has left the page; the slide stays for the scroll tracking on the home
          page, where the pill persists. */}
      {activeIndex >= 0 ? (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1.5 top-1.5 h-10 w-10 rounded-full bg-orange transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{
            transform: `translateX(${activeIndex * (ITEM_SIZE + ITEM_GAP)}px)`,
          }}
        />
      ) : null}
      {SECTIONS.map((section) => {
        const Icon = section.icon;
        const isActive = current === section.id;
        return (
          <Link
            key={section.id}
            href="/"
            scroll={false}
            onClick={(event) => {
              if (!onHome) {
                setPendingSection(section.id);
                return;
              }
              event.preventDefault();
              scrollTo(section.id);
            }}
            aria-label={section.label}
            aria-current={isActive}
            title={section.label}
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-black/40 transition-colors hover:text-black"
          >
            <Icon
              size={18}
              strokeWidth={2}
              className={`transition-colors duration-300 ${isActive ? "text-white" : ""
                }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
