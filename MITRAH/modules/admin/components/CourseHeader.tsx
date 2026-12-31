"use client";

import React from "react";
import { BookOpen, RefreshCw, UploadCloud, Plus } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface CourseHeaderProps {
  isFetching: boolean;
  onRefresh: () => void;
  onOpenCreate?: () => void;
  readOnly?: boolean;
}

export const CourseHeader: React.FC<CourseHeaderProps> = ({
  isFetching,
  onRefresh,
  onOpenCreate,
  readOnly = false,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          <BookOpen className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {readOnly ? "All Courses" : "Courses"}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            {readOnly
              ? "Browse all academy courses — your active working courses are highlighted."
              : "Manage learning curriculums and view attached course materials."}
          </p>
        </div>
      </div>

      {/* Top Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-2.5 self-start sm:self-auto flex-wrap">
        {/* Refresh live query button */}
        <Tooltip content="Refresh courses">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer disabled:opacity-50"
            aria-label="Refresh courses"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
            />
            <span>Refresh</span>
          </button>
        </Tooltip>

        {!readOnly && onOpenCreate && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-xs sm:text-sm font-bold shadow-xs hover:bg-slate-50 active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-indigo-600 stroke-[2.5]" />
            <span>Create Course</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CourseHeader;
