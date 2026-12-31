"use client";

import React from "react";
import {
  ArrowUpDown,
  CheckCircle2,
  Loader2,
  Search,
  X,
  XCircle,
} from "lucide-react";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";

export type StatusFilter = "all" | "active" | "inactive";

export type AdministratorSortOption =
  | "createdDate-desc"
  | "createdDate-asc"
  | "tenantName-asc"
  | "tenantName-desc";

export const SORT_QUERY_MAP: Record<
  AdministratorSortOption,
  { sortCol: string; sortDir: "asc" | "desc" }
> = {
  "createdDate-desc": { sortCol: "createdDate", sortDir: "desc" },
  "createdDate-asc": { sortCol: "createdDate", sortDir: "asc" },
  "tenantName-asc": { sortCol: "tenantName", sortDir: "asc" },
  "tenantName-desc": { sortCol: "tenantName", sortDir: "desc" },
};

const SORT_OPTIONS: DropdownOption<AdministratorSortOption>[] = [
  { label: "Newest application", value: "createdDate-desc" },
  { label: "Oldest application", value: "createdDate-asc" },
  { label: "Tenant name (A–Z)", value: "tenantName-asc" },
  { label: "Tenant name (Z–A)", value: "tenantName-desc" },
];

interface AdministratorsFilterBarProps {
  statusFilter: StatusFilter;
  onStatusChange: (next: StatusFilter) => void;
  search: string;
  onSearchChange: (next: string) => void;
  sortOption: AdministratorSortOption;
  onSortChange: (next: AdministratorSortOption) => void;
  allCount: number;
  activeCount?: number;
  inactiveCount?: number;
  isSearching: boolean;
}

export const AdministratorsFilterBar: React.FC<
  AdministratorsFilterBarProps
> = ({
  statusFilter,
  onStatusChange,
  search,
  onSearchChange,
  sortOption,
  onSortChange,
  allCount,
  activeCount,
  inactiveCount,
  isSearching,
}) => {
  const filterChips: Array<{
    key: StatusFilter;
    label: string;
    count?: number;
    icon?: React.ElementType;
  }> = [
    { key: "all", label: "All Administrators", count: allCount },
    { key: "active", label: "Active", count: activeCount, icon: CheckCircle2 },
    { key: "inactive", label: "Inactive", count: inactiveCount, icon: XCircle },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {filterChips.map((chip) => {
          const isSelected = statusFilter === chip.key;
          const Icon = chip.icon;
          const nextValue =
            chip.key === "all" ? "all" : isSelected ? "all" : chip.key;

          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => onStatusChange(nextValue)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isSelected
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              <span>{chip.label}</span>
              {isSelected && chip.count !== undefined && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-white/20 text-white">
                  {chip.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by tenant name, contact, email or phone…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all bg-slate-50/50 focus:bg-white"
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

        <div className="flex items-center gap-1.5 min-w-[185px]">
          <Dropdown<AdministratorSortOption>
            value={sortOption}
            onChange={onSortChange}
            options={SORT_OPTIONS}
            leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />}
            buttonClassName="py-2.5 px-3.5 text-xs sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
};
