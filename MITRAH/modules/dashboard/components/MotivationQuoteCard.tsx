"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { MotivationQuote } from "../types";

export interface MotivationQuoteCardProps {
  quoteData?: MotivationQuote;
  className?: string;
}

export const MOTIVATION_QUOTES: MotivationQuote[] = [
  {
    quote:
      "Success is not final; failure is not fatal, It is the courage to continue that counts.",
    author: "Winston S. Churchill",
  },
  {
    quote:
      "If you can't fly, then run, if you can't run, then walk, if you can't walk, then crawl, but whatever you do, you have to keep moving forward.",
    author: "Martin Luther King, Jr",
  },
  {
    quote: "Whether you think you can or think you can't, you're right.",
    author: "Henry Ford",
  },
  {
    quote: "It is not the mountain we conquer but ourselves.",
    author: "Edmund Hillary",
  },
  {
    quote: "Don't be afraid to give up the good to go for the great.",
    author: "John D. Rockefeller",
  },
];

const getCurrentQuote = (): MotivationQuote => {
  const currentHour = new Date().getHours();

  // Change quote every 3 hours
  const quoteIndex = Math.floor(currentHour / 3) % MOTIVATION_QUOTES.length;

  return MOTIVATION_QUOTES[quoteIndex];
};

const getTimeUntilNextQuote = (): number => {
  const now = new Date();

  const nextBoundary = new Date(now);
  nextBoundary.setHours((Math.floor(now.getHours() / 3) + 1) * 3, 0, 0, 0);

  return nextBoundary.getTime() - now.getTime();
};

export const MotivationQuoteCard: React.FC<MotivationQuoteCardProps> = ({
  quoteData,
  className = "",
}) => {
  const [currentQuote, setCurrentQuote] = useState<MotivationQuote>(
    MOTIVATION_QUOTES[0],
  );

  useEffect(() => {
    if (quoteData) {
      setCurrentQuote(quoteData);
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout>;

    const updateQuote = () => {
      setCurrentQuote(getCurrentQuote());

      // Schedule the next update at the next 3-hour boundary
      timeoutId = setTimeout(updateQuote, getTimeUntilNextQuote());
    };

    updateQuote();

    return () => clearTimeout(timeoutId);
  }, [quoteData]);

  const displayedQuote = quoteData ?? currentQuote;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e1b4b] via-[#242168] to-[#2e2b7a] text-white p-5 sm:p-6 shadow-md shadow-indigo-950/20 transition-all duration-300 ease-out hover:scale-[1.015] hover:-translate-y-1 hover:shadow-xl will-change-transform ${className}`}
    >
      {/* Decorative subtle double quote mark watermark */}
      <span className="pointer-events-none select-none absolute top-1 right-5 text-6xl font-serif text-white/[0.08] leading-none">
        ”
      </span>

      {/* Decorative ambient circle */}
      <div className="pointer-events-none absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-indigo-500/10 blur-xl" />

      <div className="relative z-10 space-y-3">
        {/* Teal Sparkle Icon */}
        <div className="text-teal-400">
          <Sparkles className="w-4 h-4 fill-teal-400 text-teal-400" />
        </div>

        {/* Quote text */}
        <p className="text-sm sm:text-[15px] font-bold text-white leading-snug tracking-tight">
          “{displayedQuote.quote}”
        </p>

        {/* Author */}
        <p className="text-xs font-normal text-indigo-200/90 pt-0.5">
          — {displayedQuote.author}
        </p>
      </div>
    </div>
  );
};

export default MotivationQuoteCard;
