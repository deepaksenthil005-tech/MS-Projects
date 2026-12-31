"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  X,
  ArrowUpDown,
  Ban,
  GraduationCap,
  Layers,
  MapPin,
  RotateCcw,
} from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { useInfiniteClassLocations } from "@/hooks/useClassLocations";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { EnrolmentStatusDto } from "@/types/enrolment";
import { DELIVERY_MODE_OPTIONS } from "@/types/mode";

export type EnrollmentSortOption =
  | "requestedAt-desc"
  | "requestedAt-asc"
  | "studentName-asc"
  | "studentName-desc"
  | "courseTitle-asc"
  | "courseTitle-desc";

export const ENROLLMENT_SORT_OPTIONS: DropdownOption<EnrollmentSortOption>[] = [
  { label: "Latest request", value: "requestedAt-desc" },
  { label: "Oldest request", value: "requestedAt-asc" },
  { label: "Student name (A–Z)", value: "studentName-asc" },
  { label: "Student name (Z–A)", value: "studentName-desc" },
  { label: "Course title (A–Z)", value: "courseTitle-asc" },
  { label: "Course title (Z–A)", value: "courseTitle-desc" },
];

export type EnrollmentStatusFilter = number | "all";

export const STATUS_CONFIG: Record<
  string,
  { label: string; chip: string; icon: React.ElementType }
> = {
  pending: {
    label: "Pending",
    chip: "bg-amber-100 text-amber-700",
    icon: Clock,
  },
  approved: {
    label: "Approved",
    chip: "bg-emerald-100 text-emerald-700",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    chip: "bg-rose-100 text-rose-700",
    icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    chip: "bg-slate-100 text-slate-700",
    icon: Ban,
  },
  completed: {
    label: "Completed",
    chip: "bg-blue-100 text-blue-700",
    icon: GraduationCap,
  },
};

export interface EnrollmentFiltersProps {
  filter: EnrollmentStatusFilter;
  onFilterChange: (filter: EnrollmentStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  isSearching: boolean;
  sortOption: EnrollmentSortOption;
  onSortChange: (option: EnrollmentSortOption) => void;
  statuses?: EnrolmentStatusDto[];
  totalCount?: number;
  modeFilter?: string;
  onModeFilterChange?: (mode: string) => void;
  locationFilter?: string;
  onLocationFilterChange?: (locationId: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

const ENROLLMENT_MODE_OPTIONS: DropdownOption<string>[] = [
  { label: "All Modes", value: "all" },
  ...DELIVERY_MODE_OPTIONS,
];

export const EnrollmentFilters: React.FC<EnrollmentFiltersProps> = ({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  isSearching,
  sortOption,
  onSortChange,
  statuses = [],
  totalCount,
  modeFilter = "all",
  onModeFilterChange,
  locationFilter = "all",
  onLocationFilterChange,
  hasActiveFilters = false,
  onResetFilters,
}) => {
  const [locationSearch, setLocationSearch] = useState("");
  const debouncedLocationSearch = useDebouncedValue(locationSearch, 300);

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
  // Default fallback if API statuses haven't arrived yet
  const displayStatuses =
    statuses.length > 0
      ? statuses
      : [
          { enrolmentStatusId: 1, statusName: "Pending" },
          { enrolmentStatusId: 2, statusName: "Approved" },
          { enrolmentStatusId: 3, statusName: "Rejected" },
          { enrolmentStatusId: 4, statusName: "Cancelled" },
          { enrolmentStatusId: 5, statusName: "Completed" },
        ];

  const getStatusIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("approved")) return CheckCircle2;
    if (lower.includes("reject")) return XCircle;
    if (lower.includes("cancel")) return Ban;
    if (lower.includes("complete")) return GraduationCap;
    return Clock;
  };

  const activeDropdownClass =
    "py-2.5 px-3.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold";
  const defaultDropdownClass = "py-2.5 px-3.5 text-xs sm:text-sm";

  return (
    <div className="space-y-4">
      {/* Summary chips (Loaded dynamically from GET /api/v1/Enrolment/enrolment-statuses) */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onFilterChange("all")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
            filter === "all"
              ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
          }`}
        >
          <span>All Requests</span>
          {filter === "all" && totalCount !== undefined && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white">
              {totalCount}
            </span>
          )}
        </button>

        {displayStatuses.map((st) => {
          const id = st.enrolmentStatusId ?? st.id ?? 0;
          const name = st.statusName ?? st.name ?? `Status ${id}`;
          const Icon = getStatusIcon(name);
          const isSelected = filter === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onFilterChange(isSelected ? "all" : id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                isSelected
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{name}</span>
              {isSelected && totalCount !== undefined && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white">
                  {totalCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search, Mode, Location & Sort bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3 flex-wrap">
        {/* Search box */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by student name, email or course title…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className={`w-full pl-10 pr-9 py-2.5 rounded-xl border text-xs sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all focus:bg-white ${
              search.trim()
                ? "!border-indigo-400 ring-1 ring-indigo-500/20 bg-indigo-50/40 text-indigo-900 placeholder:text-indigo-400"
                : "border-slate-200 bg-slate-50/50 text-slate-800 placeholder:text-slate-400"
            }`}
          />
          {search ? (
            <Tooltip content="Clear search">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            </Tooltip>
          ) : isSearching ? (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-indigo-600 pointer-events-none" />
          ) : null}
        </div>

        {/* Mode Dropdown */}
        {onModeFilterChange && (
          <div className="w-full sm:w-auto min-w-[150px]">
            <Dropdown<string>
              value={modeFilter}
              onChange={onModeFilterChange}
              options={ENROLLMENT_MODE_OPTIONS}
              leftIcon={
                <Layers
                  className={`w-3.5 h-3.5 ${modeFilter !== "all" ? "text-indigo-500" : "text-slate-500"}`}
                />
              }
              fullWidth
              buttonClassName={
                modeFilter !== "all"
                  ? activeDropdownClass
                  : defaultDropdownClass
              }
            />
          </div>
        )}

        {/* Location Dropdown */}
        {onLocationFilterChange && (
          <div className="w-full sm:w-auto min-w-[175px]">
            <Dropdown<string>
              value={locationFilter}
              onChange={onLocationFilterChange}
              options={locationOptions}
              leftIcon={
                <MapPin
                  className={`w-3.5 h-3.5 ${locationFilter !== "all" ? "text-indigo-500" : "text-slate-500"}`}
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
              buttonClassName={
                locationFilter !== "all"
                  ? activeDropdownClass
                  : defaultDropdownClass
              }
            />
          </div>
        )}

        {/* Sort Dropdown */}
        <div className="w-full sm:w-auto min-w-[185px]">
          <Dropdown<EnrollmentSortOption>
            value={sortOption}
            onChange={onSortChange}
            options={ENROLLMENT_SORT_OPTIONS}
            leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />}
            fullWidth
            buttonClassName="py-2.5 px-3.5 text-xs sm:text-sm"
          />
        </div>

        {/* Reset Filters */}
        {hasActiveFilters && onResetFilters && (
          <Tooltip content="Reset filters">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-indigo-600 hover:bg-slate-100/80 transition cursor-pointer shrink-0"
              aria-label="Reset filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export default EnrollmentFilters;
