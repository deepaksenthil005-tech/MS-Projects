"use client";

import React from "react";
import {
  ArrowUpDown,
  BookOpen,
  CalendarDays,
  Layers,
  List,
  Loader2,
  RotateCcw,
  Search,
  Video,
  X,
} from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import {
  ClassSessionStatus,
  ScheduleClassStatusDto,
} from "@/types/scheduleClass";
import { DELIVERY_MODE_OPTIONS } from "@/types/mode";

export type ScheduleSortOption =
  | "date-asc"
  | "date-desc"
  | "createdAt-desc"
  | "title-asc";

export const SCHEDULE_SORT_OPTIONS: DropdownOption<ScheduleSortOption>[] = [
  { label: "Date (Soonest)", value: "date-asc" },
  { label: "Date (Latest)", value: "date-desc" },
  { label: "Newest created", value: "createdAt-desc" },
  { label: "Title (A–Z)", value: "title-asc" },
];

export type ScheduleStatusFilter = number | "all";

const DEFAULT_STATUSES: ScheduleClassStatusDto[] = [
  { id: 1, name: "Scheduled" },
  { id: 2, name: "Completed" },
  { id: 3, name: "Cancelled" },
];

export interface ScheduleClassFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isSearching?: boolean;
  sortOption: ScheduleSortOption;
  onSortChange: (value: ScheduleSortOption) => void;
  statusFilter: ScheduleStatusFilter;
  onStatusFilterChange: (status: ScheduleStatusFilter) => void;
  statuses?: (ScheduleClassStatusDto | ClassSessionStatus)[];
  statusCounts?: Partial<Record<ScheduleStatusFilter, number>>;
  totalCount?: number;
  readOnly?: boolean;
  courseFilter?: string;
  onCourseFilterChange?: (courseId: string) => void;
  courseOptions?: DropdownOption<string>[];
  courseSearch?: string;
  onCourseSearchChange?: (value: string) => void;
  isCoursesLoading?: boolean;
  hasMoreCourses?: boolean;
  isFetchingMoreCourses?: boolean;
  onLoadMoreCourses?: () => void;
  batchFilter?: string;
  onBatchFilterChange?: (batchId: string) => void;
  batchOptions?: DropdownOption<string>[];
  batchSearch?: string;
  onBatchSearchChange?: (value: string) => void;
  isBatchesLoading?: boolean;
  hasMoreBatches?: boolean;
  isFetchingMoreBatches?: boolean;
  onLoadMoreBatches?: () => void;
  dateFilter?: string;
  onDateFilterChange?: (date: string) => void;
  modeFilter?: string;
  onModeFilterChange?: (mode: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  viewMode?: "calendar" | "table";
  onViewModeChange?: (mode: "calendar" | "table") => void;
}

const SCHEDULE_MODE_OPTIONS: DropdownOption<string>[] = [
  { label: "All Modes", value: "all" },
  ...DELIVERY_MODE_OPTIONS,
];

