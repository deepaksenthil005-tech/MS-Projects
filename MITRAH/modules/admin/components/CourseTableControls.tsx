"use client";

import React from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Edit2,
  Eye,
  FolderOpen,
  Loader2,
  UploadCloud,
} from "lucide-react";
import { Course } from "@/modules/courses/types";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";

export const COURSE_STATUS_OPTIONS: DropdownOption<string>[] = [
  {
    value: "Published",
    label: "Published",
    icon: (
      <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
    ),
  },
  {
    value: "Draft",
    label: "Draft",
    icon: (
      <span className="w-2 h-2 rounded-full bg-amber-500 ring-2 ring-amber-200 shrink-0" />
    ),
  },
  {
    value: "Archived",
    label: "Archived",
    icon: (
      <span className="w-2 h-2 rounded-full bg-slate-400 ring-2 ring-slate-200 shrink-0" />
    ),
  },
];

export const CourseStatusControl: React.FC<{
  course: Course;
  isUpdating?: boolean;
  onStatusChange?: (course: Course, newStatus: string) => void;
}> = ({ course, isUpdating = false, onStatusChange }) => {
  const isPublished = course.status === "Published";
  const isArchived = course.status === "Archived";

  if (!onStatusChange) {
    return (
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-xs font-bold select-none ${
          isPublished
            ? "bg-emerald-50/90 text-emerald-800 border-emerald-200"
            : isArchived
              ? "bg-slate-100/90 text-slate-700 border-slate-200"
              : "bg-amber-50/90 text-amber-800 border-amber-200"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            isPublished
              ? "bg-emerald-500"
              : isArchived
                ? "bg-slate-400"
                : "bg-amber-500"
          }`}
        />
        <span>{course.status || "Draft"}</span>
      </span>
    );
  }

  return (
    <Dropdown<string>
      options={COURSE_STATUS_OPTIONS}
      value={course.status}
      disabled={isUpdating}
      align="left"
      menuClassName="!min-w-[140px] !rounded-xl !p-1.5 shadow-lg border-slate-200/90 z-30"
      trigger={(isOpen) => (
        <Tooltip content="Click to change course status">
          <div
            className={`inline-flex items-center gap-2 justify-between w-[125px] px-3 py-1.5 rounded-xl border shadow-2xs transition-all select-none ${
              isPublished
                ? "bg-emerald-50/90 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                : isArchived
                  ? "bg-slate-100/90 text-slate-700 border-slate-300 hover:bg-slate-200"
                  : "bg-amber-50/90 text-amber-800 border-amber-300 hover:bg-amber-100"
            } ${isUpdating ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isPublished
                  ? "bg-emerald-500 ring-2 ring-emerald-200"
                  : isArchived
                    ? "bg-slate-400 ring-2 ring-slate-200"
                    : "bg-amber-500 ring-2 ring-amber-200"
              }`}
            />
            <span className="text-xs font-bold">{course.status}</span>
            {isUpdating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
            ) : (
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </div>
        </Tooltip>
      )}
    >
      {(close) => (
        <div className="space-y-0.5">
          {COURSE_STATUS_OPTIONS.map((opt) => {
            const isSelected = opt.value === course.status;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onStatusChange(course, opt.value);
                  close();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer ${
                  isSelected
                    ? "bg-indigo-50 text-indigo-700 font-bold"
                    : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {opt.icon}
                  <span>{opt.label}</span>
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-indigo-600 stroke-[2.5]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </Dropdown>
  );
};

export const CourseTableActions: React.FC<{
  course: Course;
  basePath: string;
  isMobile?: boolean;
  onOpenMaterials: (course: Course) => void;
  onOpenUpload?: (courseId?: string) => void;
  onOpenEdit?: (course: Course) => void;
}> = ({
  course,
  basePath,
  isMobile = false,
  onOpenMaterials,
  onOpenUpload,
  onOpenEdit,
}) => {
  const count = course.attachmentCount ?? course.materialsCount ?? 0;
  return (
    <div
      className={`flex items-center gap-1.5 ${
        isMobile ? "flex-wrap" : "flex-nowrap justify-end"
      }`}
    >
      <div className="relative">
        <Tooltip content="View materials for this course">
          <button
            type="button"
            onClick={() => onOpenMaterials(course)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer shrink-0"
            aria-label="View materials for this course"
          >
            <FolderOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Materials</span>
          </button>
        </Tooltip>
        {count > 0 ? (
          <span className="absolute -top-2 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-slate-500 text-white text-[10px] font-bold leading-none shadow-md pointer-events-none ring-2 ring-white">
            {count}
          </span>
        ) : null}
      </div>

      {onOpenUpload && (
        <Tooltip content="Upload material">
          <button
            type="button"
            onClick={() => onOpenUpload(course.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer shrink-0"
            aria-label="Upload material"
          >
            <UploadCloud className="w-3.5 h-3.5 shrink-0" />
            <span className={isMobile ? "inline" : "hidden xl:inline"}>
              Upload
            </span>
          </button>
        </Tooltip>
      )}

      {onOpenEdit && (
        <Tooltip content="Edit Title & Description">
          <button
            type="button"
            onClick={() => onOpenEdit(course)}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition cursor-pointer shrink-0"
            aria-label="Edit Title & Description"
          >
            <Edit2 className="w-3.5 h-3.5 shrink-0" />
          </button>
        </Tooltip>
      )}

      <Tooltip content="View Course Details">
        <Link
          href={`${basePath}/courses/${course.id}`}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition cursor-pointer shrink-0 inline-flex items-center justify-center"
          aria-label="View Course Details"
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </Tooltip>
    </div>
  );
};
