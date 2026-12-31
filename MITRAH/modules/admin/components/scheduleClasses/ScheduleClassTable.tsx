"use client";

import React from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  Video,
  MapPin,
  ExternalLink,
  ChevronDown,
  Loader2,
  Layers,
} from "lucide-react";
import CommonTable, { CommonTableColumn } from "@/components/ui/CommonTable";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import {
  ClassModeEnum,
  ClassSessionStatus,
  ScheduledClass,
} from "@/types/scheduleClass";
import { normalizeExternalUrl } from "@/utils/url";
import {
  CLASS_STATUS_OPTIONS,
  ScheduleClassActions,
  ScheduleClassStatusControl,
} from "./ScheduleClassRowControls";
import {
  formatDateLabel,
  formatTime12h,
} from "./ScheduleClassCalendarDayPanel";

export { CLASS_STATUS_OPTIONS };

function getInitials(name?: string | null): string {
  return (
    (name || "Mentor")
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "M"
  );
}

export interface ScheduleClassTableProps {
  classes: ScheduledClass[];
  statuses?: ClassSessionStatus[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  currentPage: number;
  totalPages?: number;
  totalCount: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (item: ScheduledClass, status: ClassSessionStatus) => void;
  updatingStatusId?: string | null;
  onOpenEdit?: (item: ScheduledClass) => void;
  onOpenDelete?: (item: ScheduledClass) => void;
  onOpenCreate?: () => void;
  onResetFilters?: () => void;
  readOnly?: boolean;
  onViewDetails?: (item: ScheduledClass) => void;
  onOpenAttendance?: (item: ScheduledClass) => void;
}

export const ScheduleClassTable: React.FC<ScheduleClassTableProps> = ({
  classes,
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
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
  readOnly = false,
  onViewDetails,
  onOpenAttendance,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const getStatusBadgeClasses = (status: ClassSessionStatus) => {
    switch (status) {
      case "Live":
        return "bg-emerald-50/90 text-emerald-800 border-emerald-300 hover:bg-emerald-100";
      case "Completed":
        return "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200/70";
      case "Cancelled":
        return "bg-rose-50/90 text-rose-700 border-rose-300 hover:bg-rose-100";
      case "Scheduled":
      default:
        return "bg-indigo-50/90 text-indigo-700 border-indigo-300 hover:bg-indigo-100";
    }
  };

  const getStatusDotClass = (status: ClassSessionStatus) => {
    switch (status) {
      case "Live":
        return "bg-emerald-500 animate-pulse";
      case "Completed":
        return "bg-slate-500";
      case "Cancelled":
        return "bg-rose-500";
      case "Scheduled":
      default:
        return "bg-indigo-500";
    }
  };

  const statusOptions: DropdownOption<ClassSessionStatus>[] =
    statuses.length > 0
      ? statuses.map((s) => ({
          value: s,
          label: s,
          icon: (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotClass(s)}`}
            />
          ),
        }))
      : CLASS_STATUS_OPTIONS;

  const renderStatusDropdown = (item: ScheduledClass) => {
    const isUpdating = updatingStatusId === item.id;
    return (
      <Dropdown<ClassSessionStatus>
        options={statusOptions}
        value={item.status}
        disabled={isUpdating}
        align="left"
        menuClassName="!min-w-[140px] !rounded-xl !p-1.5 shadow-lg border-slate-200/90 z-30"
        trigger={(isOpen) => (
          <Tooltip content="Click to update class status">
            <div
              className={`inline-flex items-center gap-2 justify-between w-[122px] px-2.5 py-1.5 rounded-xl border shadow-2xs transition-all select-none cursor-pointer ${getStatusBadgeClasses(
                item.status,
              )}`}
            >
              <div className="flex items-center gap-1.5">
                {isUpdating ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <span
                    className={`w-2 h-2 rounded-full ${getStatusDotClass(
                      item.status,
                    )}`}
                  />
                )}
                <span className="text-xs font-bold">{item.status}</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </div>
          </Tooltip>
        )}
        onChange={(nextStatus) => onStatusChange?.(item, nextStatus)}
      />
    );
  };

  const renderVenue = (item: ScheduledClass) => {
    const meetingHref = normalizeExternalUrl(
      item.meetingLink || item.meetingUrl,
    );
    return (
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
          {item.mode === ClassModeEnum.Online ? (
            <Video className="w-3 h-3 text-indigo-600" />
          ) : item.mode === ClassModeEnum.Offline ? (
            <MapPin className="w-3 h-3 text-amber-600" />
          ) : (
            <Layers className="w-3 h-3 text-emerald-600" />
          )}
          {item.mode}
        </span>
        {!readOnly && meetingHref && (
          <div>
            <a
              href={meetingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              <span>Join link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
        {(item.location || item.classLocationName) && (
          <p className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
            {item.location || item.classLocationName}
          </p>
        )}
      </div>
    );
  };

  const renderActions = (item: ScheduledClass) => (
    <div className="flex items-center justify-end gap-1.5">
      <Tooltip content="Edit class">
        <button
          type="button"
          onClick={() => onOpenEdit?.(item)}
          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
          aria-label={`Edit ${item.title}`}
        >
          <Edit2 className="w-4 h-4" />
        </button>
      </Tooltip>
      <Tooltip content="Delete class">
        <button
          type="button"
          onClick={() => onOpenDelete?.(item)}
          className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          aria-label={`Delete ${item.title}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </Tooltip>
    </div>
  );

  const columns: CommonTableColumn<ScheduledClass>[] = [
    {
      key: "title",
      header: "Class & Course",
      className: "py-4 px-5",
      render: (item) => (
        <div className="min-w-[200px] space-y-1">
          <p className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
            {item.title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
              <BookOpen className="w-3 h-3 text-indigo-600 shrink-0" />
              <span className="truncate max-w-[180px]">{item.courseTitle}</span>
            </span>
            {item.batchName && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                <Layers className="w-3 h-3 text-indigo-600 shrink-0" />
                <span className="truncate max-w-[160px]">{item.batchName}</span>
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "mentorName",
      header: "Mentor",
      className: "py-4 px-4 whitespace-nowrap",
      render: (item) => (
        <div className="flex items-center gap-2.5 min-w-[140px]">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(item.mentorName)}
          </div>
          <span className="text-xs sm:text-sm font-medium text-slate-700">
            {item.mentorName || "Mentor"}
          </span>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Date & Time",
      className: "py-4 px-4 whitespace-nowrap",
      render: (item) => (
        <div className="min-w-[165px] space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{formatDateLabel(item.classDate)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "mode",
      header: "Mode / Venue",
      className: "py-4 px-4",
      render: (item) => (
        <div className="min-w-[150px]">{renderVenue(item)}</div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "py-4 px-4 w-36 whitespace-nowrap",
      render: (item) => (
        <ScheduleClassStatusControl
          item={item}
          statuses={statuses}
          readOnly={readOnly}
          isUpdating={updatingStatusId === item.id}
          onStatusChange={onStatusChange}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-4 px-5 whitespace-nowrap",
      render: (item) => (
        <ScheduleClassActions
          item={item}
          readOnly={readOnly}
          onViewDetails={onViewDetails}
          onOpenAttendance={onOpenAttendance}
          onOpenEdit={onOpenEdit}
          onOpenDelete={onOpenDelete}
        />
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-10 shadow-xs flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">
          Loading scheduled classes...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load scheduled classes"
        description="Unable to fetch scheduled classes from the server."
        onRetry={onRetry}
      />
    );
  }

  if (classes.length === 0) {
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
          hasActiveFilters
            ? "No matching classes"
            : "No scheduled classes found"
        }
        description={
          hasActiveFilters
            ? "No scheduled classes match your current search or status filter."
            : readOnly
              ? "Your assigned scheduled sessions will appear here."
              : "Schedule a new live or in-person class session to get started."
        }
        actionLabel={
          hasActiveFilters && onResetFilters
            ? "Clear Filters"
            : readOnly
              ? undefined
              : onOpenCreate
                ? "Schedule First Class"
                : undefined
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
      {/* Common Table View */}
      <CommonTable
        columns={columns}
        data={classes}
        getRowKey={(item) => item.id}
        headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
        bodyClassName="divide-y divide-slate-100"
        rowClassName="hover:bg-slate-50/70 transition-colors"
      />

      <div className="px-4 sm:px-5 border-t border-slate-100">
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          isLoading={isFetching}
          onPageChange={onPageChange}
          itemLabel="classes"
          variant="numbered"
          showPageNumbers
        />
      </div>
    </div>
  );
};

export default ScheduleClassTable;
