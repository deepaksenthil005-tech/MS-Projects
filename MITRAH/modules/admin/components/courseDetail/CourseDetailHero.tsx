"use client";

import React from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit2,
  FolderOpen,
  Layers,
  Loader2,
  UploadCloud,
  User,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import Dropdown from "@/components/ui/Dropdown";
import { COURSE_STATUS_OPTIONS } from "@/modules/admin/components/CourseTableControls";
import { CourseResponseDto } from "@/types/course";

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export interface CourseDetailHeroProps {
  course: CourseResponseDto;
  readOnly?: boolean;
  courseCode?: string;
  category?: string;
  duration?: string;
  modulesCount?: number;
  materialsCount: number;
  studentsCount?: number;
  isUpdatingStatus?: boolean;
  onStatusChange?: (status: string) => void;
  onEdit?: () => void;
  onUpload?: () => void;
}

export const CourseDetailHero: React.FC<CourseDetailHeroProps> = ({
  course,
  materialsCount,
  studentsCount,
  isUpdatingStatus = false,
  onStatusChange,
  readOnly = false,
  courseCode,
  category,
  duration,
  modulesCount,
  onEdit,
  onUpload,
}) => {
  const statusKey = course.status?.toLowerCase() || "draft";
  const isPublished = statusKey === "published";
  const isArchived = statusKey === "archived";

  const statusMeta = isPublished
    ? {
        label: "Published",
        dot: "bg-emerald-400",
        pill: "bg-emerald-500/20 text-emerald-100 border-emerald-400/35 hover:bg-emerald-500/30",
        icon: CheckCircle2,
      }
    : isArchived
      ? {
          label: "Archived",
          dot: "bg-slate-400",
          pill: "bg-slate-500/25 text-slate-100 border-slate-400/35 hover:bg-slate-500/35",
          icon: XCircle,
        }
      : {
          label: "Draft",
          dot: "bg-amber-400",
          pill: "bg-amber-500/20 text-amber-100 border-amber-400/35 hover:bg-amber-500/30",
          icon: Clock,
        };

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#131c31] via-[#1b2847] to-[#262054] text-white p-4 sm:p-5 overflow-hidden shadow-lg shadow-slate-900/10">
      {/* Bold visual cover glows & subtle mesh */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.9) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="pointer-events-none absolute -top-28 -right-16 w-80 h-80 rounded-full bg-indigo-500/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/4 w-72 h-72 rounded-full bg-violet-500/25 blur-3xl" />

      <div className="relative z-10 space-y-3.5">
        {/* Top Row: Emblem + Title + Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-indigo-400 via-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-950/50 ring-1 ring-white/25 shrink-0 font-mono text-sm font-black text-white">
              {(course as CourseResponseDto & { thumbnailGraphic?: string })
                .thumbnailGraphic || (
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              {(courseCode || category) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {courseCode && (
                    <span className="px-2 py-0.5 rounded-md bg-white/15 border border-white/15 font-mono text-[11px] font-bold text-indigo-100">
                      {courseCode}
                    </span>
                  )}
                  {category && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/30 border border-indigo-300/25 text-[11px] font-semibold text-indigo-100">
                      {category}
                    </span>
                  )}
                </div>
              )}
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug text-white break-words">
                {course.title}
              </h1>
              {readOnly && course.description && (
                <p className="text-xs sm:text-sm text-indigo-100/80 line-clamp-2 max-w-3xl">
                  {course.description}
                </p>
              )}
            </div>
          </div>

          {/* Right Controls: Status Dropdown / Badge + Edit + Upload */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {readOnly || !onStatusChange ? (
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-md select-none ${statusMeta.pill}`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dot}`}
                />
                <span className="text-xs font-bold">{course.status}</span>
              </div>
            ) : (
              <Dropdown<string>
                options={COURSE_STATUS_OPTIONS}
                value={course.status}
                disabled={isUpdatingStatus}
                align="right"
                menuClassName="!min-w-[165px] !rounded-xl !p-1.5 shadow-xl border-slate-200/90 z-30"
                trigger={(isOpen) => (
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border backdrop-blur-md transition-all select-none cursor-pointer ${statusMeta.pill} ${
                      isUpdatingStatus ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dot}`}
                    />
                    <span className="text-xs font-bold">{course.status}</span>
                    {isUpdatingStatus ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </div>
                )}
              >
                {(close) => (
                  <div className="space-y-0.5">
                    {COURSE_STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          close();
                          onStatusChange(opt.value);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-slate-100 text-slate-700 transition-colors text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {opt.icon}
                          <span>{opt.label}</span>
                        </div>
                        {course.status === opt.value && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </Dropdown>
            )}

            {!readOnly && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition backdrop-blur-md cursor-pointer active:scale-95"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}

            {!readOnly && onUpload && (
              <button
                type="button"
                onClick={onUpload}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-bold transition shadow-md cursor-pointer active:scale-95"
              >
                <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                <span>Upload Material</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Metadata Strip */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] sm:text-xs text-indigo-100/80">
          {modulesCount !== undefined && (
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Layers className="w-3.5 h-3.5 text-indigo-300" />
              <strong className="text-white font-bold">
                {modulesCount}
              </strong>{" "}
              {modulesCount === 1 ? "module" : "modules"}
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 font-medium">
            <FolderOpen className="w-3.5 h-3.5 text-indigo-300" />
            <strong className="text-white font-bold">
              {materialsCount}
            </strong>{" "}
            {materialsCount === 1 ? "material" : "materials"}
          </span>

          {studentsCount !== undefined && (
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 text-indigo-300" />
              <strong className="text-white font-bold">
                {studentsCount}
              </strong>{" "}
              enrolled {studentsCount === 1 ? "student" : "students"}
            </span>
          )}

          {duration && (
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-indigo-300" />
              {duration}
            </span>
          )}

          {course.mentorName && (
            <span className="inline-flex items-center gap-1.5 font-medium">
              <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
              Mentor: <strong className="text-white font-bold">{course.mentorName}</strong>
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 font-medium">
            <User className="w-3.5 h-3.5 text-indigo-300" />
            By {course.createdByName || "Admin"}
          </span>

          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-indigo-300" />
            Created {formatDate(course.createdAt)}
          </span>

          {isPublished && course.publishedAt && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Published {formatDate(course.publishedAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetailHero;
