"use client";

import React from "react";
import {
  Star,
  BookOpen,
  Sparkles,
  Paperclip,
  UploadCloud,
  ArrowRight,
  User2,
  CalendarDays,
  CheckCircle2,
  Hourglass,
  XCircle,
} from "lucide-react";
import { Course, CourseDto } from "../types";
import { getEnrollmentInfo } from "@/utils/enrollment";
import Tooltip from "@/components/ui/Tooltip";

/**
 * Deterministic banner gradients so each course gets a stable, pleasant
 * color based on its id (avoids flicker between renders / refetches).
 */
const GRADIENTS = [
  "from-[#4f46e5] via-[#5d54f5] to-[#7466f8]",
  "from-[#0f766e] via-[#0d9488] to-[#14b8a6]",
  "from-[#1e224f] via-[#2a2f6b] to-[#3c4287]",
  "from-[#047857] via-[#059669] to-[#10b981]",
  "from-[#9f1239] via-[#be123c] to-[#e11d48]",
  "from-[#b45309] via-[#d97706] to-[#f59e0b]",
];

const NAMED_GRADIENTS: Record<string, string> = {
  purple: "from-[#4f46e5] via-[#5d54f5] to-[#7466f8]",
  teal: "from-[#0f766e] via-[#0d9488] to-[#14b8a6]",
  darkNavy: "from-[#1e224f] via-[#2a2f6b] to-[#3c4287]",
  emerald: "from-[#047857] via-[#059669] to-[#10b981]",
  crimson: "from-[#9f1239] via-[#be123c] to-[#e11d48]",
  amber: "from-[#b45309] via-[#d97706] to-[#f59e0b]",
  cyan: "from-[#0891b2] via-[#06b6d4] to-[#22d3ee]",
  indigo: "from-[#3730a3] via-[#4338ca] to-[#6366f1]",
};

function hashIndex(key: string, mod: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return mod > 0 ? hash % mod : 0;
}

function getBannerGradient(theme?: string, fallbackKey: string = ""): string {
  if (theme && NAMED_GRADIENTS[theme]) {
    return NAMED_GRADIENTS[theme];
  }
  return GRADIENTS[hashIndex(fallbackKey, GRADIENTS.length)];
}

