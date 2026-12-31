"use client";

import React from "react";
import {
  CalendarDays,
  User2,
  CheckCircle2,
  FolderOpen,
  Layers,
  Sparkles,
} from "lucide-react";

export interface CourseHeroBannerProps {
  title: string;
  description: string;
  instructor: string;
  status: string;
  enrollmentStatus: string;
  isEnrolled: boolean;
  totalMaterials: number;
  publishedDate?: string | null;
  createdDate?: string | null;
  batchName?: string | null;
  batchStartDate?: string | null;
  gradient: string;
  monogram: string;
}

export const CourseHeroBanner: React.FC<CourseHeroBannerProps> = ({
  title,
  description,
  instructor,
  status,
  enrollmentStatus,
  isEnrolled,
  totalMaterials,
  publishedDate,
  createdDate,
  batchName,
  batchStartDate,
  gradient,
  monogram,
}) => {
  const batchSummary = [batchName?.trim(), batchStartDate]
    .filter(Boolean)
    .join(" - ");
  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-r ${gradient} p-5 sm:p-6 text-white overflow-hidden shadow-md`}
    >
      <div className="pointer-events-none absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -right-4 -bottom-4 w-28 h-28 rounded-full border-4 border-white/10" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2.5 max-w-3xl min-w-0 flex-1">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2">
            {isEnrolled && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[11px] font-bold shadow-2xs uppercase tracking-wider">
                <CheckCircle2 className="w-3 h-3 text-emerald-950" />
                <span>{enrollmentStatus}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/20 backdrop-blur-xs text-white text-[11px] font-semibold">
              <Sparkles className="w-2.5 h-2.5 text-amber-300" />
              <span>{status}</span>
            </span>
          </div>

          {/* Title */}
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug break-words">
            {title}
          </h1>

          {/* Description */}
          {/* <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed max-w-2xl line-clamp-2 break-all sm:break-words">
            {description}
          </p> */}

          {/* Meta items */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 pt-0.5 text-xs font-medium text-indigo-100">
            <div className="flex items-center gap-1.5">
              <User2 className="w-3.5 h-3.5 text-indigo-200" />
              <span className="truncate max-w-[240px]">
                Mentor: <strong className="font-bold text-white">{instructor}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-indigo-200" />
              <span>
                {totalMaterials}{" "}
                {totalMaterials === 1 ? "Material" : "Materials"}
              </span>
            </div>

            {(publishedDate || createdDate) && (
              <div className="flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-indigo-200" />
                <span>
                  {publishedDate
                    ? `Published ${publishedDate}`
                    : `Created ${createdDate}`}
                </span>
              </div>
            )}

            {batchSummary && (
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-200 shrink-0" />
                <span className="truncate max-w-[260px] sm:max-w-xs">
                  {batchSummary}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Monogram graphic badge */}
        <div className="hidden md:flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 shadow-xs shrink-0 self-center">
          <span className="text-xl font-black text-white tracking-tight">
            {monogram}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-100">
            Course
          </span>
        </div>
      </div>
    </div>
  );
};

export default CourseHeroBanner;
