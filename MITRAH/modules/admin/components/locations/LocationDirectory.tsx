"use client";

import React from "react";
import { Calendar, Edit2, Loader2, MapPin, Power, Trash2 } from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { ClassLocation } from "@/types/classLocation";

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface LocationDirectoryProps {
  locations: ClassLocation[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onToggleStatus: (location: ClassLocation, nextIsActive: boolean) => void;
  togglingId: number | null;
  onOpenEdit: (location: ClassLocation) => void;
  onOpenDelete: (location: ClassLocation) => void;
  onOpenCreate: () => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

/**
 * Compact venue card directory for class locations, replacing the heavy table
 * layout with lightweight cards suited for reference/setup data.
 */
export const LocationDirectory: React.FC<LocationDirectoryProps> = ({
  locations,
  isLoading,
  isFetching = false,
  isError = false,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 12,
  onPageChange,
  onToggleStatus,
  togglingId,
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs animate-pulse space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-slate-200 rounded" />
                  <div className="h-3 w-20 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-6 w-16 bg-slate-200 rounded-full" />
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="h-3 w-24 bg-slate-100 rounded" />
              <div className="h-7 w-16 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load locations"
        description="There was an error fetching class locations. Please try again."
        onRetry={onRetry}
      />
    );
  }

  if (locations.length === 0) {
    return (
      <EmptyState
        animation={
          <LottieAnimation
            animationData={emptyAnimation}
            width={180}
            height={180}
            loop
          />
        }
        title={
          hasActiveFilters ? "No matching locations" : "No locations found"
        }
        description={
          hasActiveFilters
            ? "No locations match your current search or status filter."
            : "Add classrooms, campuses, or training venues so they can be selected when scheduling offline classes."
        }
        actionLabel={
          hasActiveFilters && onResetFilters ? "Clear Filters" : "Add Location"
        }
        onAction={
          hasActiveFilters && onResetFilters ? onResetFilters : onOpenCreate
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity ${
          isFetching ? "opacity-75" : "opacity-100"
        }`}
      >
        {locations.map((location) => {
          const isToggling = togglingId === location.id;
          return (
            <div
              key={location.id}
              className="group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-indigo-200/80 transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      location.isActive
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <Tooltip content={location.name}>
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {location.name}
                      </h3>
                    </Tooltip>
                    <Tooltip
                      content={
                        toPascalCase(location.tenantName) || "Campus Venue"
                      }
                    >
                      <p className="text-xs text-slate-500 truncate">
                        {toPascalCase(location.tenantName) || "Campus Venue"}
                      </p>
                    </Tooltip>
                  </div>
                </div>

                <Tooltip
                  content={
                    location.isActive
                      ? "Click to deactivate venue"
                      : "Click to activate venue"
                  }
                >
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => onToggleStatus(location, !location.isActive)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 disabled:opacity-60 ${
                      location.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    {isToggling ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Power className="w-3 h-3" />
                    )}
                    <span>{location.isActive ? "Active" : "Inactive"}</span>
                  </button>
                </Tooltip>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Added {formatDate(location.createdAt)}
                </span>

                <div className="flex items-center gap-1">
                  <Tooltip content="Edit location">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(location)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                      aria-label={`Edit ${location.name}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </Tooltip>

                  <Tooltip content="Delete location">
                    <button
                      type="button"
                      onClick={() => onOpenDelete(location)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      aria-label={`Delete ${location.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-xs">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            itemLabel="locations"
            variant="numbered"
            showPageNumbers
          />
        </div>
      )}
    </div>
  );
};

export default LocationDirectory;