/** Up-to-two-letter monogram derived from the course title or custom graphic. */
function getMonogram(title: string, customGraphic?: string): string {
  if (customGraphic) return customGraphic;
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export type CourseCardItem = CourseDto | Course;

export interface CourseCardProps<T extends CourseCardItem = CourseCardItem> {
  course: T;
  materialsCount?: number;
  onViewCourse?: (course: T) => void;
  onViewMaterials?: (course: T) => void;
  onUploadMaterial?: (course: T) => void;
  onStartLearning?: (course: T) => void;
}

export function CourseCard<T extends CourseCardItem = CourseCardItem>({
  course,
  materialsCount = 0,
  onViewCourse,
  onViewMaterials,
  onUploadMaterial,
  onStartLearning,
}: CourseCardProps<T>): React.ReactElement {
  const courseRecord = course as unknown as Record<string, unknown>;

  const enrollmentInfo = getEnrollmentInfo(
    courseRecord as {
      isEnrolled?: boolean;
      enrollmentStatus?: string | null;
    },
  );

  const courseId =
    (typeof courseRecord.courseId === "string" && courseRecord.courseId) ||
    (typeof courseRecord.id === "string" && courseRecord.id) ||
    "";

  const status =
    typeof courseRecord.status === "string" ? courseRecord.status : undefined;
  const isPublished = status?.toLowerCase() === "published";

  const createdDate = formatDate(
    (typeof courseRecord.publishedAt === "string" &&
      courseRecord.publishedAt) ||
      (typeof courseRecord.createdAt === "string" && courseRecord.createdAt) ||
      null,
  );

  const instructor =
    (typeof courseRecord.createdByName === "string" &&
      courseRecord.createdByName) ||
    (typeof courseRecord.instructor === "string" && courseRecord.instructor) ||
    "Instructor";

  const category =
    typeof courseRecord.category === "string"
      ? courseRecord.category
      : undefined;
  const rating =
    typeof courseRecord.rating === "number" ? courseRecord.rating : undefined;
  const reviewCount =
    typeof courseRecord.reviewCount === "number"
      ? courseRecord.reviewCount
      : undefined;
  const popularBadge = Boolean(courseRecord.popularBadge);

  const themeGradient =
    typeof courseRecord.themeGradient === "string"
      ? courseRecord.themeGradient
      : undefined;
  const gradient = getBannerGradient(themeGradient, courseId);

  const customGraphic =
    typeof courseRecord.thumbnailGraphic === "string"
      ? courseRecord.thumbnailGraphic
      : undefined;
  const monogram = getMonogram(course.title, customGraphic);

  const effectiveMaterialsCount =
    materialsCount > 0
      ? materialsCount
      : typeof courseRecord.materialsCount === "number"
        ? courseRecord.materialsCount
        : Array.isArray(courseRecord.materials)
          ? courseRecord.materials.length
          : 0;

  return (
    <div
      onClick={() => onViewCourse?.(course)}
      className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(30,27,75,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
    >
      {/* ── Top Media / Banner Graphic ── */}
      <div
        className={`relative h-38 sm:h-40 bg-gradient-to-br ${gradient} p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden shrink-0`}
      >
        {/* Subtle Decorative Concentric Rings */}
        <div className="pointer-events-none absolute -right-6 -bottom-6 w-32 h-32 rounded-full border-[6px] border-white/15" />
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-44 h-44 rounded-full border-[8px] border-white/10" />

        {/* Top Badges & Materials Tag */}
        <div className="relative z-10 flex items-center justify-between w-full gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {status ? (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold tracking-wide backdrop-blur-md ${
                  isPublished
                    ? "bg-white/95 text-emerald-700 shadow-xs"
                    : "bg-black/25 text-white"
                }`}
              >
                {isPublished && (
                  <Sparkles className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                )}
                {status}
              </span>
            ) : popularBadge ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-md shadow-xs text-indigo-700 text-[10px] font-bold">
                <Sparkles className="w-3 h-3 text-indigo-600 fill-indigo-600" />
                <span>Popular</span>
              </div>
            ) : null}
          </div>

          {/* Materials indicator tag / quick upload */}
          {effectiveMaterialsCount > 0 ? (
            <Tooltip content="Click to view course materials">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onViewMaterials) onViewMaterials(course);
                  else if (onViewCourse) onViewCourse(course);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white text-[10px] font-bold transition cursor-pointer shrink-0"
                aria-label="Click to view course materials"
              >
                <Paperclip className="w-3 h-3" />
                <span>{effectiveMaterialsCount} Materials</span>
              </button>
            </Tooltip>
          ) : onUploadMaterial ? (
            <Tooltip content="Upload materials">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadMaterial(course);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-xs text-indigo-100 text-[10px] font-medium transition cursor-pointer shrink-0"
                aria-label="Upload materials"
              >
                <UploadCloud className="w-3 h-3" />
                <span>Add material</span>
              </button>
            </Tooltip>
          ) : null}
        </div>

        {/* Bottom Banner Typo Monogram Watermark */}
        <div className="relative z-10 flex items-end justify-between">
          <span className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none drop-shadow-xs select-none group-hover:scale-105 transition-transform duration-300">
            {monogram}
          </span>
        </div>
      </div>

      {/* ── Card Body & Details ── */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="flex-1 flex flex-col">
          {/* Category & Rating or Instructor row */}
          <div className="flex items-center justify-between gap-2 mb-1.5 min-h-[20px]">
            {category ? (
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 truncate">
                {category}
              </span>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 truncate">
                <User2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{instructor}</span>
              </div>
            )}

            {rating != null && (
              <div className="flex items-center gap-1 text-xs font-bold text-slate-800 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{rating.toFixed(1)}</span>
                {reviewCount ? (
                  <span className="text-slate-400 font-normal text-[11px]">
                    ({reviewCount})
                  </span>
                ) : null}
              </div>
            )}
          </div>

          {/* Title */}
          <Tooltip content={course.title}>
            <h3
              onClick={(e) => {
                e.stopPropagation();
                onViewCourse?.(course);
              }}
              className="text-[15px] sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-1 cursor-pointer truncate"
            >
              {course.title}
            </h3>
          </Tooltip>

          {/* Description snippet - reserved 2-line height so cards never jump */}
          <Tooltip content={course.description || undefined}>
            <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed mt-1.5 line-clamp-2 min-h-[38px] sm:min-h-[40px] break-words">
              {course.description || "\u00A0"}
            </p>
          </Tooltip>

          {/* Instructor & Meta row - pinned to bottom of content block */}
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium mt-auto pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-600 truncate max-w-[150px]">
              <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                {instructor.slice(0, 1).toUpperCase()}
              </div>
              <span className="truncate text-[11px] font-semibold">
                {instructor}
              </span>
            </div>

            {createdDate ? (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0">
                <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                <span>{createdDate}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* ── Card Interactive Action Buttons ── */}
        <div className="pt-2 border-t border-slate-100/90 flex items-center justify-between gap-2 shrink-0 min-h-[42px]">
          {onUploadMaterial ? (
            <Tooltip content="Upload lecture slides, code or notes for this course">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadMaterial(course);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition active:scale-95 cursor-pointer"
                aria-label="Upload lecture slides, code or notes for this course"
              >
                <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                <span>Upload</span>
              </button>
            </Tooltip>
          ) : enrollmentInfo.isEnrolled ? (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] font-bold ${
                enrollmentInfo.state === "approved"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : enrollmentInfo.state === "pending"
                    ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                    : enrollmentInfo.state === "rejected"
                      ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                      : enrollmentInfo.state === "completed"
                        ? "bg-purple-50 text-purple-700 border border-purple-200/60"
                        : "bg-slate-100 text-slate-600 border border-slate-200/60"
              }`}
            >
              {enrollmentInfo.state === "approved" && (
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              )}
              {enrollmentInfo.state === "pending" && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block" />
              )}
              {enrollmentInfo.state === "rejected" && (
                <XCircle className="w-3 h-3 text-rose-600" />
              )}
              {enrollmentInfo.state === "completed" && (
                <CheckCircle2 className="w-3 h-3 text-purple-600" />
              )}
              <span>{enrollmentInfo.badgeLabel}</span>
            </span>
          ) : status ? (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] font-semibold ${
                isPublished
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isPublished && "Available"}
            </span>
          ) : (
            <div />
          )}

          {/* Action Button: Conditional based on Enrollment State */}
          {enrollmentInfo.state === "approved" ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onStartLearning) onStartLearning(course);
                else onViewCourse?.(course);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition shadow-xs active:scale-95 cursor-pointer ml-auto"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Start Learning</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : enrollmentInfo.state === "pending" ? (
            <Tooltip content="Enrolment pending administrator approval">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewCourse?.(course);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition active:scale-95 cursor-pointer ml-auto"
                aria-label="Enrolment pending administrator approval"
              >
                <Hourglass className="w-3.5 h-3.5 text-amber-600" />
                <span>Awaiting Approval</span>
              </button>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewCourse?.(course);
              }}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition shadow-xs active:scale-95 cursor-pointer ml-auto"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
