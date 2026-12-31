"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  GraduationCap,
  Users,
  Sparkles,
  Paperclip,
  X,
} from "lucide-react";

export interface ExploreHeroBannerProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSubmit: (query: string) => void;
  onSelectKeyword: (keyword: string) => void;
  popularKeywords?: string[];
  totalCoursesCount?: number;
  totalLearnersCount?: string;
  averageRating?: string;
  totalMaterialsCount?: number;
  onUploadClick?: () => void;
  isLoading?: boolean;
}

export const ExploreHeroBanner: React.FC<ExploreHeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  totalCoursesCount = 32,
  totalLearnersCount = "12k+",
  totalMaterialsCount = 28,
  isLoading = false,
}) => {
  const [localInput, setLocalInput] = useState(searchQuery);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalInput(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localInput);
  };

  const handleClear = () => {
    setLocalInput("");
    onSearchChange("");
  };

  return (
    <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-[#1e1b4b] via-[#2e2694] to-[#4338ca] shadow-[0_12px_36px_rgba(30,27,75,0.18)] border border-indigo-400/20 p-5 sm:p-7 md:p-8 lg:p-9 transition-all">
      {/* Decorative Blur Spheres */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 w-80 h-80 rounded-full bg-violet-400/25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 right-12 w-52 h-52 rounded-full bg-indigo-300/15 blur-2xl" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Column: Headings & Search */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <div className="flex flex-wrap items-center gap-2 mb-2.5 sm:mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-300/30 backdrop-blur-md text-cyan-300 text-[10px] sm:text-[11px] font-extrabold tracking-wider uppercase">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              <span>LEARN WITHOUT LIMITS</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/30 backdrop-blur-md text-emerald-300 text-[10px] sm:text-[11px] font-bold">
              <Paperclip className="w-3 h-3" />
              <span>{totalMaterialsCount}+ Study Materials</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-[28px] lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
            Explore Courses & View Verified Study Materials.
          </h1>

          {/* Subtitle */}
          <p className="text-indigo-100/90 text-xs sm:text-[13px] leading-relaxed mt-2 sm:mt-2.5 max-w-lg font-normal">
            Discover practical, expert-led curriculums with instant access to
            lecture slides, cheat sheets, source code repositories, and homework
            datasets.
          </p>

          {/* Search Box Form */}
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg bg-white rounded-xl sm:rounded-2xl p-1 sm:p-1.5 pl-3.5 sm:pl-4 flex items-center gap-2 shadow-[0_6px_24px_rgba(0,0,0,0.12)] mt-4 sm:mt-5 group focus-within:ring-2 focus-within:ring-white/40 transition-all"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              value={localInput}
              onChange={(e) => {
                setLocalInput(e.target.value);
                onSearchChange(e.target.value);
              }}
              placeholder="Search courses, skills, or study materials..."
              className="w-full bg-transparent border-0 rounded-full outline-none ring-0 px-2 sm:px-3 py-2 sm:py-2.5 shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 text-slate-800 placeholder-slate-400 text-xs sm:text-[13px] font-medium"
            />
            {localInput && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 mr-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer shrink-0"
                aria-label="Clear search"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {/* <button
              type="submit"
              className="shrink-0 bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-semibold px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition-all shadow-xs hover:shadow-indigo-600/40 active:scale-95 cursor-pointer"
            >
              Search
            </button> */}
          </form>

          {/* Popular Tag Chips */}
          {/* <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3 text-xs">
            <span className="text-indigo-200/90 font-medium text-[11px] sm:text-xs">Popular:</span>
            {popularKeywords.map((keyword) => (
              <button
                key={keyword}
                type="button"
                onClick={() => handleKeywordClick(keyword)}
                className="px-2.5 sm:px-3 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium border border-white/15 backdrop-blur-xs transition-all duration-150 active:scale-95 cursor-pointer"
              >
                {keyword}
              </button>
            ))}
          </div> */}
        </div>

        {/* Right Column: Dynamic Orbit Stats graphic */}
        <div className="lg:col-span-5 flex items-center justify-center relative min-h-[190px] sm:min-h-[210px]">
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-60 md:h-60 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-indigo-300/20 animate-orbit-pulse" />
            <div className="absolute inset-4 sm:inset-5 rounded-full border border-indigo-200/30 border-dashed animate-spin-slow opacity-60" />
            <div className="absolute inset-8 sm:inset-10 rounded-full border border-white/20 bg-indigo-500/10 backdrop-blur-xs" />

            {/* Center Circle */}
            <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-indigo-500/50 via-indigo-600/70 to-indigo-800/80 border border-white/30 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.25)] flex flex-col items-center justify-center text-white text-center p-2 transition-transform hover:scale-105 duration-300">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 flex items-center justify-center mb-0.5 text-cyan-300">
                <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
              </div>
              {isLoading ? (
                <div className="h-6 w-9 rounded-md bg-white/25 animate-pulse my-0.5" />
              ) : (
                <span className="text-xl sm:text-2xl font-extrabold leading-none tracking-tight text-white drop-shadow-xs">
                  {totalCoursesCount}
                </span>
              )}
              <span className="text-[10px] sm:text-[11px] font-semibold text-indigo-100 tracking-tight mt-0.5">
                expert courses
              </span>
            </div>

            {/* Floating Badge 1: Learners */}
            <div className="absolute -top-1 right-0 sm:right-2 bg-white/95 rounded-xl sm:rounded-2xl p-2 sm:p-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.12)] border border-white/50 backdrop-blur-md flex items-center gap-2 sm:gap-2.5 z-20 animate-float-badge-1 transition-transform hover:scale-105">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-indigo-50 text-[#4f46e5] flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5 stroke-[2]" />
              </div>
              <div className="text-left pr-0.5">
                <p className="text-xs sm:text-[13px] font-extrabold text-slate-900 leading-none">
                  {totalLearnersCount}
                </p>
                <p className="text-[9px] sm:text-[10px] text-slate-500 font-semibold mt-0.5">
                  learners
                </p>
              </div>
            </div>

            {/* Floating Badge 2: Materials Count */}
            <div className="absolute -bottom-1 left-0 sm:left-2 bg-white/95 rounded-xl sm:rounded-2xl p-2 sm:p-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.12)] border border-white/50 backdrop-blur-md flex items-center gap-2 sm:gap-2.5 z-20 animate-float-badge-2 transition-transform hover:scale-105">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                <Paperclip className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="text-left pr-0.5">
                <p className="text-xs sm:text-[13px] font-extrabold text-slate-900 leading-none">
                  {totalMaterialsCount}+
                </p>
                <p className="text-[9px] sm:text-[10px] text-slate-500 font-semibold mt-0.5">
                  study materials
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreHeroBanner;
