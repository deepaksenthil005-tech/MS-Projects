"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Star,
  BookOpen,
  FolderOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
  User2,
  CalendarDays,
  Loader2,
  Hourglass,
  XCircle,
} from "lucide-react";
import { Course, CourseDto } from "../types";
import { getEnrollmentInfo } from "@/utils/enrollment";
import Tooltip from "@/components/ui/Tooltip";
import {
  ENROLMENT_MODES,
  DeliveryModeEnum,
  type DeliveryMode,
} from "@/types/mode";

const ENROLMENT_MODES_LOCAL: DeliveryMode[] = ENROLMENT_MODES;

export type CourseDetailItem = CourseDto | Course;

export interface CourseDetailModalProps<
  T extends CourseDetailItem = CourseDetailItem,
> {
  course: T | null;
  isOpen: boolean;
  onClose: () => void;
  onEnroll?: (course: T, mode: DeliveryMode) => void;
  onStartLearning?: (course: T) => void;
  /** When true, the Enroll button shows a spinner and is disabled. */
  isEnrolling?: boolean;
  initialTab?: "overview" | "instructor";
  /** Optional legacy props accepted for backward compatibility */
  materials?: unknown[];
  onUploadMaterialClick?: (courseId: string) => void;
  onDeleteMaterial?: (materialId: string) => void;
  onDownloadMaterial?: (material: unknown) => void;
}

type TabType = "overview" | "instructor";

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

export function CourseDetailModal<
  T extends CourseDetailItem = CourseDetailItem,
