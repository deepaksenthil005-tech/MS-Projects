"use client";

import React from "react";
import {
  Search,
  Loader2,
  X,
  ArrowUpDown,
  LayoutGrid,
  List,
  Building,
} from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { CourseStatusDto } from "@/types/course";
import type { TenantDto } from "@/types/tenant";

export type SortOption =
  | "createdAt-desc"
  | "createdAt-asc"
  | "title-asc"
  | "title-desc"
  | "status-asc"
  | "status-desc";

export const SORT_OPTIONS: DropdownOption<SortOption>[] = [
  { label: "Newest created", value: "createdAt-desc" },
  { label: "Oldest created", value: "createdAt-asc" },
  { label: "Title (A–Z)", value: "title-asc" },
  { label: "Title (Z–A)", value: "title-desc" },
];

export type CourseStatusFilter = number | "all";

export interface CourseFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isSearching: boolean;
  sortOption: SortOption;
  onSortChange: (value: SortOption) => void;
  statusFilter: CourseStatusFilter;
  onStatusFilterChange: (status: CourseStatusFilter) => void;
  statuses?: CourseStatusDto[];
  totalCount?: number;
  viewMode?: "list" | "grid";
  onViewModeChange?: (mode: "list" | "grid") => void;
  readOnly?: boolean;
  showStatusFilters?: boolean;
  tenantId?: string;
  onTenantChange?: (tenantId: string) => void;
  tenants?: TenantDto[];
  selectedTenantLabel?: string;
  isTenantsLoading?: boolean;
  isSuperAdmin?: boolean;
}

export const CourseFilters: React.FC<CourseFiltersProps> = ({
  search,
  onSearchChange,
  isSearching,
  sortOption,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  statuses = [],
  totalCount,
  viewMode = "list",
  onViewModeChange,
  readOnly = false,
  showStatusFilters = true,
  tenantId = "all",
  onTenantChange,
  tenants = [],
  selectedTenantLabel,
  isTenantsLoading = false,
  isSuperAdmin = false,
}) => {
  // Fallback default statuses if API statuses have not loaded yet
  const displayStatuses =
    statuses.length > 0
      ? statuses
      : readOnly
        ? []
        : [
            { courseStatusId: 1, statusName: "Draft" },
            { courseStatusId: 2, statusName: "Published" },
            { courseStatusId: 3, statusName: "Archived" },
          ];

  const tenantOptions: DropdownOption<string>[] = [
    ...tenants.map((t) => ({
      label: t.tenantName,
      value: String(t.id),
    })),
  ];

  const getStatusColor = (name: string, isSelected: boolean) => {
    if (!isSelected) return "text-slate-600 hover:bg-slate-100";
    const lower = name.toLowerCase();
    if (lower.includes("publish")) return "bg-emerald-600 text-white";
    if (lower.includes("draft")) return "bg-amber-600 text-white";
    if (lower.includes("archiv")) return "bg-gray-600 text-white";
    return "bg-indigo-600 text-white";
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs space-y-3">
      <div className="flex flex-col lg:flex-row flex-wrap items-stretch lg:items-center justify-between gap-3">
        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-3xl">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                readOnly
                  ? "Search by course title or code..."
                  : "Search courses ..."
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

          {/* Sort Dropdown */}
          <div className="w-full sm:w-auto min-w-[185px]">
            <Dropdown<SortOption>
              value={sortOption}
              onChange={onSortChange}
              options={SORT_OPTIONS}
              leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />}
              buttonClassName="py-2.5 px-3.5 text-xs sm:text-sm bg-white"
            />
          </div>

          {/* Tenant Dropdown (superadmin only) */}
          {isSuperAdmin && onTenantChange && (
            <div className="flex items-center gap-1.5 sm:w-56 shrink-0">
              <Dropdown<string>
                fullWidth
                value={tenantId}
                selectedLabel={selectedTenantLabel}
                onChange={onTenantChange}
                options={tenantOptions}
                leftIcon={
                  <Building
                    className={`w-3.5 h-3.5 ${tenantId !== "all" ? "text-indigo-500" : "text-slate-500"}`}
                  />
                }
                isOptionsLoading={isTenantsLoading}
                buttonClassName={
                  tenantId !== "all"
                    ? "py-2.5 px-3.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold"
                    : "py-2.5 px-3.5 text-xs sm:text-sm"
                }
              />
            </div>
          )}

          {onViewModeChange && (
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/70 self-start sm:self-auto shrink-0">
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
            </div>
          )}
        </div>

        {/* Status Pill Tabs */}
        {showStatusFilters && (
          <div className="flex items-center gap-1 sm:gap-1.5 text-xs font-bold overflow-x-auto scrollbar-none shrink-0 pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => onStatusFilterChange("all")}
              className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition cursor-pointer text-xs ${
                statusFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All
              {statusFilter === "all" && totalCount !== undefined
                ? ` (${totalCount})`
                : ""}
            </button>

            {displayStatuses.map((st) => {
              const id = st.courseStatusId ?? st.id ?? 0;
              const name = st.statusName ?? st.name ?? `Status ${id}`;
              const isSelected = statusFilter === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onStatusFilterChange(id)}
                  className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition cursor-pointer text-xs ${getStatusColor(
                    name,
                    isSelected,
                  )}`}
                >
                  {name}
                  {isSelected && totalCount !== undefined
                    ? ` (${totalCount})`
                    : ""}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseFilters;