export const ScheduleClassFilters: React.FC<ScheduleClassFiltersProps> = ({
  search,
  onSearchChange,
  isSearching = false,
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  statuses = [],
  statusCounts,
  totalCount,
  readOnly = false,
  courseFilter = "all",
  onCourseFilterChange,
  courseOptions,
  courseSearch,
  onCourseSearchChange,
  isCoursesLoading = false,
  hasMoreCourses = false,
  isFetchingMoreCourses = false,
  onLoadMoreCourses,
  batchFilter = "all",
  onBatchFilterChange,
  batchOptions,
  batchSearch,
  onBatchSearchChange,
  isBatchesLoading = false,
  hasMoreBatches = false,
  isFetchingMoreBatches = false,
  onLoadMoreBatches,
  dateFilter = "",
  onDateFilterChange,
  modeFilter = "all",
  onModeFilterChange,
  hasActiveFilters = false,
  onResetFilters,
  viewMode = "table",
  onViewModeChange,
}) => {
  const statusList: ScheduleClassStatusDto[] =
    statuses.length > 0
      ? statuses.map((item, idx) =>
          typeof item === "string" ? { id: idx + 1, name: item } : item,
        )
      : readOnly
        ? []
        : DEFAULT_STATUSES;

  const statusOptions: { value: ScheduleStatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    ...statusList.map((status) => ({
      value: status.id,
      label: status.name,
    })),
  ];

  const hasSecondary = Boolean(
    (onCourseFilterChange && courseOptions) ||
    (onBatchFilterChange && batchOptions) ||
    onDateFilterChange,
  );

  const getStatusChipClass = (label: string, isSelected: boolean) => {
    if (!isSelected) return "text-slate-600 hover:bg-slate-100";
    switch (label) {
      case "Scheduled":
      case "Upcoming":
        return "bg-indigo-600 text-white";
      case "Live":
        return "bg-emerald-600 text-white";
      case "Completed":
        return "bg-slate-700 text-white";
      case "Cancelled":
        return "bg-rose-600 text-white";
      default:
        return "bg-indigo-600 text-white";
    }
  };

  const activeDropdownClass =
    "py-2.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold";
  const defaultDropdownClass =
    "py-2.5 bg-slate-50/70 hover:bg-white text-xs sm:text-sm font-semibold";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs flex flex-col gap-3">
      {/* Row 1: Status Filter Pills + Optional View Switcher + Minimal Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200/80 overflow-x-auto max-w-full">
          {statusOptions.map((option) => {
            const isSelected = statusFilter === option.value;
            const count =
              statusCounts?.[option.value] ??
              (isSelected ? totalCount : undefined);

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onStatusFilterChange(option.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${getStatusChipClass(
                  option.label,
                  isSelected,
                )}`}
              >
                <span>{option.label}</span>
                {isSelected && typeof count === "number" && (
                  <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold leading-none tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasActiveFilters && onResetFilters && (
            <Tooltip content="Reset filters">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-indigo-600 hover:bg-slate-100/80 transition cursor-pointer shrink-0"
                aria-label="Reset filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </Tooltip>
          )}

          {onViewModeChange && (
            <div
              className="inline-flex shrink-0 items-center rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs"
              role="group"
              aria-label="Schedule view"
            >
              {(
                [
                  {
                    mode: "calendar",
                    label: "Calendar View",
                    Icon: CalendarDays,
                  },
                  { mode: "table", label: "List View", Icon: List },
                ] as const
              ).map(({ mode, label, Icon }) => (
                <Tooltip key={mode} content={label}>
                  <button
                    type="button"
                    onClick={() => onViewModeChange(mode)}
                    aria-label={label}
                    aria-pressed={viewMode === mode}
                    className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                      viewMode === mode
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                </Tooltip>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Search, Course, Batch, Mode, Date & Sort */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              readOnly
                ? "Search scheduled classes..."
                : "Search classes, courses, mentors..."
            }
            className={`w-full pl-9 pr-9 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
              search.trim()
                ? "!border-indigo-400 ring-1 ring-indigo-500/20 bg-indigo-50/40 text-indigo-900"
                : "border-slate-200 bg-slate-50/70"
            }`}
          />
          {isSearching ? (
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
          ) : search ? (
            <Tooltip content="Clear search">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            </Tooltip>
          ) : null}
        </div>

        {(hasSecondary || onModeFilterChange) && (
          <>
            {onCourseFilterChange && courseOptions && (
              <div className="w-full sm:w-auto min-w-[175px]">
                <Dropdown<string>
                  value={courseFilter}
                  onChange={onCourseFilterChange}
                  options={courseOptions}
                  searchable
                  searchValue={courseSearch}
                  onSearchChange={onCourseSearchChange}
                  searchPlaceholder="Search courses..."
                  isOptionsLoading={isCoursesLoading}
                  hasMore={hasMoreCourses}
                  isLoadingMore={isFetchingMoreCourses}
                  onLoadMore={onLoadMoreCourses}
                  leftIcon={
                    <BookOpen
                      className={`w-3.5 h-3.5 ${courseFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                    />
                  }
                  fullWidth
                  size="md"
                  buttonClassName={
                    courseFilter !== "all"
                      ? activeDropdownClass
                      : defaultDropdownClass
                  }
                />
              </div>
            )}

            {onBatchFilterChange && batchOptions && (
              <div className="w-full sm:w-auto min-w-[175px]">
                <Dropdown<string>
                  value={batchFilter}
                  onChange={onBatchFilterChange}
                  options={batchOptions}
                  searchable
                  searchValue={batchSearch}
                  onSearchChange={onBatchSearchChange}
                  searchPlaceholder="Search batches..."
                  isOptionsLoading={isBatchesLoading}
                  hasMore={hasMoreBatches}
                  isLoadingMore={isFetchingMoreBatches}
                  onLoadMore={onLoadMoreBatches}
                  leftIcon={
                    <Layers
                      className={`w-3.5 h-3.5 ${batchFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                    />
                  }
                  fullWidth
                  size="md"
                  buttonClassName={
                    batchFilter !== "all"
                      ? activeDropdownClass
                      : defaultDropdownClass
                  }
                />
              </div>
            )}

            {onModeFilterChange && (
              <div className="w-full sm:w-auto min-w-[140px]">
                <Dropdown<string>
                  value={modeFilter}
                  onChange={onModeFilterChange}
                  options={SCHEDULE_MODE_OPTIONS}
                  leftIcon={
                    <Video
                      className={`w-3.5 h-3.5 ${modeFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                    />
                  }
                  fullWidth
                  size="md"
                  buttonClassName={
                    modeFilter !== "all"
                      ? activeDropdownClass
                      : defaultDropdownClass
                  }
                />
              </div>
            )}

            {onDateFilterChange && (
              <div className="w-full sm:w-44">
                <DatePicker
                  size="md"
                  placeholder="Filter date"
                  value={dateFilter}
                  onChange={onDateFilterChange}
                  clearable
                  className={
                    dateFilter
                      ? "[&_button]:!border-indigo-400 [&_button]:ring-1 [&_button]:ring-indigo-500/20 [&_button]:!bg-indigo-50/50 [&_button]:text-indigo-700 [&_input]:!border-indigo-400 [&_input]:ring-1 [&_input]:ring-indigo-500/20 [&_input]:!bg-indigo-50/50 [&_input]:text-indigo-700"
                      : undefined
                  }
                />
              </div>
            )}
          </>
        )}

        <div className="hidden lg:block h-6 w-px bg-slate-200 mx-0.5" />

        <div className="w-full sm:w-auto min-w-[175px]">
          <Dropdown<ScheduleSortOption>
            value={sortOption}
            onChange={onSortChange}
            options={SCHEDULE_SORT_OPTIONS}
            leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />}
            fullWidth
            size="md"
            buttonClassName={defaultDropdownClass}
          />
        </div>
      </div>
    </div>
  );
};

export default ScheduleClassFilters;
