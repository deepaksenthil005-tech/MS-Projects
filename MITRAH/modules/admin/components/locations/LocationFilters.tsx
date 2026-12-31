"use client";

import React from "react";
import { Search, Loader2, X, ArrowUpDown } from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";

export type LocationSortOption =
  | "createdAt-desc"
  | "createdAt-asc"
  | "name-asc"
  | "name-desc";

export const LOCATION_SORT_OPTIONS: DropdownOption<LocationSortOption>[] = [
  { label: "Newest created", value: "createdAt-desc" },
  { label: "Oldest created", value: "createdAt-asc" },
  { label: "Name (A–Z)", value: "name-asc" },
  { label: "Name (Z–A)", value: "name-desc" },
];

export type LocationStatusFilter = "all" | "active" | "inactive";

export interface LocationFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isSearching?: boolean;
  sortOption: LocationSortOption;
  onSortChange: (value: LocationSortOption) => void;
  statusFilter: LocationStatusFilter;
  onStatusFilterChange: (status: LocationStatusFilter) => void;
  totalCount?: number;
}

const STATUS_PILLS: { value: LocationStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const LocationFilters: React.FC<LocationFiltersProps> = ({
  search,
  onSearchChange,
  isSearching = false,
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  totalCount,
}) => {
  const getPillClass = (value: LocationStatusFilter, isSelected: boolean) => {
    if (!isSelected) return "text-slate-600 hover:bg-slate-100";
    if (value === "active") return "bg-emerald-600 text-white";
    if (value === "inactive") return "bg-slate-700 text-white";
    return "bg-indigo-600 text-white";
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      {/* Search & Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-2xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by location name..."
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

        <div className="w-full sm:w-auto min-w-[195px]">
          <Dropdown<LocationSortOption>
            options={LOCATION_SORT_OPTIONS}
            value={sortOption}
            onChange={onSortChange}
            leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />}
            fullWidth
            size="md"
            buttonClassName="py-2.5 bg-slate-50/70 hover:bg-white text-xs sm:text-sm font-semibold"
          />
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200/80 overflow-x-auto">
        {STATUS_PILLS.map((pill) => {
          const isSelected = statusFilter === pill.value;
          return (
            <button
              key={pill.value}
              type="button"
              onClick={() => onStatusFilterChange(pill.value)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${getPillClass(
                pill.value,
                isSelected,
              )}`}
            >
              <span>{pill.label}</span>
              {isSelected && typeof totalCount === "number" && (
                <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold leading-none tabular-nums">
                  {totalCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LocationFilters;
