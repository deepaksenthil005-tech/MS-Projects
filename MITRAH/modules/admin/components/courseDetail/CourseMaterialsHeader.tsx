"use client";

import React from "react";
import { LayoutGrid, List, Plus, Search, X } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface CourseMaterialsHeaderProps {
  totalCount: number;
  searchQuery: string;
  onSearchChange?: (query: string) => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
  readOnly: boolean;
  onUpload?: () => void;
}

export const CourseMaterialsHeader: React.FC<CourseMaterialsHeaderProps> = ({
  totalCount,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  readOnly,
  onUpload,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-slate-900">
            Course Materials
          </h3>
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 tabular-nums">
            {totalCount}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Lecture slides, documentation, code exercises, and attachments for this
          course.
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
        {onSearchChange && (
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search materials..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/70 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/70 shrink-0">
          <Tooltip content="List View">
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "list"
                  ? "bg-white text-indigo-600 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              aria-label="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Grid View">
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-indigo-600 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              aria-label="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        {!readOnly && onUpload && (
          <button
            type="button"
            onClick={onUpload}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-sm shadow-indigo-600/20 cursor-pointer shrink-0 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Material</span>
          </button>
        )}
      </div>
    </div>
  );
};
