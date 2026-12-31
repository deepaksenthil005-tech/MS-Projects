"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  Check,
  LayoutGrid,
  List,
  UploadCloud,
  Plus,
} from "lucide-react";
import { SortOption } from "../types";
import { COURSE_SORT_LABELS as sortLabels } from "@/constants/courses";
import Tooltip from "@/components/ui/Tooltip";

export interface CatalogHeaderProps {
  matchedCount: number;
  totalCount?: number;
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
  onUploadMaterialClick?: () => void;
  onCreateCourseClick?: () => void;
  isLoading?: boolean;
}

export const CatalogHeader: React.FC<CatalogHeaderProps> = ({
  matchedCount,
  currentSort,
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
  onUploadMaterialClick,
  onCreateCourseClick,
  isLoading = false,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortOptionsMap: Record<SortOption, string> = sortLabels;

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
      {/* Title & Count Info */}
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Browse Course Catalog & Study Materials
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          {isLoading ? (
            <span className="inline-flex items-center gap-2 text-slate-400">
              <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <span>Loading courses and materials…</span>
            </span>
          ) : (
            <>
              Showing <span className="font-bold text-slate-800">{matchedCount}</span> course
              {matchedCount === 1 ? "" : "s"} with verified study materials, lecture slides, and notes.
            </>
          )}
        </p>
      </div>

      {/* Right Controls Group */}
      <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
        {/* View Mode Toggle */}
        {onViewModeChange && (
          <div className="flex items-center bg-white border border-slate-200/90 rounded-xl p-1 shadow-xs">
            <Tooltip content="Grid View">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
                aria-label="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="List View">
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === "list"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-700"
                }`}
                aria-label="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        )}

        {/* Sort By Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200/90 hover:border-slate-300 text-xs font-medium text-slate-600 shadow-xs hover:bg-slate-50 transition-all cursor-pointer"
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 stroke-[2]" />
            <span className="text-slate-500">Sort:</span>
            <span className="font-bold text-slate-900">
              {sortOptionsMap[currentSort] || "Newest first"}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Popover Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Sort courses by
              </div>
              {(Object.keys(sortOptionsMap) as SortOption[]).map((optionKey) => {
                const isSelected = currentSort === optionKey;
                return (
                  <button
                    key={optionKey}
                    type="button"
                    onClick={() => {
                      onSortChange(optionKey);
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#eef2ff] text-[#4f46e5]"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{sortOptionsMap[optionKey]}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#4f46e5]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Upload Material Action Button */}
        {onUploadMaterialClick && (
          <button
            type="button"
            onClick={onUploadMaterialClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-600/20 active:scale-95 transition cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Material</span>
          </button>
        )}

        {/* Create Course Action Button */}
        {onCreateCourseClick && (
          <button
            type="button"
            onClick={onCreateCourseClick}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">New Course</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CatalogHeader;