>({
  course,
  isOpen,
  onClose,
  onEnroll,
  onStartLearning,
  isEnrolling = false,
  initialTab = "overview",
}: CourseDetailModalProps<T>): React.ReactElement | null {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>(
    DeliveryModeEnum.Online,
  );

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(initialTab);
      setSelectedMode(DeliveryModeEnum.Online);
    }
  }, [isOpen, initialTab, course]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !course) return null;

  const courseRecord = course as unknown as Record<string, unknown>;

  const enrollmentInfo = getEnrollmentInfo(
    courseRecord as {
      isEnrolled?: boolean;
      enrollmentStatus?: string | null;
    },
  );

  const isApproved =
    enrollmentInfo.state === "approved" || enrollmentInfo.state === "completed";
  const isPending = enrollmentInfo.state === "pending";
  const isActionDisabled =
    isEnrolling || (!isApproved && !enrollmentInfo.canEnroll);

  const status =
    typeof courseRecord.status === "string" ? courseRecord.status : undefined;
  const isPublished = status?.toLowerCase() === "published";

  const createdDate = formatDate(
    (typeof courseRecord.publishedAt === "string" &&
      courseRecord.publishedAt) ||
      (typeof courseRecord.createdAt === "string" && courseRecord.createdAt) ||
      null,
  );

  const publishedDate = formatDate(
    typeof courseRecord.publishedAt === "string"
      ? courseRecord.publishedAt
      : null,
  );

  const updatedDate = formatDate(
    typeof courseRecord.updatedAt === "string" ? courseRecord.updatedAt : null,
  );

  const instructor =
    (typeof courseRecord.instructor === "string" && courseRecord.instructor) ||
    (typeof courseRecord.createdByName === "string" &&
      courseRecord.createdByName) ||
    "Instructor";

  const instructorRole =
    typeof courseRecord.instructorRole === "string"
      ? courseRecord.instructorRole
      : "Course Instructor";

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
  const attachmentCount =
    typeof courseRecord.attachmentCount === "number"
      ? courseRecord.attachmentCount
      : undefined;
  const overview = Array.isArray(courseRecord.overview)
    ? (courseRecord.overview as string[])
    : undefined;
  const syllabus = Array.isArray(courseRecord.syllabus)
    ? (courseRecord.syllabus as Array<{
        moduleNumber: number;
        title: string;
        duration: string;
        lessons: string[];
      }>)
    : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#4338ca] p-5 sm:p-6 text-white shrink-0 overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 rounded-full border-[8px] border-white/10" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-4 right-4 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 h-5" />
          </button>

          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2.5 mb-2.5 pr-10">
            {enrollmentInfo.isEnrolled ? (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase ${
                  enrollmentInfo.state === "approved"
                    ? "bg-emerald-400 text-emerald-950 shadow-xs"
                    : enrollmentInfo.state === "pending"
                      ? "bg-amber-400 text-amber-950 shadow-xs"
                      : enrollmentInfo.state === "rejected"
                        ? "bg-rose-500 text-white shadow-xs"
                        : enrollmentInfo.state === "completed"
                          ? "bg-purple-500 text-white shadow-xs"
                          : "bg-slate-700 text-white shadow-xs"
                }`}
              >
                {enrollmentInfo.state === "approved" && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-950" />
                )}
                {enrollmentInfo.state === "pending" && (
                  <Hourglass className="w-3.5 h-3.5 text-amber-950" />
                )}
                {enrollmentInfo.state === "rejected" && (
                  <XCircle className="w-3.5 h-3.5 text-white" />
                )}
                {enrollmentInfo.state === "completed" && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                )}
                <span>Enrollment: {enrollmentInfo.badgeLabel}</span>
              </span>
            ) : null}

            {status ? (
              <span
                className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase ${
                  isPublished
                    ? "bg-white/20 text-white"
                    : "bg-white/10 text-white/80"
                }`}
              >
                {status}
              </span>
            ) : null}

            {category ? (
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-[11px] sm:text-xs font-bold tracking-wider uppercase">
                {category}
              </span>
            ) : null}

            {rating != null ? (
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-black/25 px-3 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{rating.toFixed(1)}</span>
                {reviewCount ? (
                  <span className="text-white/70 font-normal">
                    ({reviewCount.toLocaleString()})
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight pr-8 leading-tight break-words">
            {course.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-3 text-xs sm:text-sm text-indigo-100 font-medium pt-2.5 border-t border-white/15">
            <div className="flex items-center gap-2">
              <User2 className="w-4 h-4 text-indigo-200 shrink-0" />
              <span>{instructor}</span>
            </div>

            {attachmentCount ? (
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-indigo-200 shrink-0" />
                <span>
                  {attachmentCount}{" "}
                  {attachmentCount === 1 ? "material" : "materials"}
                </span>
              </div>
            ) : null}

            {createdDate ? (
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-indigo-200 shrink-0" />
                <span>Created {createdDate}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200/80 px-5 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`py-3 px-3.5 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "border-[#4f46e5] text-[#4f46e5]"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              Curriculum & Overview
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("instructor")}
              className={`py-3 px-3.5 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "instructor"
                  ? "border-[#4f46e5] text-[#4f46e5]"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              Instructor
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: CURRICULUM & OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  About this course
                </h4>
                <textarea
                  value={
                    course.description ||
                    "No description provided for this course yet."
                  }
                  readOnly
                  rows={5}
                  className="w-full min-h-[120px] max-h-[250px] resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm sm:text-base text-slate-700 leading-relaxed outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Key facts row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {status && (
                  <FactRow
                    icon={
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    }
                    label="Status"
                    value={status}
                  />
                )}
                <FactRow
                  icon={<User2 className="w-4 h-4 text-indigo-500 shrink-0" />}
                  label="Instructor"
                  value={instructor}
                />
                {publishedDate && (
                  <FactRow
                    icon={
                      <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
                    }
                    label="Published"
                    value={publishedDate}
                  />
                )}
                {updatedDate && (
                  <FactRow
                    icon={
                      <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                    }
                    label="Last updated"
                    value={updatedDate}
                  />
                )}
              </div>

              {overview && overview.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    What you&apos;ll learn
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {overview.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {syllabus && syllabus.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Curriculum Breakdown ({syllabus.length} Modules)
                  </h4>
                  <div className="space-y-3">
                    {syllabus.map((mod) => (
                      <div
                        key={mod.moduleNumber}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-2.5 hover:bg-slate-50/80 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                            Module {mod.moduleNumber}: {mod.title}
                          </span>
                          <span className="text-xs font-medium text-slate-500 px-2 py-0.5 rounded-lg bg-white border border-slate-200/80">
                            {mod.duration}
                          </span>
                        </div>

                        <ul className="text-xs sm:text-sm text-slate-600 space-y-1.5 list-disc list-inside leading-relaxed">
                          {mod.lessons.map((lesson, lIdx) => (
                            <li key={lIdx}>{lesson}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INSTRUCTOR */}
          {activeTab === "instructor" && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                  {instructor
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-slate-900">
                    {instructor}
                  </h4>
                  <p className="text-xs font-semibold text-indigo-600">
                    {instructorRole}
                  </p>
                  <p className="text-xs text-slate-500">
                    Professional instructor at Mitrah Career Labs.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Learning Mode Selector (when user can enroll) */}
        {!isApproved && !isPending && enrollmentInfo.canEnroll && onEnroll && (
          <div className="px-4 sm:px-5 py-3 bg-indigo-50/50 border-t border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <div>
              <p className="text-xs font-bold text-slate-800">
                Preferred Learning Mode
              </p>
              <p className="text-[11px] text-slate-500">
                Choose how you would like to attend this course
              </p>
            </div>
            <div className="inline-flex items-center rounded-xl bg-white p-1 border border-slate-200 shadow-2xs w-fit">
              {ENROLMENT_MODES_LOCAL.map((m) => {
                const active = selectedMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={isEnrolling}
                    onClick={() => setSelectedMode(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal Sticky Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-2 flex-wrap">
            {enrollmentInfo.isEnrolled ? (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  enrollmentInfo.state === "approved"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : enrollmentInfo.state === "pending"
                      ? "bg-amber-50 border border-amber-200 text-amber-800"
                      : enrollmentInfo.state === "rejected"
                        ? "bg-rose-50 border border-rose-200 text-rose-700"
                        : enrollmentInfo.state === "completed"
                          ? "bg-purple-50 border border-purple-200 text-purple-700"
                          : "bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                {enrollmentInfo.state === "approved" && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
                {enrollmentInfo.state === "pending" && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
                )}
                {enrollmentInfo.state === "rejected" && (
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                )}
                {enrollmentInfo.state === "completed" && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                )}
                <span>Enrollment: {enrollmentInfo.badgeLabel}</span>
              </span>
            ) : status ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Status: {status}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Close
            </button>

            <Tooltip
              content={
                enrollmentInfo.state === "rejected"
                  ? "Your enrollment request was rejected"
                  : isPending
                    ? "Your enrollment request is awaiting administrator approval"
                    : undefined
              }
            >
              <button
                type="button"
                disabled={isActionDisabled}
                onClick={() => {
                  if (isApproved) {
                    if (onStartLearning) {
                      onStartLearning(course);
                    } else {
                      onClose();
                    }
                  } else {
                    onEnroll?.(course, selectedMode);
                  }
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 ${
                  isApproved
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-indigo-600/25"
                    : isPending
                      ? "bg-amber-50 border border-amber-200 text-amber-800 shadow-none"
                      : "bg-[#4f46e5] hover:bg-[#4338ca] text-white shadow-indigo-600/25 disabled:bg-slate-100 disabled:border disabled:border-slate-200 disabled:text-slate-400 disabled:shadow-none"
                }`}
              >
                {isEnrolling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting…</span>
                  </>
                ) : isApproved ? (
                  <>
                    <BookOpen className="w-4 h-4" />
                    <span>Start Learning</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : isPending ? (
                  <>
                    <Hourglass className="w-4 h-4 text-amber-600" />
                    <span>Awaiting Approval</span>
                  </>
                ) : (
                  <>
                    <span>Enroll Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}

function FactRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
      <span className="mt-0.5">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="text-sm text-slate-700 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}

export default CourseDetailModal;
