"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Loader2, Users, Video, MapPin, Layers } from "lucide-react";
import CommonTable, { CommonTableColumn } from "@/components/ui/CommonTable";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { BatchResponseDto, BatchStatusDto } from "@/types/batch";
import { BatchStatusControl, BatchTableActions } from "./BatchRowControls";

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

export interface BatchTableProps {
  batches: BatchResponseDto[];
  statuses?: BatchStatusDto[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (batch: BatchResponseDto, statusId: number) => void;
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

export const BatchTable: React.FC<BatchTableProps> = ({
  batches,
  statuses = [],
  isLoading,
  isFetching = false,
  isError = false,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onStatusChange,
  updatingStatusId = null,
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
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const renderBatchInfo = (batch: BatchResponseDto) => (
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex items-center gap-2 flex-wrap">
        {readOnly ? (
          <Link
            href={`${basePath}/batches/${batch.id}`}
            className="font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm sm:text-base leading-snug break-words"
          >
            {batch.batchName}
          </Link>
        ) : (
          <p className="font-bold text-slate-900 text-sm sm:text-base leading-snug break-words">
            {batch.batchName}
          </p>
        )}
        {batch.batchCode && (
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold shrink-0">
            {batch.batchCode}
          </span>
        )}
      </div>
      <p className="text-xs font-medium text-indigo-600 truncate">
        {batch.courseTitle}
      </p>
    </div>
  );

  const renderModeBadge = (batch: BatchResponseDto) => (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 whitespace-nowrap">
      {batch.mode === "Online" ? (
        <Video className="w-3 h-3 text-indigo-600" />
      ) : batch.mode === "Offline" ? (
        <MapPin className="w-3 h-3 text-amber-600" />
      ) : (
        <Layers className="w-3 h-3 text-emerald-600" />
      )}
      {batch.mode}
    </span>
  );

  const renderDuration = (batch: BatchResponseDto) => (
    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap">
      <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
      <span>
        {formatDate(batch.startDate)}
        {batch.endDate ? ` – ${formatDate(batch.endDate)}` : ""}
      </span>
    </div>
  );

  const renderCapacity = (batch: BatchResponseDto) => (
    <button
      type="button"
      onClick={() => onOpenStudents(batch)}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer whitespace-nowrap"
    >
      <Users className="w-3.5 h-3.5 shrink-0" />
      <span>
        {batch.hasSeatingAllocation && batch.totalSeats != null
          ? `${batch.studentCount} / ${batch.totalSeats}`
          : `${batch.studentCount} students`}
      </span>
    </button>
  );

  const renderStatus = (batch: BatchResponseDto) => (
    <BatchStatusControl
      batch={batch}
      statuses={statuses}
      readOnly={readOnly}
      isUpdating={updatingStatusId === batch.id}
      onStatusChange={onStatusChange}
    />
  );

  const renderActions = (batch: BatchResponseDto) => (
    <BatchTableActions
      batch={batch}
      readOnly={readOnly}
      basePath={basePath}
      onOpenStudents={onOpenStudents}
      onOpenEdit={onOpenEdit}
      onOpenDelete={onOpenDelete}
    />
  );

  const columns: CommonTableColumn<BatchResponseDto>[] = [
    {
      key: "batchName",
      header: "Batch & Course",
      className: "py-4 px-4 xl:px-5",
      render: (batch) => (
        <div className="min-w-[180px] max-w-xs">{renderBatchInfo(batch)}</div>
      ),
    },
    {
      key: "mode",
      header: "Mode",
      className: "py-4 px-3.5 xl:px-4 whitespace-nowrap",
      render: renderModeBadge,
    },
    {
      key: "dates",
      header: "Duration",
      className: "py-4 px-3.5 xl:px-4 whitespace-nowrap",
      render: renderDuration,
    },
    {
      key: "students",
      header: "Students / Seats",
      className: "py-4 px-3.5 xl:px-4 whitespace-nowrap",
      render: renderCapacity,
    },
    {
      key: "status",
      header: "Status",
      className: "py-4 px-3.5 xl:px-4 w-36 whitespace-nowrap",
      render: renderStatus,
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-4 px-4 xl:px-5 whitespace-nowrap",
      render: renderActions,
    },
  ];

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-10 shadow-xs flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">Loading batches...</p>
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
              : "Create a batch to organize students and schedule classes."
        }
        actionLabel={
          hasActiveFilters && onResetFilters
            ? "Clear Filters"
            : readOnly || !onOpenCreate
              ? undefined
              : "Create First Batch"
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

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-opacity duration-200 ${
        isFetching ? "opacity-75" : "opacity-100"
      }`}
    >
      {/* Mobile / Tablet Card View (< lg) */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:hidden">
        {batches.map((batch) => (
          <div
            key={batch.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              {renderBatchInfo(batch)}
              <div className="shrink-0">{renderModeBadge(batch)}</div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {renderDuration(batch)}
              {renderCapacity(batch)}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
              {renderStatus(batch)}
              {renderActions(batch)}
            </div>
          </div>
        ))}
      </div>

      {/* Common Table View */}
      <div className="hidden lg:block">
        <CommonTable
          columns={columns}
          data={batches}
          getRowKey={(item) => item.id}
          containerClassName="overflow-x-auto"
          tableClassName="min-w-[780px] text-left text-xs sm:text-sm"
          headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
          bodyClassName="divide-y divide-slate-100"
          rowClassName="hover:bg-slate-50/70 transition-colors"
        />
      </div>

      <div className="px-4 sm:px-5 border-t border-slate-100">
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
    </div>
  );
};

export default BatchTable;
