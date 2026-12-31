"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Loader2,
  X,
  ArrowUpDown,
  Layers,
  BookOpen,
  MapPin,
  RotateCcw,
} from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useInfiniteClassLocations } from "@/hooks/useClassLocations";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { BatchStatusDto } from "@/types/batch";
import { DELIVERY_MODE_OPTIONS, DeliveryModeEnum } from "@/types/mode";

export type BatchSortOption =
  | "createdAt-desc"
  | "createdAt-asc"
  | "batchName-asc"
  | "startDate-asc"
  | "startDate-desc";

export const BATCH_SORT_OPTIONS: DropdownOption<BatchSortOption>[] = [
  { label: "Newest created", value: "createdAt-desc" },
  { label: "Oldest created", value: "createdAt-asc" },
  { label: "Name (A–Z)", value: "batchName-asc" },
  { label: "Start date (Soonest)", value: "startDate-asc" },
  { label: "Start date (Latest)", value: "startDate-desc" },
];

export type BatchStatusFilter = number | "all";

const BATCH_MODE_OPTIONS: DropdownOption<string>[] = [
  { label: "All Modes", value: "all" },
  ...DELIVERY_MODE_OPTIONS,
];

export interface BatchFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isSearching?: boolean;
  sortOption: BatchSortOption;
  onSortChange: (value: BatchSortOption) => void;
  statusFilter: BatchStatusFilter;
  onStatusFilterChange: (status: BatchStatusFilter) => void;
  statuses?: BatchStatusDto[];
  totalCount?: number;
  modeFilter?: string;
  onModeFilterChange?: (mode: string) => void;
  courseFilter?: string;
  onCourseFilterChange?: (courseId: string) => void;
  locationFilter?: string;
  onLocationFilterChange?: (locationId: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  readOnly?: boolean;
}

