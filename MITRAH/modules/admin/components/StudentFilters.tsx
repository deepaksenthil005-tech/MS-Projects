"use client";

import React from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  X,
  ArrowUpDown,
  MapPin,
  Building,
} from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { StudentApprovalStatusDto } from "@/types/student";
import type { ClassLocation } from "@/types/classLocation";
import type { TenantDto } from "@/types/tenant";

export type StudentSortOption =
  | "createdAt-desc"
  | "createdAt-asc"
  | "fullName-asc"
  | "fullName-desc"
  | "email-asc"
  | "email-desc";

export type MentorSortOption =
  | StudentSortOption
  | "mentorCode-asc"
  | "mentorCode-desc";
export type MentorStatusFilter = "all" | "active" | "inactive";

export const STUDENT_SORT_OPTIONS: DropdownOption<StudentSortOption>[] = [
  { label: "Newest application", value: "createdAt-desc" },
  { label: "Oldest application", value: "createdAt-asc" },
  { label: "Student name (A–Z)", value: "fullName-asc" },
  { label: "Student name (Z–A)", value: "fullName-desc" },
  { label: "Email (A–Z)", value: "email-asc" },
  { label: "Email (Z–A)", value: "email-desc" },
];

export const MENTOR_SORT_OPTIONS: DropdownOption<MentorSortOption>[] = [
  { label: "Newest added", value: "createdAt-desc" },
  { label: "Oldest added", value: "createdAt-asc" },
  { label: "Mentor name (A–Z)", value: "fullName-asc" },
  { label: "Mentor name (Z–A)", value: "fullName-desc" },
  { label: "Email (A–Z)", value: "email-asc" },
  { label: "Email (Z–A)", value: "email-desc" },
  { label: "Code (A–Z)", value: "mentorCode-asc" },
  { label: "Code (Z–A)", value: "mentorCode-desc" },
];

export type StudentApprovalStatusFilter = number | "all";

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
  disabled: {
    label: "Disabled",
    chip: "bg-slate-100 text-slate-700 border border-slate-200",
    icon: XCircle,
  },
};

