"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import PathnameObserver from "@/components/common/PathnameObserver";
import { useTenantBranding } from "@/hooks/useTenantBranding";

const SLIDE_COUNT = 2;
const AUTOPLAY_MS = 8000;

/* ───────────────────────── Shared bits ───────────────────────── */

const Icon = ({
  d,
  className = "w-5 h-5",
}: {
  d: string;
  className?: string;
}) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

type Feature = {
  title: string;
  desc: string;
  d: string;
  tone: string;
};

/** Numbered-feel list: icon tile + title + one-line description */
function FeatureList({ items }: { items: Feature[] }) {
  return (
    <ul className="flex flex-col gap-1.5 sm:gap-2 xl:gap-2.5 max-w-lg w-full flex-1 min-h-0 overflow-hidden justify-evenly">
      {items.map((f) => (
        <li
          key={f.title}
          className="group flex items-start gap-2 sm:gap-2.5 lg:gap-3 rounded-xl border border-slate-200/80 bg-white/75 backdrop-blur-sm px-2.5 py-1.5 sm:px-3 sm:py-2 xl:px-4 xl:py-3 transition-all hover:bg-white/95 hover:translate-x-1 hover:shadow-sm"
        >
          <span
            className={`mt-0.5 flex h-7 w-7 sm:h-7.5 sm:w-7.5 xl:h-9 xl:w-9 shrink-0 items-center justify-center rounded-lg xl:rounded-xl bg-gradient-to-br ${f.tone}`}
          >
            <Icon d={f.d} className="w-3.5 h-3.5 sm:w-4 sm:h-4 xl:w-5 xl:h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-slate-900 text-xs sm:text-sm font-semibold leading-snug">
              {f.title}
            </p>
            <p className="text-slate-500 text-[10.5px] sm:text-xs mt-0.5 leading-relaxed">
              {f.desc}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────── Slide 1: Learn. Build. Grow. ───────────────────────── */

const learnFeatures: Feature[] = [
  {
    title: "Industry-Relevant Courses",
    desc: "Learn technologies and skills aligned with current industry needs.",
    d: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4",
    tone: "from-indigo-500/20 to-indigo-500/5 text-indigo-700",
  },
  {
    title: "Hands-On Projects",
    desc: "Apply your knowledge through practical exercises and real-world projects.",
    d: "M13 10V3L4 14h7v7l9-11h-7z",
    tone: "from-amber-500/20 to-amber-500/5 text-amber-700",
  },
  {
    title: "Expert Mentorship",
    desc: "Get guidance and support from experienced mentors.",
    d: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    tone: "from-violet-500/20 to-violet-500/5 text-violet-700",
  },
  {
    title: "Learn at Your Pace",
    desc: "Follow a structured learning path that suits your goals.",
    d: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7",
    tone: "from-sky-500/20 to-sky-500/5 text-sky-700",
  },
  {
    title: "Track Your Progress",
    desc: "Monitor your achievements and stay motivated throughout your journey.",
    d: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    tone: "from-emerald-500/20 to-emerald-500/5 text-emerald-700",
  },
];

function LearnSlide() {
  return (
    <>
      {/* Illustration (behind the text) */}
      <img
        src="/techWithHuman.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -right-16 lg:-right-24 xl:-right-36 w-[360px] lg:w-[520px] xl:w-[700px] 2xl:w-[820px] h-auto object-contain opacity-30 lg:opacity-50 xl:opacity-85 z-0 select-none"
      />
      <div className="absolute inset-x-0 bottom-0 h-32 lg:h-40 bg-gradient-to-t from-slate-50 via-slate-50/70 to-transparent z-0 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5 text-indigo-700 text-xs font-semibold mb-2 sm:mb-2.5 lg:mb-3 w-fit shadow-xs shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Learn. Build. Grow.
        </div>

        <h1 className="text-xl sm:text-2xl lg:text-3xl xl:text-[2.6rem] 2xl:text-[2.9rem] font-extrabold text-slate-900 leading-[1.15] tracking-tight mb-1.5 sm:mb-2 max-w-lg shrink-0">
          Your Learning Journey{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600">
            Starts Here
          </span>
        </h1>

        <p className="text-slate-600 text-xs sm:text-xs lg:text-sm xl:text-base leading-relaxed max-w-md mb-2 sm:mb-2.5 lg:mb-3 shrink-0">
          Learn in-demand skills with practical training designed to prepare you
          for real-world opportunities.
        </p>

        <FeatureList items={learnFeatures} />

        {/* Bottom tagline */}
        <p className="mt-2 sm:mt-2.5 lg:mt-3 max-w-lg border-l-2 border-indigo-500 pl-3 sm:pl-3.5 text-xs sm:text-xs lg:text-sm xl:text-base font-medium italic text-slate-700 shrink-0">
          Turn your curiosity into skills.{" "}
          <span className="text-indigo-600">
            Turn your skills into confidence.
          </span>
        </p>
      </div>
    </>
  );
}

/* ───────────────────────── Slide 2: Learn Today. Get Placed Tomorrow. ───────────────────────── */

const careerFeatures: Feature[] = [
  {
    title: "Career Guidance",
    desc: "Discover career paths that match your skills and interests.",
    d: "M21 12a9 9 0 11-18 0 9 9 0 0118 0z M15.536 8.464l-2.121 5.657-5.657 2.121 2.121-5.657 5.657-2.121z",
    tone: "from-indigo-500/20 to-indigo-500/5 text-indigo-700",
  },
  {
    title: "Resume Building",
    desc: "Create a professional resume that highlights your strengths and projects.",
    d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    tone: "from-sky-500/20 to-sky-500/5 text-sky-700",
  },
  {
    title: "Interview Preparation",
    desc: "Practice technical questions, mock interviews, and communication skills.",
    d: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",
    tone: "from-violet-500/20 to-violet-500/5 text-violet-700",
  },
  {
    title: "Placement Assistance",
    desc: "Get support in identifying relevant job opportunities and preparing for recruitment.",
    d: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    tone: "from-fuchsia-500/20 to-fuchsia-500/5 text-fuchsia-700",
  },
  {
    title: "Job-Ready Skills",
    desc: "Build the technical and professional skills employers look for.",
    d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    tone: "from-emerald-500/20 to-emerald-500/5 text-emerald-700",
  },
];

// Slide 2 uses a bento layout: one hero card + four tiles
const careerHero = careerFeatures[4];
const careerTiles = careerFeatures.slice(0, 4);

function CareerSlide() {
  return (
    <>
      {/* Bottom-right illustration */}
      <img
        src="/currentTech.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -right-10 lg:-right-14 xl:-right-16 w-[240px] lg:w-[360px] xl:w-[460px] 2xl:w-[540px] h-auto object-contain opacity-35 lg:opacity-55 xl:opacity-85 z-0 select-none"
      />
      <div className="absolute inset-x-0 bottom-0 h-32 lg:h-40 bg-gradient-to-t from-slate-50 via-slate-50/70 to-transparent z-0 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5 text-indigo-700 text-xs font-semibold mb-2 sm:mb-2.5 lg:mb-3 w-fit shadow-xs shrink-0">
          <Icon
            d="M13 10V3L4 14h7v7l9-11h-7z"
            className="w-3.5 h-3.5 text-amber-500"
          />
          Learn Today. Get Placed Tomorrow.
        </div>

        <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-[2.6rem] 2xl:text-[2.9rem] font-extrabold text-slate-900 leading-[1.15] tracking-tight mb-1.5 sm:mb-2 max-w-lg shrink-0">
          Your Career,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-sky-600 to-indigo-600">
            Our Commitment
          </span>
        </h2>

        <p className="text-slate-600 text-xs sm:text-xs lg:text-sm xl:text-base leading-relaxed max-w-md mb-2 sm:mb-2.5 lg:mb-3 shrink-0">
          Go beyond learning with career-focused training and placement
          preparation to help you take the next step.
        </p>

        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 xl:gap-3 max-w-lg w-full flex-1 min-h-0 content-start">
          {/* Hero card */}
          <div className="col-span-2 flex items-center gap-3 sm:gap-3.5 xl:gap-4 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-2.5 sm:p-3 xl:p-4 text-white shadow-lg shadow-indigo-900/20">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 xl:h-11 xl:w-11 shrink-0 items-center justify-center rounded-lg xl:rounded-xl bg-white/20 ring-1 ring-white/30">
              <Icon d={careerHero.d} className="w-4 h-4 sm:w-4.5 sm:h-4.5 xl:w-6 xl:h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm xl:text-base font-bold leading-snug">
                {careerHero.title}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs leading-relaxed text-white/85">
                {careerHero.desc}
              </p>
            </div>
          </div>

          {/* Tiles */}
          {careerTiles.map((f) => (
            <div
              key={f.title}
              className="group relative rounded-xl border border-slate-200/80 bg-white/75 backdrop-blur-sm p-2 sm:p-2.5 xl:p-3.5 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md hover:shadow-indigo-950/5 flex flex-col justify-start"
            >
              <div
                className={`mb-1 sm:mb-1.5 xl:mb-2 flex h-6 w-6 sm:h-7 sm:w-7 xl:h-8 xl:w-8 items-center justify-center rounded-lg xl:rounded-xl bg-gradient-to-br ${f.tone}`}
              >
                <Icon
                  d={f.d}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 xl:w-4.5 xl:h-4.5"
                />
              </div>
              <p className="text-slate-900 text-xs sm:text-sm font-semibold leading-snug">
                {f.title}
              </p>
              <p className="text-slate-500 text-[10.5px] sm:text-xs mt-0.5 sm:mt-1 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ───────────────────────── Showcase (slider) ───────────────────────── */

const slides = [LearnSlide, CareerSlide];

export default function AuthShowcase() {
  const [pathname, setPathname] = useState("");
  const {
    brandName,
    brandLogo,
    brandInitials,
    isLoading: isBrandingLoading,
  } = useTenantBranding(pathname);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const go = useCallback((i: number) => {
    const nextIndex = ((i % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT;
    setActive(nextIndex);
  }, []);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setActive((a) => (a + 1) % SLIDE_COUNT),
      AUTOPLAY_MS,
    );
    return () => clearInterval(id);
  }, [paused, active]);

  const slideState = (i: number) =>
    i === active
      ? "opacity-100 translate-x-0 pointer-events-auto"
      : i < active
        ? "opacity-0 -translate-x-10 pointer-events-none"
        : "opacity-0 translate-x-10 pointer-events-none";

  return (
    <aside
      role="region"
      aria-roledescription="carousel"
      aria-label={`About ${brandName}`}
      className="
        hidden md:flex
        md:w-[44%] lg:w-[46%] xl:w-[50%] 2xl:w-[54%]
        relative overflow-hidden
        bg-slate-50
        md:h-screen lg:h-full shrink-0
      "
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        if (e.key === "ArrowRight") go(active + 1);
      }}
    >
      {/* Shared background blobs */}
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-violet-600/25 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[420px] h-[420px] rounded-full bg-fuchsia-600/10 blur-3xl pointer-events-none" />
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
        }}
      />

      {/* Logo bar — pinned at top with soft gradient backdrop */}
      <div className="absolute top-0 inset-x-0 z-20 px-4 sm:px-6 lg:px-8 xl:px-12 pt-4 sm:pt-5 lg:pt-6 xl:pt-8 pb-3 pointer-events-none bg-gradient-to-b from-slate-50 via-slate-50/85 to-transparent">
        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3 w-fit">
          {isBrandingLoading ? (
            <>
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 rounded-lg sm:rounded-xl bg-slate-200 animate-pulse shrink-0" />
              <div className="space-y-1.5">
                <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
                <div className="h-2.5 w-24 rounded bg-slate-200 animate-pulse" />
              </div>
            </>
          ) : (
            <>
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 rounded-lg sm:rounded-xl overflow-hidden bg-white border border-slate-200 shadow-md shadow-indigo-950/10 shrink-0 flex items-center justify-center">
                {brandLogo ? (
                  <img
                    src={brandLogo}
                    alt={`${brandName} Logo`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs sm:text-sm font-extrabold text-indigo-700">
                    {brandInitials}
                  </span>
                )}
              </div>
              <div>
                <p className="text-slate-900 font-bold text-sm sm:text-base lg:text-lg leading-none tracking-tight">
                  {brandName}
                </p>
                <p className="text-indigo-600 text-[9px] sm:text-[10px] lg:text-[11px] font-semibold tracking-[0.2em] uppercase mt-0.5">
                  Learning And Placements
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Slides — no scroll, flex layout fits content */}
      {slides.map((Slide, i) => (
        <div
          key={i}
          ref={(el) => {
            slideRefs.current[i] = el;
          }}
          aria-hidden={i !== active}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${SLIDE_COUNT}`}
          className={`
            absolute inset-0
            overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden
            px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-14
            pt-16 sm:pt-18 lg:pt-20 xl:pt-24
            pb-16 sm:pb-18 lg:pb-18 xl:pb-22
            transition-all duration-700 ease-out
            ${slideState(i)}
          `}
        >
          <Slide />
        </div>
      ))}

      {/* Controls: prev — dots — next with soft gradient backdrop */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-12 pt-3 pb-3 sm:pb-4 lg:pb-5 pointer-events-none bg-gradient-to-t from-slate-50 via-slate-50/80 to-transparent">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Previous slide"
          className="pointer-events-auto flex h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 xl:h-11 xl:w-11 items-center justify-center rounded-full border border-slate-300 bg-white/80 text-slate-700 backdrop-blur-md transition-all hover:bg-white hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 cursor-pointer shadow-xs"
        >
          <Icon d="M15 19l-7-7 7-7" className="w-4 h-4 lg:w-5 lg:h-5" />
        </button>

        <div
          className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-slate-200/80 shadow-xs"
          role="tablist"
          aria-label="Choose slide"
        >
          {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
                i === active
                  ? "w-6 sm:w-8 bg-slate-900"
                  : "w-2 sm:w-2.5 bg-slate-400 hover:bg-slate-500"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next slide"
          className="pointer-events-auto flex h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 xl:h-11 xl:w-11 items-center justify-center rounded-full border border-slate-300 bg-white/80 text-slate-700 backdrop-blur-md transition-all hover:bg-white hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 cursor-pointer shadow-xs"
        >
          <Icon d="M9 5l7 7-7 7" className="w-4 h-4 lg:w-5 lg:h-5" />
        </button>
      </div>
    </aside>
  );
}