export const BatchFilters: React.FC<BatchFiltersProps> = ({
  search,
  onSearchChange,
  isSearching = false,
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  statuses = [],
  totalCount,
  modeFilter = "all",
  onModeFilterChange,
  courseFilter = "all",
  onCourseFilterChange,
  locationFilter = "all",
  onLocationFilterChange,
  hasActiveFilters = false,
  onResetFilters,
  readOnly = false,
}) => {
  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);
  const [locationSearch, setLocationSearch] = useState("");
  const debouncedLocationSearch = useDebouncedValue(locationSearch, 300);

  const {
    data: coursesPages,
    isLoading: isCoursesLoading,
    fetchNextPage: fetchNextCourses,
    hasNextPage: hasMoreCourses,
    isFetchingNextPage: isFetchingMoreCourses,
  } = useInfiniteCourses(
    {
      search: debouncedCourseSearch.trim() || undefined,
      sortCol: "title",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: Boolean(onCourseFilterChange) },
  );

  const {
    data: locationsPages,
    isLoading: isLocationsLoading,
    fetchNextPage: fetchNextLocations,
    hasNextPage: hasMoreLocations,
    isFetchingNextPage: isFetchingMoreLocations,
  } = useInfiniteClassLocations(
    {
      isActive: true,
      search: debouncedLocationSearch.trim() || undefined,
      sortCol: "name",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: Boolean(onLocationFilterChange) },
  );

  const courseOptions: DropdownOption<string>[] = useMemo(() => {
    const items =
      coursesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const unique = new Map<string, string>();
    for (const c of items) {
      const item = c as typeof c & { id?: string; name?: string };
      const id = item.id ?? item.courseId;
      const label = item.name ?? item.title;
      if (id && label && !unique.has(id)) {
        unique.set(id, label);
      }
    }
    return [
      { label: "All Courses", value: "all" },
      ...Array.from(unique.entries()).map(([value, label]) => ({
        value,
        label,
      })),
    ];
  }, [coursesPages]);

  const locationOptions: DropdownOption<string>[] = useMemo(() => {
    const items =
      locationsPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const unique = new Map<string, string>();
    for (const loc of items) {
      const idStr = String(loc.id);
      if (!unique.has(idStr)) {
        unique.set(idStr, loc.name);
      }
    }
    return [
      { label: "All Locations", value: "all" },
      ...Array.from(unique.entries()).map(([value, label]) => ({
        value,
        label,
      })),
    ];
  }, [locationsPages]);
  const getStatusChipClass = (name: string, isSelected: boolean) => {
    if (!isSelected) return "text-slate-600 hover:bg-slate-100";
    const lower = name.toLowerCase();
    if (
      lower.includes("active") ||
      lower.includes("ongoing") ||
      lower.includes("running")
    ) {
      return "bg-emerald-600 text-white";
    }
    if (lower.includes("upcoming") || lower.includes("planned")) {
      return "bg-amber-600 text-white";
    }
    if (lower.includes("complete") || lower.includes("closed")) {
      return "bg-slate-700 text-white";
    }
    if (lower.includes("cancel")) {
      return "bg-rose-600 text-white";
    }
    return "bg-indigo-600 text-white";
  };

  const isOnlineMode = modeFilter === DeliveryModeEnum.Online;

  const activeDropdownClass =
    "py-2.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold";
  const defaultDropdownClass =
    "py-2.5 bg-slate-50/70 hover:bg-white text-xs sm:text-sm font-semibold";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs flex flex-col gap-3">
      {/* Row 1: Status Filter Pills + Minimal Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200/80 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => onStatusFilterChange("all")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              statusFilter === "all"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>All</span>
            {statusFilter === "all" && typeof totalCount === "number" && (
              <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold leading-none tabular-nums">
                {totalCount}
              </span>
            )}
          </button>

          {statuses.map((st) => {
            const isSelected = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onStatusFilterChange(st.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${getStatusChipClass(
                  st.name,
                  isSelected,
                )}`}
              >
                <span>{st.name}</span>
                {isSelected && typeof totalCount === "number" && (
                  <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold leading-none tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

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
      </div>

      {/* Row 2: Search, Course, Mode, Location & Sort */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              readOnly
                ? "Search by batch code or course name..."
                : "Search by batch name, code, or course..."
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

        {onCourseFilterChange && (
          <div className="w-full sm:w-auto min-w-[175px]">
            <Dropdown<string>
              options={courseOptions}
              value={courseFilter}
              onChange={onCourseFilterChange}
              leftIcon={
                <BookOpen
                  className={`w-3.5 h-3.5 ${courseFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                />
              }
              searchable
              searchValue={courseSearch}
              onSearchChange={setCourseSearch}
              searchPlaceholder="Search courses..."
              isOptionsLoading={isCoursesLoading}
              hasMore={Boolean(hasMoreCourses)}
              isLoadingMore={isFetchingMoreCourses}
              onLoadMore={() => fetchNextCourses()}
              placeholder="All Courses"
              fullWidth
              size="md"
              buttonClassName={
                courseFilter !== "all" ? activeDropdownClass : defaultDropdownClass
              }
            />
          </div>
        )}

        {onModeFilterChange && (
          <div className="w-full sm:w-auto min-w-[140px]">
            <Dropdown<string>
              options={BATCH_MODE_OPTIONS}
              value={modeFilter}
              onChange={onModeFilterChange}
              leftIcon={
                <Layers
                  className={`w-3.5 h-3.5 ${modeFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                />
              }
              fullWidth
              size="md"
              buttonClassName={
                modeFilter !== "all" ? activeDropdownClass : defaultDropdownClass
              }
            />
          </div>
        )}

        {onLocationFilterChange && (
          <Tooltip
            content={
              isOnlineMode ? "Locations apply to Offline and Hybrid batches" : undefined
            }
          >
            <div className="w-full sm:w-auto min-w-[165px]">
              <Dropdown<string>
                options={locationOptions}
                value={isOnlineMode ? "all" : locationFilter}
                onChange={onLocationFilterChange}
                disabled={isOnlineMode}
                leftIcon={
                  <MapPin
                    className={`w-3.5 h-3.5 ${
                      !isOnlineMode && locationFilter !== "all"
                        ? "text-indigo-500"
                        : "text-slate-400"
                    }`}
                  />
                }
                searchable
                searchValue={locationSearch}
                onSearchChange={setLocationSearch}
                searchPlaceholder="Search locations..."
                isOptionsLoading={isLocationsLoading}
                hasMore={Boolean(hasMoreLocations)}
                isLoadingMore={isFetchingMoreLocations}
                onLoadMore={() => fetchNextLocations()}
                placeholder="All Locations"
                fullWidth
                size="md"
                buttonClassName={
                  !isOnlineMode && locationFilter !== "all"
                    ? activeDropdownClass
                    : defaultDropdownClass
                }
              />
            </div>
          </Tooltip>
        )}

        <div className="hidden lg:block h-6 w-px bg-slate-200 mx-0.5" />

        <div className="w-full sm:w-auto min-w-[175px]">
          <Dropdown<BatchSortOption>
            options={BATCH_SORT_OPTIONS}
            value={sortOption}
            onChange={onSortChange}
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

export default BatchFilters;
