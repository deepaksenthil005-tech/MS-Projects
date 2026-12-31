"use client";

import React from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  Plus,
  User,
} from "lucide-react";
import { CourseResponseDto } from "@/types/course";

const formatDateTime = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

export interface CourseOverviewTabProps {
  course: CourseResponseDto;
  onEdit?: () => void;
  learningObjectives?: string[];
  courseCode?: string;
  category?: string;
  duration?: string;
  modulesCount?: number;
}

export const CourseOverviewTab: React.FC<CourseOverviewTabProps> = ({
  course,
  onEdit,
  learningObjectives,
  courseCode,
  category,
  duration,
  modulesCount,
}) => {
  const statusKey = course.status?.toLowerCase() || "draft";
  const isPublished = statusKey === "published";
  const isArchived = statusKey === "archived";

  const statusBadgeClass = isPublished
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : isArchived
      ? "bg-slate-100 text-slate-700 border-slate-200"
      : "bg-amber-50 text-amber-700 border-amber-200";

  return (
    <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: About this Course */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                About this Course
              </h3>
              <p className="text-xs text-slate-400">
                Course summary visible to students
              </p>
            </div>
          </div>

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        {course.description ? (
          <div className="max-h-90 overflow-y-auto rounded-xl bg-slate-50/80 border border-slate-100 p-4 sm:p-5">
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
              {course.description}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center space-y-2.5">
            <p className="text-xs sm:text-sm text-slate-500">
              No course description has been added yet.
            </p>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Description</span>
              </button>
            )}
          </div>
        )}

        {learningObjectives && learningObjectives.length > 0 && (
          <div className="pt-2 space-y-2.5 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Learning Objectives
            </h4>
            <ul className="space-y-2">
              {learningObjectives.map((obj, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl bg-slate-50/70 border border-slate-100 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Right: Course Information & Timeline */}
      <div className="lg:col-span-5 space-y-5">
        {(courseCode || category || duration || modulesCount !== undefined) && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-3.5">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Course Information
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {courseCode && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Course Code
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5">{courseCode}</p>
                </div>
              )}
              {category && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Category
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5">{category}</p>
                </div>
              )}
              {duration && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Duration
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5">{duration}</p>
                </div>
              )}
              {modulesCount !== undefined && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Modules
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {modulesCount} Modules
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Course Timeline
            </h3>
            <p className="text-xs text-slate-400">
              Creation, publishing &amp; update history
            </p>
          </div>
        </div>

        <div className="relative pl-7 space-y-5 before:content-[''] before:absolute before:left-[13px] before:top-3 before:bottom-3 before:w-px before:bg-slate-200">
          {/* Created */}
          <div className="relative p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="absolute -left-7 top-3.5 w-[26px] h-[26px] rounded-full bg-indigo-50 border-2 border-white ring-1 ring-indigo-200 flex items-center justify-center">
              <Calendar className="w-3 h-3 text-indigo-600" />
            </span>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-900">Course Created</p>
            </div>
            <p className="text-xs font-medium text-slate-600 mt-1">
              {formatDateTime(course.createdAt)}
            </p>
            <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1">
              <User className="w-3 h-3" />
              <span>by {course.createdByName || "Admin"}</span>
            </p>
          </div>

          {/* Published (only shown when published) */}
          {isPublished && (
            <div className="relative p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <span className="absolute -left-7 top-3.5 w-[26px] h-[26px] rounded-full border-2 border-white ring-1 bg-emerald-50 ring-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              </span>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">
                  Published to Catalog
                </p>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusBadgeClass}`}
                >
                  {course.status}
                </span>
              </div>
              {course.publishedAt && (
                <p className="text-xs font-medium text-slate-600 mt-1">
                  {formatDateTime(course.publishedAt)}
                </p>
              )}
            </div>
          )}

          {/* Last Updated */}
          <div className="relative p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <span className="absolute -left-7 top-3.5 w-[26px] h-[26px] rounded-full bg-violet-50 border-2 border-white ring-1 ring-violet-200 flex items-center justify-center">
              <Clock className="w-3 h-3 text-violet-600" />
            </span>
            <p className="text-xs font-bold text-slate-900">Last Modified</p>
            <p className="text-xs font-medium text-slate-600 mt-1">
              {formatDateTime(course.updatedAt)}
            </p>
            {course.updatedByName && (
              <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                <User className="w-3 h-3" />
                <span>by {course.updatedByName}</span>
              </p>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default CourseOverviewTab;
