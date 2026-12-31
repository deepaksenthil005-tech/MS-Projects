"use client";

import React from "react";
import { Search, X, ArrowUpDown, LayoutGrid, List } from "lucide-react";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import Dropdown from "@/components/ui/Dropdown";
import { EnrolmentTab, LearningSortOption } from "../types";
import { EnrolmentStatusDto } from "@/types/enrolment";
import { LEARNING_SORT_OPTIONS } from "@/constants/learning";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrolmentTabCounts {
  all?: number;
  [key: string]: number | undefined;
}

export interface LearningFilterBarProps {
  activeTab: EnrolmentTab;
  onTabChange: (tab: EnrolmentTab) => void;
  counts?: EnrolmentTabCounts;
  statuses: EnrolmentStatusDto[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortOption?: LearningSortOption;
  onSortChange?: (sort: LearningSortOption) => void;
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
}

/**
 * Toolbar for the My Learning page:
 * Status tabs on the left, search input and sort dropdown on the right.
 */
export const LearningFilterBar: React.FC<LearningFilterBarProps> = ({
  activeTab,
  onTabChange,
  counts,
  statuses,
  searchQuery,
  onSearchChange,
  sortOption = "recent",
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
}) => {
  const tabs: TabItem<EnrolmentTab>[] = [
    {
      id: "all",
      label: "All",
      count: counts?.all && counts.all > 0 ? counts.all : undefined,
    },
    ...statuses
      .filter((status) => status.name)
      .map((status) => {
        const c = counts?.[status.name!.toLowerCase()];
        return {
          id: status.name!.toLowerCase() as EnrolmentTab,
          label: status.name!,
          count: typeof c === "number" ? c : undefined,
        };
      }),
  ];

  const isFiltered =
    activeTab !== "all" || searchQuery.trim() !== "" || sortOption !== "recent";

  return (
    <div className="space-y-3">
      {/* Primary Toolbar: Tabs on Left, Search & Sort on Right */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Status Tabs */}
        <div className="overflow-x-auto pb-1 lg:pb-0">
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={onTabChange}
            size="md"
          />
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search Input */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search courses..."
              className="w-full h-9 pl-8.5 pr-8 py-1.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            {onViewModeChange && (
              <div
                className="inline-flex shrink-0 items-center rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs"
                role="group"
                aria-label="Course view"
              >
                <Tooltip content="Grid View">
                  <button
                    type="button"
                    onClick={() => onViewModeChange("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={`rounded-lg p-1.5 transition-colors ${viewMode === "grid" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-700"}`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip content="List View">
                  <button
                    type="button"
                    onClick={() => onViewModeChange("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={`rounded-lg p-1.5 transition-colors ${viewMode === "list" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-700"}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
            )}
            {onSortChange && (
              <div className="min-w-0 flex-1 sm:w-auto sm:min-w-[185px] sm:flex-none">
                <Dropdown<LearningSortOption>
                  value={sortOption}
                  onChange={onSortChange}
                  options={LEARNING_SORT_OPTIONS}
                  leftIcon={
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                  }
                  buttonClassName="h-9 py-1.5 px-3 text-xs sm:text-sm bg-white border-slate-200 hover:border-slate-300"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {isFiltered && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
          <span className="font-semibold text-slate-400">Active filters:</span>

          {activeTab !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100 capitalize">
              Status: {activeTab}
              <button
                type="button"
                onClick={() => onTabChange("all")}
                className="hover:text-indigo-900 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              {searchQuery}
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="hover:text-slate-900 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {sortOption !== "recent" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              Sort:{" "}
              {LEARNING_SORT_OPTIONS.find((o) => o.value === sortOption)
                ?.label ?? sortOption}
              <button
                type="button"
                onClick={() => onSortChange?.("recent")}
                className="hover:text-slate-900 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              onTabChange("all");
              onSearchChange("");
              onSortChange?.("recent");
            }}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline ml-1 cursor-pointer"
          >
            Reset all
          </button>
        </div>
      )}
    </div>
  );
};

export default LearningFilterBar;
