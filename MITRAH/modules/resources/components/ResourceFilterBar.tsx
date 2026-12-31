"use client";

import React from "react";
import { Search, X, LayoutGrid, List, ArrowUpDown } from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";

export interface ResourceFilterBarProps<TSort extends string = string> {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
  placeholder?: string;
  showViewToggle?: boolean;
  // Sorting props
  sortValue?: TSort;
  onSortChange?: (val: TSort) => void;
  sortOptions?: DropdownOption<TSort>[];
  showSort?: boolean;
}

/**
 * Resources toolbar: search input + sorting dropdown + optional grid/list view toggle.
 */
export function ResourceFilterBar<TSort extends string = string>({
  searchQuery,
  onSearchChange,
  viewMode = "grid",
  onViewModeChange,
  placeholder = "Search materials...",
  showViewToggle = true,
  sortValue,
  onSortChange,
  sortOptions,
  showSort = false,
}: ResourceFilterBarProps<TSort>) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {/* Search Input & Sort Dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="w-full h-10 pl-9 pr-9 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        {showSort && sortOptions && sortOptions.length > 0 && onSortChange && (
          <div className="w-full sm:w-auto min-w-[200px]">
            <Dropdown<TSort>
              value={sortValue}
              onChange={onSortChange}
              options={sortOptions}
              leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />}
              buttonClassName="h-10 py-2 px-3.5 text-xs sm:text-sm bg-white border-slate-200 hover:border-slate-300"
            />
          </div>
        )}
      </div>

      {/* View Mode Toggle (optional) */}
      {showViewToggle && onViewModeChange && (
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
            View
          </span>
          <div className="inline-flex items-center p-1 bg-slate-100/90 rounded-xl border border-slate-200/60">
            <Tooltip content="Grid View">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-indigo-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="List View">
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white text-indigo-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResourceFilterBar;