export interface StudentFiltersProps {
  entityType?: "student" | "mentor";
  filter: StudentApprovalStatusFilter;
  onFilterChange: (filter: StudentApprovalStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  isSearching: boolean;
  sortOption: StudentSortOption | MentorSortOption;
  onSortChange: (option: StudentSortOption & MentorSortOption) => void;
  statuses?: StudentApprovalStatusDto[];
  totalCount?: number;
  mentorStatusFilter?: MentorStatusFilter;
  onMentorStatusChange?: (filter: MentorStatusFilter) => void;
  locationId?: string;
  onLocationChange?: (locationId: string) => void;
  locations?: ClassLocation[];
  selectedLocationLabel?: string;
  locationSearch?: string;
  onLocationSearchChange?: (search: string) => void;
  isLocationsLoading?: boolean;
  hasMoreLocations?: boolean;
  isLoadingMoreLocations?: boolean;
  onLoadMoreLocations?: () => void;
  tenantId?: string;
  onTenantChange?: (tenantId: string) => void;
  isSuperAdmin?: boolean;
  tenants?: TenantDto[];
  selectedTenantLabel?: string;
  tenantSearch?: string;
  onTenantSearchChange?: (search: string) => void;
  isTenantsLoading?: boolean;
}

export const StudentFilters: React.FC<StudentFiltersProps> = ({
  entityType = "student",
  filter,
  onFilterChange,
  search,
  onSearchChange,
  isSearching,
  sortOption,
  onSortChange,
  statuses = [],
  totalCount,
  mentorStatusFilter = "all",
  onMentorStatusChange,
  locationId = "all",
  onLocationChange,
  locations = [],
  selectedLocationLabel,
  locationSearch = "",
  onLocationSearchChange,
  isLocationsLoading = false,
  hasMoreLocations = false,
  isLoadingMoreLocations = false,
  onLoadMoreLocations,
  tenantId = "all",
  onTenantChange,
  isSuperAdmin = false,
  tenants = [],
  selectedTenantLabel,
  tenantSearch = "",
  onTenantSearchChange,
  isTenantsLoading = false,
}) => {
  // Default fallback if API statuses haven't loaded yet
  const isMentor = entityType === "mentor";

  const displayStatuses =
    statuses.length > 0
      ? statuses
      : [
          { loginApprovalStatusId: 1, statusName: "Pending" },
          { loginApprovalStatusId: 2, statusName: "Approved" },
          { loginApprovalStatusId: 3, statusName: "Rejected" },
        ];

  const getStatusIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("approved")) return CheckCircle2;
    if (lower.includes("reject")) return XCircle;
    if (lower.includes("disable")) return XCircle;
    return Clock;
  };

  const mentorChips: Array<{
    key: MentorStatusFilter;
    label: string;
    icon?: React.ElementType;
  }> = [
    { key: "all", label: "All Mentors" },
    { key: "active", label: "Active", icon: CheckCircle2 },
    { key: "inactive", label: "Inactive", icon: XCircle },
  ];

  const locationOptions: DropdownOption<string>[] = [
    ...(!locationSearch.trim()
      ? [{ label: "All Locations", value: "all" }]
      : []),
    ...locations.map((loc) => ({
      label: loc.name,
      value: String(loc.id),
    })),
  ];

  const tenantOptions: DropdownOption<string>[] = [
    ...(!tenantSearch.trim() ? [{ label: "All Tenants", value: "all" }] : []),
    ...tenants.map((t) => ({
      label: t.tenantName,
      value: String(t.id),
    })),
  ];

  return (
    <div className="space-y-4">
      {/* Summary chips (Loaded dynamically from GET /api/v1/Student/approval-statuses) */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {isMentor ? (
          mentorChips.map((chip) => {
            const isSelected = mentorStatusFilter === chip.key;
            const Icon = chip.icon;
            const next =
              chip.key === "all" ? "all" : isSelected ? "all" : chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => onMentorStatusChange?.(next)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                <span>{chip.label}</span>
                {isSelected && totalCount !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-white/20 text-white">
                    {totalCount}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <>
            <button
              type="button"
              onClick={() => onFilterChange("all")}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                filter === "all"
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              <span>All Students</span>
              {filter === "all" && totalCount !== undefined && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-white/20 text-white">
                  {totalCount}
                </span>
              )}
            </button>

            {displayStatuses.map((st) => {
              const id =
                st.loginApprovalStatusId ?? st.approvalStatusId ?? st.id ?? 0;
              const name = st.statusName ?? st.name ?? `Status ${id}`;
              const Icon = getStatusIcon(name);
              const isSelected = filter === id;

              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => onFilterChange(isSelected ? "all" : id)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{name}</span>
                  {isSelected && totalCount !== undefined && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-white/20 text-white">
                      {totalCount}
                    </span>
                  )}
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Search & Sort bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        {/* Search box */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder={
              isMentor
                ? "Search by mentor name, code, email or phone…"
                : "Search by student name, email or phone…"
            }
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

        {/* Location & Sort Dropdowns */}
        {onLocationChange && (
          <div className="flex items-center gap-1.5 w-full sm:w-56 shrink-0">
            <Dropdown<string>
              fullWidth
              value={locationId}
              selectedLabel={selectedLocationLabel}
              onChange={onLocationChange}
              options={locationOptions}
              leftIcon={
                <MapPin
                  className={`w-3.5 h-3.5 ${locationId !== "all" ? "text-indigo-500" : "text-slate-500"}`}
                />
              }
              searchable={Boolean(onLocationSearchChange)}
              searchValue={locationSearch}
              onSearchChange={onLocationSearchChange}
              searchPlaceholder="Search locations..."
              isOptionsLoading={isLocationsLoading}
              hasMore={hasMoreLocations}
              isLoadingMore={isLoadingMoreLocations}
              onLoadMore={onLoadMoreLocations}
              emptyMessage="No locations found"
              buttonClassName={
                locationId !== "all"
                  ? "py-2.5 px-3.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold"
                  : "py-2.5 px-3.5 text-xs sm:text-sm"
              }
            />
          </div>
        )}

        {/* Tenant Dropdown (superadmin only) */}
        {isSuperAdmin && onTenantChange && (
          <div className="flex items-center gap-1.5 w-full sm:w-56 shrink-0">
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
              searchable={Boolean(onTenantSearchChange)}
              searchValue={tenantSearch}
              onSearchChange={onTenantSearchChange}
              searchPlaceholder="Search tenants..."
              isOptionsLoading={isTenantsLoading}
              emptyMessage="No tenants found"
              buttonClassName={
                tenantId !== "all"
                  ? "py-2.5 px-3.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold"
                  : "py-2.5 px-3.5 text-xs sm:text-sm"
              }
            />
          </div>
        )}

        <div className="flex items-center gap-1.5 min-w-[185px]">
          <Dropdown<MentorSortOption>
            value={sortOption}
            onChange={(val) =>
              onSortChange(val as StudentSortOption & MentorSortOption)
            }
            options={isMentor ? MENTOR_SORT_OPTIONS : STUDENT_SORT_OPTIONS}
            leftIcon={<ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />}
            buttonClassName="py-2.5 px-3.5 text-xs sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default StudentFilters;
