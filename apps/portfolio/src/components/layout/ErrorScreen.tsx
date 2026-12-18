import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@repo/ui";

/**
 * Shared shell for the 403 / 404 / 500 pages: the About backdrop under a black
 * veil, the animated butterfly logo, the title, a short line and one way back
 * home.
 */
export function ErrorScreen({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-black text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-cover bg-top bg-no-repeat opacity-55"
        style={{ backgroundImage: "var(--about-bg)" }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/40" />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-1/3 bg-[linear-gradient(to_bottom,var(--color-black),transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[linear-gradient(to_top,var(--color-black),transparent)]"
      />

      <Container className="flex flex-col items-center py-24 text-center sm:py-32">
        <span className="relative block h-16 w-16 sm:h-20 sm:w-20">
          <Image
            src="/butterfly-loader.webp"
            alt=""
            fill
            sizes="80px"
            className="object-contain"
          />
        </span>

        <h1 className="font-display mt-8 max-w-2xl text-[clamp(1.75rem,6vw,4rem)] leading-[1] text-balance">
          {title}
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65 sm:text-base">
          {subtitle}
        </p>

        <Link
          href="/"
          className="group mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-medium text-white transition-colors duration-300 ease-out hover:bg-orange-dark"
        >
          Back to home
          <ArrowRight
            size={15}
            aria-hidden
            className="transition-transform duration-300 ease-out group-hover:translate-x-1"
          />
        </Link>
      </Container>
    </main>
  );
}
