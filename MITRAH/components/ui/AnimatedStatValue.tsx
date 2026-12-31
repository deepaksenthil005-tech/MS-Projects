"use client";

import React, { useEffect, useRef } from "react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function RollingDigit({
  digit,
  delayMs,
}: {
  digit: number;
  delayMs: number;
}) {
  const reelRef = useRef<HTMLSpanElement>(null);
  const offset = `-${digit * 10}%`;

  useEffect(() => {
    const el = reelRef.current;
    if (!el || digit === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const anim = el.animate(
      [
        { transform: "translateY(0%)" },
        { transform: `translateY(-${digit * 10}%)` },
      ],
      {
        duration: 700,
        delay: delayMs,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      },
    );

    return () => anim.cancel();
  }, [digit, delayMs]);

  return (
    <span
      className="inline-block overflow-hidden h-[1em] leading-[1em] align-top"
      aria-hidden="true"
    >
      <span
        ref={reelRef}
        className="flex flex-col"
        style={{ transform: `translateY(${offset})` }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="h-[1em] leading-[1em] flex items-center justify-center"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export interface AnimatedStatValueProps {
  value: number | string;
  format?: (v: number) => string;
  className?: string;
}

/** Odometer-style rolling digit animation for numeric stat values. */
export const AnimatedStatValue: React.FC<AnimatedStatValueProps> = ({
  value,
  format,
  className = "",
}) => {
  const formatted =
    typeof value === "number"
      ? format
        ? format(value)
        : String(value)
      : value;

  return (
    <span
      className={`inline-flex items-center ${className}`}
      aria-label={formatted}
    >
      {formatted.split("").map((char, idx) => {
        const parsed = Number(char);
        if (char >= "0" && char <= "9" && !Number.isNaN(parsed)) {
          return (
            <RollingDigit
              key={`${idx}-${char}`}
              digit={parsed}
              delayMs={idx * 60}
            />
          );
        }
        return (
          <span key={`${idx}-${char}`} aria-hidden="true">
            {char}
          </span>
        );
      })}
    </span>
  );
};

export default AnimatedStatValue;
