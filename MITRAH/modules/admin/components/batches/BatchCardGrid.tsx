"use client";

import React from "react";
import Link from "next/link";
import {
  Armchair,
  Calendar,
  ChevronDown,
  Edit2,
  Eye,
  Layers,
  Loader2,
  MapPin,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { BatchResponseDto, BatchStatusDto } from "@/types/batch";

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

function getStatusPillClass(status: string, isActive: boolean): string {
  if (!isActive) {
    return "bg-slate-100 text-slate-500 border-slate-200";
  }
  const lower = (status || "").toLowerCase();
  if (
    lower.includes("active") ||
    lower.includes("ongoing") ||
    lower.includes("running")
  ) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (lower.includes("upcoming") || lower.includes("planned")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (lower.includes("complete") || lower.includes("closed")) {
    return "bg-slate-100 text-slate-700 border-slate-200";
  }
  if (lower.includes("cancel")) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-indigo-50 text-indigo-700 border-indigo-200";
}

export interface BatchCardGridProps {
  batches: BatchResponseDto[];
  statuses: BatchStatusDto[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (batch: BatchResponseDto, nextStatusId: number) => void;
  updatingStatusId?: string | null;
  onOpenStudents: (batch: BatchResponseDto) => void;
  onOpenEdit?: (batch: BatchResponseDto) => void;
  onOpenDelete?: (batch: BatchResponseDto) => void;
  onOpenCreate?: () => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  readOnly?: boolean;
  hideStudents?: boolean;
  basePath?: string;
}

/**
 * Cohort-focused card grid for Batches with seat capacity progress bars
 * and quick student roster access.
 */
export const BatchCardGrid: React.FC<BatchCardGridProps> = ({
  batches,
  statuses,
  isLoading,
  isFetching = false,
  isError = false,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onStatusChange,
  updatingStatusId,
  onOpenStudents,
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
  readOnly = false,
  hideStudents = false,
  basePath = "/admin",
}) => {
  const statusOptions: DropdownOption<string>[] = statuses.map((s) => ({
    value: String(s.id),
    label: s.name,
  }));

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs animate-pulse space-y-4"
          >
            <div className="flex justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="h-3 w-24 bg-slate-100 rounded" />
                <div className="h-5 w-44 bg-slate-200 rounded" />
              </div>
              <div className="h-6 w-20 bg-slate-200 rounded-full" />
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full" />
            <div className="pt-3 border-t border-slate-100 flex justify-between">
              <div className="h-4 w-28 bg-slate-100 rounded" />
              <div className="h-7 w-20 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load batches"
        description="Unable to fetch batches from the server."
        onRetry={onRetry}
      />
    );
  }

  if (batches.length === 0) {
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
        title={hasActiveFilters ? "No matching batches" : "No batches found"}
        description={
          hasActiveFilters
            ? "No batches match your current search or status filter."
            : readOnly
              ? hideStudents
                ? "Batches you are enrolled in will appear here."
                : "Admin-approved batches assigned to you will appear here."
              : "Create a cohort batch to organize students, schedules, and seat allocations."
        }
        actionLabel={
          hasActiveFilters && onResetFilters
            ? "Clear Filters"
            : readOnly || !onOpenCreate
              ? undefined
              : "Create Batch"
        }
        onAction={
          hasActiveFilters && onResetFilters
            ? onResetFilters
            : readOnly
              ? undefined
              : onOpenCreate
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      <div
        className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 transition-opacity ${
          isFetching ? "opacity-75" : "opacity-100"
        }`}
      >
        {batches.map((batch) => {
          const isUpdating = updatingStatusId === batch.id;
          const totalSeats = batch.hasSeatingAllocation
            ? (batch.totalSeats ?? 0)
            : 0;
          const occupiedSeats = batch.hasSeatingAllocation
            ? batch.allocatedSeatsCount || batch.studentCount || 0
            : 0;
          const fillPct =
            totalSeats > 0
              ? Math.min(100, Math.round((occupiedSeats / totalSeats) * 100))
              : 0;
          const barColor =
            fillPct >= 100
              ? "bg-rose-500"
              : fillPct >= 80
                ? "bg-amber-500"
                : "bg-indigo-600";

          return (
            <div
              key={batch.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-indigo-200/80 transition-all flex flex-col justify-between gap-4"
            >
              {/* Top Row */}
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Tooltip content={batch.courseTitle}>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 truncate">
                        {batch.courseTitle}
                      </p>
                    </Tooltip>
                    <Tooltip content={batch.batchName}>
                      <Link
                        href={`${basePath}/batches/${batch.id}`}
                        className="block text-base font-bold text-slate-900 hover:text-indigo-600 truncate mt-0.5 transition-colors"
                      >
                        {batch.batchName}
                      </Link>
                    </Tooltip>
                  </div>

                  {!readOnly && statusOptions.length > 0 ? (
                    <Dropdown
                      options={statusOptions}
                      value={String(batch.batchStatusId)}
                      onChange={(nextId) =>
                        onStatusChange?.(batch, Number(nextId))
                      }
                      disabled={isUpdating}
                      trigger={
                        <button
                          type="button"
                          disabled={isUpdating}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer shrink-0 ${getStatusPillClass(
                            batch.status,
                            batch.isActive,
                          )}`}
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : null}
                          <span>{batch.status}</span>
                          <ChevronDown className="w-3 h-3 opacity-70" />
                        </button>
                      }
                    />
                  ) : (
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${getStatusPillClass(
                        batch.status,
                        batch.isActive,
                      )}`}
                    >
                      {batch.status}
                    </span>
                  )}
                </div>

                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  {batch.batchCode && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-mono text-xs font-bold tracking-wide">
                      <Layers className="w-3 h-3 text-indigo-500" />
                      {batch.batchCode}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                    {batch.mode === "Online" ? (
                      <Video className="w-3 h-3 text-indigo-500" />
                    ) : batch.mode === "Hybrid" ? (
                      <Layers className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <MapPin className="w-3 h-3 text-emerald-600" />
                    )}
                    {batch.mode}
                  </span>
                  {(batch.locationName || batch.location) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium">
                      <MapPin className="w-3 h-3" />
                      {batch.locationName || batch.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {formatDate(batch.startDate)}
                    {batch.endDate ? ` – ${formatDate(batch.endDate)}` : ""}
                  </span>
                </div>
              </div>

              {/* Seat Capacity Bar */}
              {!hideStudents && (
                <div className="space-y-1.5">
                  {batch.hasSeatingAllocation && totalSeats > 0 ? (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <Armchair className="w-3.5 h-3.5 text-slate-400" />
                          Seat Capacity
                        </span>
                        <span className="font-semibold text-slate-800">
                          {occupiedSeats} / {totalSeats} ({fillPct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Armchair className="w-3.5 h-3.5 text-slate-400" />
                        Open seating (no cap)
                      </span>
                      <span className="font-semibold text-slate-700">
                        {batch.studentCount} enrolled
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {!hideStudents ? (
                  <button
                    type="button"
                    onClick={() => onOpenStudents(batch)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      {batch.studentCount}{" "}
                      {batch.studentCount === 1 ? "Student" : "Students"}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs font-medium text-slate-400">
                    Batch Details
                  </span>
                )}

                {readOnly ? (
                  <Link
                    href={`${basePath}/batches/${batch.id}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-1">
                    {onOpenEdit && (
                      <Tooltip content="Edit batch">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(batch)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          aria-label={`Edit ${batch.batchName}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    )}

                    {onOpenDelete && (
                      <Tooltip content="Delete batch">
                        <button
                          type="button"
                          onClick={() => onOpenDelete(batch)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          aria-label={`Delete ${batch.batchName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {totalCount > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-xs">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            itemLabel="batches"
            variant="numbered"
            showPageNumbers
            alwaysShow
          />
        </div>
      )}
    </div>
  );
};

export default BatchCardGrid;
