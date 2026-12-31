"use client";

import React from "react";
import {
  BookOpen,
  UploadCloud,
  ArrowRight,
  User,
  Hourglass,
  CheckCircle2,
  XCircle,
  Ban,
  GraduationCap,
  Sparkles,
  CalendarDays,
} from "lucide-react";
import { Course } from "../types";
import { getEnrollmentInfo } from "@/utils/enrollment";
import Tooltip from "@/components/ui/Tooltip";

/**
 * Deterministic banner gradients so each course gets a stable, pleasant
 * color matching CourseCard.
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

export interface CourseListRowProps {
  course: Course;
  materialsCount?: number;
  onViewCourse?: (course: Course) => void;
  onViewMaterials?: (course: Course) => void;
  onUploadMaterial?: (course: Course) => void;
  onStartLearning?: (course: Course) => void;
}

export const CourseListRow: React.FC<CourseListRowProps> = ({
  course,
  onViewCourse,
  onUploadMaterial,
  onStartLearning,
}) => {
  const enrollmentInfo = getEnrollmentInfo(course);
  const courseRecord = course as unknown as Record<string, unknown>;
  const rejectionReason =
    typeof courseRecord.rejectionReason === "string"
      ? courseRecord.rejectionReason
      : undefined;

  const courseId =
    (typeof courseRecord.courseId === "string" && courseRecord.courseId) ||
    (typeof courseRecord.id === "string" && courseRecord.id) ||
    "";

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

  const instructor =
    (typeof courseRecord.createdByName === "string" &&
      courseRecord.createdByName) ||
    (typeof courseRecord.instructor === "string" && courseRecord.instructor) ||
    "Instructor";

  const status =
    typeof courseRecord.status === "string" ? courseRecord.status : undefined;
  const isPublished = status?.toLowerCase() === "published";

  const createdDate = formatDate(
    (typeof courseRecord.publishedAt === "string" &&
      courseRecord.publishedAt) ||
      (typeof courseRecord.createdAt === "string" && courseRecord.createdAt) ||
      null,
  );

  const category =
    (typeof courseRecord.category === "string" && courseRecord.category) ||
    "Course";

  const enrollmentTooltip = rejectionReason
    ? `Reason: ${rejectionReason}`
    : enrollmentInfo.state === "approved"
      ? "Enrolment approved"
      : enrollmentInfo.state === "pending"
        ? "Enrolment pending administrator review"
        : enrollmentInfo.state === "completed"
          ? "Course completed"
          : enrollmentInfo.state === "rejected"
            ? "Enrolment rejected"
            : enrollmentInfo.state === "cancelled"
              ? "Enrolment cancelled"
              : undefined;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 p-4 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[96px]">
      {/* Left: Monogram graphic & Main Info */}
      <div className="flex items-center gap-4 min-w-0 flex-1">
        {/* Monogram graphic */}
        <Tooltip content={`View ${course.title}`}>
          <div
            onClick={() => onViewCourse && onViewCourse(course)}
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white font-black text-xl flex items-center justify-center shrink-0 cursor-pointer shadow-sm group-hover:scale-105 transition-transform`}
          >
            {monogram}
          </div>
        </Tooltip>

        {/* Content details */}
        <div className="min-w-0 flex-1">
          {/* Row 1: Badges */}
          <div className="flex items-center gap-2 mb-1 overflow-hidden flex-nowrap">
            {status && (
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                  isPublished
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                    : "bg-slate-100 text-slate-600 border-slate-200/60"
                }`}
              >
                {isPublished && (
                  <Sparkles className="w-2.5 h-2.5 text-emerald-600 fill-emerald-600 shrink-0" />
                )}
                <span>{status}</span>
              </span>
            )}

            {/* Enrolment Status Badge */}
            {enrollmentInfo.isEnrolled && (
              <Tooltip content={enrollmentTooltip}>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                    enrollmentInfo.state === "approved"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                      : enrollmentInfo.state === "pending"
                        ? "bg-amber-50 text-amber-700 border-amber-200/60"
                        : enrollmentInfo.state === "rejected"
                          ? "bg-rose-50 text-rose-700 border-rose-200/60"
                          : enrollmentInfo.state === "completed"
                            ? "bg-purple-50 text-purple-700 border-purple-200/60"
                            : "bg-slate-100 text-slate-600 border-slate-200/60"
                  }`}
                >
                  {enrollmentInfo.state === "approved" && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  )}
                  {enrollmentInfo.state === "pending" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block shrink-0" />
                  )}
                  {enrollmentInfo.state === "rejected" && (
                    <XCircle className="w-3 h-3 text-rose-600 shrink-0" />
                  )}
                  {enrollmentInfo.state === "completed" && (
                    <GraduationCap className="w-3 h-3 text-purple-600 shrink-0" />
                  )}
                  {enrollmentInfo.state === "cancelled" && (
                    <Ban className="w-3 h-3 text-slate-500 shrink-0" />
                  )}
                  <span>{enrollmentInfo.badgeLabel}</span>
                </span>
              </Tooltip>
            )}
          </div>

          {/* Row 2: Title */}
          <Tooltip content={course.title}>
            <h4
              onClick={() => onViewCourse && onViewCourse(course)}
              className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer truncate"
            >
              {course.title}
            </h4>
          </Tooltip>

          {/* Row 3: Meta */}
          <div className="flex items-center gap-3 text-xs text-slate-500 font-medium mt-1 truncate">
            <span className="flex items-center gap-1 shrink-0">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{instructor}</span>
            </span>

            {createdDate && (
              <>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1 shrink-0 text-slate-400">
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{createdDate}</span>
                </span>
              </>
            )}

            {course.description && (
              <>
                <span className="text-slate-300 hidden lg:inline">•</span>
                <Tooltip content={course.description}>
                  <span className="text-slate-400 truncate hidden lg:inline font-normal cursor-default">
                    {course.description}
                  </span>
                </Tooltip>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        {/* Upload Material Button (admin only) */}
        {onUploadMaterial && (
          <Tooltip content="Upload Material">
            <button
              type="button"
              onClick={() => onUploadMaterial(course)}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 transition cursor-pointer shrink-0"
              aria-label="Upload Material"
            >
              <UploadCloud className="w-4 h-4" />
            </button>
          </Tooltip>
        )}

        {/* Action Button: Conditional based on Enrollment State */}
        {enrollmentInfo.state === "approved" ? (
          <Tooltip content="Start learning this course">
            <button
              type="button"
              onClick={() => {
                if (onStartLearning) onStartLearning(course);
                else onViewCourse?.(course);
              }}
              className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Start Learning</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </Tooltip>
        ) : enrollmentInfo.state === "pending" ? (
          <Tooltip content="Enrolment pending administrator approval">
            <button
              type="button"
              onClick={() => onViewCourse?.(course)}
              className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition cursor-pointer shrink-0"
              aria-label="Enrolment pending administrator approval"
            >
              <Hourglass className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="truncate">Awaiting Approval</span>
            </button>
          </Tooltip>
        ) : enrollmentInfo.state === "completed" ? (
          <Tooltip content="Review completed course">
            <button
              type="button"
              onClick={() => {
                if (onStartLearning) onStartLearning(course);
                else onViewCourse?.(course);
              }}
              className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 hover:bg-purple-100 text-xs font-bold transition cursor-pointer shrink-0"
            >
              <GraduationCap className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span>Review Course</span>
            </button>
          </Tooltip>
        ) : (
          <Tooltip content="View course overview and details">
            <button
              type="button"
              onClick={() => onViewCourse && onViewCourse(course)}
              className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
            >
              <span>Explore Course</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export default CourseListRow;
