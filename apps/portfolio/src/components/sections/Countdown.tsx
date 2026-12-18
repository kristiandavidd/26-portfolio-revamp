"use client";

import { useEffect, useState } from "react";
import { Container } from "@repo/ui";

// Indonesia has no daylight saving, so a fixed +07:00 anchor is exact.
const TARGET = new Date("2030-06-20T00:00:00+07:00").getTime();

type Parts = {
  days: string;
  hours: string;
  min: string;
  sec: string;
};

function remaining(now: number): Parts {
  const totalSeconds = Math.max(0, Math.floor((TARGET - now) / 1000));
  const pad = (value: number) => String(value).padStart(2, "0");

  return {
    days: String(Math.floor(totalSeconds / 86400)).padStart(2, "0"),
    hours: pad(Math.floor((totalSeconds % 86400) / 3600)),
    min: pad(Math.floor((totalSeconds % 3600) / 60)),
    sec: pad(totalSeconds % 60),
  };
}

const UNITS: { key: keyof Parts; label: string }[] = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "min", label: "Min" },
  { key: "sec", label: "Sec" },
];

export function Countdown() {
  // Null until the client clock takes over, so server and client markup agree.
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    const tick = () => setParts(remaining(Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      id="countdown"
      aria-label="Countdown to 20 June 2030"
      className="bg-white"
    >
      <Container className="py-10 sm:py-14">
        {/* One gradient on the whole row, clipped to the digits, so the colour
            sweeps diagonally from Days to Sec instead of restarting per cell. */}
        <div className="grid w-full grid-cols-4 gap-4 bg-gradient-to-br from-[#ff8a3d] via-orange to-[#c23d00] bg-clip-text text-transparent">
          {UNITS.map(({ key, label }) => (
            <div key={key} className="text-center">
              <span className="font-countdown block text-[clamp(1.75rem,7vw,5.5rem)] leading-none tabular-nums">
                {parts ? parts[key] : "--"}
              </span>
              <span className="mt-3 block font-mono text-[9px] tracking-[0.24em] text-black uppercase sm:text-[11px]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
