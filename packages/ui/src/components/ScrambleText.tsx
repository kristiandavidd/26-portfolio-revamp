"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";

type ScrambleTextProps = {
    text: string;
    /** How long the whole string takes to settle, in ms. */
    duration?: number;
    /** Refresh cadence of the scrambled glyphs, in ms. */
    interval?: number;
    /** Wait before the decode starts, in ms. */
    delay?: number;
};

type Phase = "idle" | "running" | "done";

type Word = {
    start: number;
    value: string;
    whitespace: boolean;
};

/**
 * Decodes text into place when it scrolls into view: every character flickers
 * through random glyphs before settling to the real one, left to right.
 *
 * Characters keep the width of their final glyph and words are kept together
 * as `inline-block` units, so the heading never reflows or breaks mid-word
 * while it scrambles. Reduced-motion readers get the finished string at once.
 */
export function ScrambleText({
    text,
    duration = 1400,
    interval = 70,
    delay = 0,
}: ScrambleTextProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const [phase, setPhase] = useState<Phase>("idle");
    const [display, setDisplay] = useState(() => text.split(""));
    const [settled, setSettled] = useState(0);

    const chars = useMemo(() => text.split(""), [text]);
    const words = useMemo<Word[]>(() => {
        let cursor = 0;
        return text
            .split(/(\s+)/)
            .filter(Boolean)
            .map((segment) => {
                const start = cursor;
                cursor += segment.length;
                return {
                    start,
                    value: segment,
                    whitespace: /^\s+$/.test(segment),
                };
            });
    }, [text]);
    const visible = useMemo(
        () =>
            chars
                .map((char, index) => (/\s/.test(char) ? -1 : index))
                .filter((index) => index >= 0),
        [chars]
    );
    const rank = useMemo(() => {
        const map: number[] = new Array(chars.length).fill(-1);
        visible.forEach((charIndex, order) => {
            map[charIndex] = order;
        });
        return map;
    }, [chars.length, visible]);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setPhase("done");
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                observer.disconnect();
                setPhase("running");
            },
            { threshold: 0.2 }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (phase !== "running") return;
        const count = visible.length;
        if (count === 0) {
            setPhase("done");
            return;
        }

        const source = text.split("");
        // Eased settle curve: most characters lock in early and only a shrinking
        // tail keeps scrambling, so the noise feels calm instead of frantic.
        const settleAt = visible.map((_, order) => {
            const t = count > 1 ? order / (count - 1) : 1;
            const eased = 1 - Math.pow(1 - t, 3);
            return delay + (eased * 0.92 + Math.random() * 0.08) * duration;
        });
        const started = performance.now();

        const tick = () => {
            const elapsed = performance.now() - started;
            let done = 0;
            while (done < count && settleAt[done] <= elapsed) done += 1;

            if (done >= count) {
                setDisplay(source);
                setSettled(count);
                setPhase("done");
                return true;
            }

            const next = source.slice();
            for (let order = done; order < count; order += 1) {
                next[visible[order]] =
                    GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            setDisplay(next);
            setSettled(done);
            return false;
        };

        if (tick()) return;
        const timer = window.setInterval(() => {
            if (tick()) window.clearInterval(timer);
        }, interval);

        return () => window.clearInterval(timer);
    }, [phase, text, visible, duration, interval, delay]);

    const running = phase === "running";

    function renderChar(index: number) {
        const char = chars[index];
        const scrambling = running && rank[index] >= settled;
        // Nothing readable before the observer fires, otherwise the final text
        // flashes in and then "re-animates", which looks broken on first paint.
        const invisible = scrambling || phase === "idle";
        // The last few characters that just locked in keep an orange trail for a
        // moment, which makes the decode feel like a readout rather than a swap.
        const justSettled =
            running && rank[index] < settled && rank[index] >= settled - 4;

        return (
            <span key={index} className="relative inline-grid">
                <span
                    className={
                        invisible
                            ? "invisible"
                            : justSettled
                                ? "text-[var(--color-orange,currentColor)]"
                                : undefined
                    }
                >
                    {char}
                </span>
                {scrambling ? (
                    <span className="pointer-events-none absolute inset-0 inline-flex items-center justify-center text-[var(--color-orange,currentColor)] opacity-80 [text-shadow:0_0_12px_currentColor]">
                        {display[index]}
                    </span>
                ) : null}
            </span>
        );
    }

    return (
        <>
            <span className="sr-only">{text}</span>
            <span ref={ref} aria-hidden className="inline">
                {words.map((word) => {
                    if (word.whitespace) {
                        return <Fragment key={word.start}>{word.value}</Fragment>;
                    }
                    return (
                        <span
                            key={word.start}
                            className="inline-block whitespace-nowrap"
                        >
                            {word.value.split("").map((_, offset) =>
                                renderChar(word.start + offset)
                            )}
                        </span>
                    );
                })}
            </span>
        </>
    );
}
