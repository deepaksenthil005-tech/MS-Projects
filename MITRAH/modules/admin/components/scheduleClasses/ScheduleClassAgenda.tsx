"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Edit2,
  ExternalLink,
  Info,
  Layers,
  Loader2,
  MapPin,
  Trash2,
  User,
} from "lucide-react";
import Dropdown from "@/components/ui/Dropdown";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import { CLASS_STATUS_OPTIONS } from "@/modules/admin/components/scheduleClasses/ScheduleClassTable";
import {
  ClassModeEnum,
  ClassSessionStatus,
  ScheduledClass,
} from "@/types/scheduleClass";
import { normalizeExternalUrl } from "@/utils/url";

function formatDayHeading(dateStr: string): {
  primary: string;
  badge?: string;
} {
  const isoDay = dateStr.slice(0, 10);
  const parsed = new Date(`${isoDay}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { primary: dateStr };
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

  const formatted = parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (isoDay === todayStr) return { primary: formatted, badge: "Today" };
  if (isoDay === tomorrowStr) return { primary: formatted, badge: "Tomorrow" };
  return { primary: formatted };
}

function getStatusPillClass(status: ClassSessionStatus): string {
  switch (status) {
    case "Live":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Completed":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "Cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Scheduled":
    default:
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
}

function formatTimeShort(time?: string): string {
  if (!time) return "";
  const match = time.trim().match(/^(\d{2}:\d{2})/);
  return match ? match[1] : time;
}

export interface ScheduleClassAgendaProps {
  classes: ScheduledClass[];
  statuses?: ClassSessionStatus[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (
    item: ScheduledClass,
    nextStatus: ClassSessionStatus,
  ) => void;
  updatingStatusId?: string | null;
  onOpenEdit?: (item: ScheduledClass) => void;
  onOpenDelete?: (item: ScheduledClass) => void;
  onViewDetails?: (item: ScheduledClass) => void;
  onOpenAttendance?: (item: ScheduledClass) => void;
  onOpenCreate: () => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  readOnly?: boolean;
}

/**
 * Date-grouped agenda timeline view for scheduled classes.
 */
export const ScheduleClassAgenda: React.FC<ScheduleClassAgendaProps> = ({
  classes,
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
  onOpenEdit,
  onOpenDelete,
  onViewDetails,
  onOpenAttendance,
  onOpenCreate,
  hasActiveFilters = false,
  onResetFilters,
  readOnly = false,
}) => {
  const statusOptions = useMemo(() => {
    if (!statuses || statuses.length === 0) return CLASS_STATUS_OPTIONS;
    return CLASS_STATUS_OPTIONS.filter((opt) => statuses.includes(opt.value));
  }, [statuses]);

  const groupedDays = useMemo(() => {
    const map = new Map<string, ScheduledClass[]>();
    for (const item of classes) {
      const key = (item.classDate || "").slice(0, 10) || "Unscheduled";
      const existing = map.get(key);
      if (existing) {
        existing.push(item);
      } else {
        map.set(key, [item]);
      }
    }
    return Array.from(map.entries()).map(([dateKey, items]) => ({
      dateKey,
      items: [...items].sort((a, b) =>
        (a.startTime || "").localeCompare(b.startTime || ""),
      ),
    }));
  }, [classes]);

  const [collapsedDays, setCollapsedDays] = useState<Set<string>>(
    () => new Set(),
  );

  const toggleDay = (dateKey: string) => {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dateKey)) next.delete(dateKey);
      else next.add(dateKey);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs animate-pulse space-y-3"
          >
            <div className="h-4 w-40 bg-slate-200 rounded" />
            <div className="h-16 w-full bg-slate-100 rounded-xl" />
            <div className="h-16 w-full bg-slate-100 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load scheduled classes"
        description="There was an error fetching scheduled classes. Please try again."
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
          hasActiveFilters ? "No matching classes" : "No scheduled classes"
        }
        description={
          hasActiveFilters
            ? "No scheduled classes match your current search or status filter."
            : readOnly
              ? "Your assigned scheduled sessions will appear here."
              : "Plan upcoming live or in-person sessions for your batches and mentors."
        }
        actionLabel={
          hasActiveFilters && onResetFilters
            ? "Clear Filters"
            : readOnly
              ? undefined
              : "Schedule Class"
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
        className={`space-y-4 transition-opacity ${
          isFetching ? "opacity-75" : "opacity-100"
        }`}
      >
        {groupedDays.map(({ dateKey, items }) => {
          const heading = formatDayHeading(dateKey);
          const isCollapsed = collapsedDays.has(dateKey);
          return (
            <div
              key={dateKey}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
            >
              {/* Day Header */}
              <button
                type="button"
                onClick={() => toggleDay(dateKey)}
                aria-expanded={!isCollapsed}
                className="w-full px-5 py-3 bg-slate-100/75 border-b border-slate-200 flex items-center justify-between gap-2 text-left hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    {heading.primary}
                  </h3>
                  {heading.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold">
                      {heading.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <span>
                    {items.length} {items.length === 1 ? "class" : "classes"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                      isCollapsed ? "-rotate-90" : "rotate-0"
                    }`}
                  />
                </div>
              </button>

              {/* Sessions in Day */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isCollapsed
                    ? "grid-rows-[0fr] opacity-0"
                    : "grid-rows-[1fr] opacity-100"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="divide-y divide-slate-200">
                    {items.map((item) => {
                      const isUpdating = updatingStatusId === item.id;
                      const isOnline = item.mode === ClassModeEnum.Online;
                      const isLive = item.status === "Live";
                      const meetingHref = normalizeExternalUrl(
                        item.meetingLink || item.meetingUrl,
                      );

                      return (
                        <div
                          key={item.id}
                          className={`p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 transition ${
                            isLive
                              ? "bg-emerald-50/40 hover:bg-emerald-50/70 border-l-4 border-l-emerald-500"
                              : "hover:bg-slate-50/60"
                          }`}
                        >
                          {/* Time + Title/Meta */}
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
                            <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
                              <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 border border-indigo-100 text-indigo-900 w-fit sm:w-[132px]">
                                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 shrink-0" />
                                <span className="text-xs font-bold tabular-nums whitespace-nowrap">
                                  {formatTimeShort(item.startTime)} –{" "}
                                  {formatTimeShort(item.endTime)}
                                </span>
                              </div>
                              {isLive && (
                                <span className="sm:hidden inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Live
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 space-y-1.5 flex-1">
                              {/* Line 1: Title + Mode dot-pill */}
                              <div className="flex items-center gap-2 flex-wrap">
                                <Tooltip content={item.title}>
                                  <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 truncate">
                                    {item.title}
                                  </h4>
                                </Tooltip>
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold shrink-0 ${
                                    isOnline
                                      ? "border-sky-200/80 bg-sky-50/60 text-sky-700"
                                      : "border-emerald-200/80 bg-emerald-50/60 text-emerald-700"
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isOnline ? "bg-sky-500" : "bg-emerald-500"
                                    }`}
                                  />
                                  {item.mode}
                                </span>
                              </div>

                              {/* Line 2: Course, Batch, Mentor, Location/Link */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[180px_140px_140px_1fr] items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                                <Tooltip
                                  content={`Course: ${item.courseTitle}`}
                                >
                                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 min-w-0">
                                    <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                    <span className="truncate">
                                      {item.courseTitle}
                                    </span>
                                  </span>
                                </Tooltip>

                                <div className="min-w-0">
                                  {item.batchName && (
                                    <Tooltip
                                      content={`Batch: ${item.batchName}`}
                                    >
                                      <span className="inline-flex items-center gap-1 font-bold text-indigo-700 bg-indigo-50/90 px-2 py-0.5 rounded-md max-w-full">
                                        <Layers className="w-3 h-3 text-indigo-600 shrink-0" />
                                        <span className="truncate">
                                          {item.batchName}
                                        </span>
                                      </span>
                                    </Tooltip>
                                  )}
                                </div>

                                <div className="min-w-0">
                                  {item.mentorName && (
                                    <Tooltip
                                      content={`Mentor: ${item.mentorName}`}
                                    >
                                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium max-w-full">
                                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span className="truncate">
                                          {item.mentorName}
                                        </span>
                                      </span>
                                    </Tooltip>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 min-w-0">
                                  {(item.location ||
                                    item.classLocationName) && (
                                    <Tooltip
                                      content={`Location: ${item.location || item.classLocationName}`}
                                    >
                                      <span className="inline-flex items-center gap-1 text-slate-600 min-w-0">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span className="truncate">
                                          {item.location ||
                                            item.classLocationName}
                                        </span>
                                      </span>
                                    </Tooltip>
                                  )}

                                  {meetingHref && (
                                    <a
                                      href={meetingHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-semibold shrink-0"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      Join link
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Status + Actions */}
                          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                            {readOnly ? (
                              <>
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusPillClass(item.status)}`}
                                >
                                  {item.status}
                                </span>
                                {onOpenAttendance &&
                                  item.status !== "Cancelled" && (
                                    <Tooltip content="Mark or edit class attendance">
                                      <button
                                        type="button"
                                        onClick={() => onOpenAttendance(item)}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                                      >
                                        <ClipboardCheck className="w-3.5 h-3.5" />
                                        <span>Attendance</span>
                                      </button>
                                    </Tooltip>
                                  )}
                                <Tooltip content="View class details">
                                  <button
                                    type="button"
                                    onClick={() => onViewDetails?.(item)}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                                  >
                                    Details
                                  </button>
                                </Tooltip>
                              </>
                            ) : (
                              <>
                                {onStatusChange ? (
                                  <Dropdown
                                    options={statusOptions}
                                    value={item.status}
                                    onChange={(nextStatus) =>
                                      onStatusChange(item, nextStatus)
                                    }
                                    disabled={isUpdating}
                                    trigger={
                                      <button
                                        type="button"
                                        disabled={isUpdating}
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${getStatusPillClass(
                                          item.status,
                                        )}`}
                                      >
                                        {isUpdating ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : null}
                                        <span>{item.status}</span>
                                        <ChevronDown className="w-3 h-3 opacity-70" />
                                      </button>
                                    }
                                  />
                                ) : (
                                  <span
                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusPillClass(item.status)}`}
                                  >
                                    {item.status}
                                  </span>
                                )}

                                <div className="flex items-center gap-1">
                                  {onOpenAttendance &&
                                    item.status !== "Cancelled" && (
                                      <Tooltip content="Mark or edit attendance">
                                        <button
                                          type="button"
                                          onClick={() => onOpenAttendance(item)}
                                          className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                                          aria-label={`Take attendance for ${item.title}`}
                                        >
                                          <ClipboardCheck className="w-4 h-4" />
                                        </button>
                                      </Tooltip>
                                    )}

                                  {onViewDetails && (
                                    <Tooltip content="View class details">
                                      <button
                                        type="button"
                                        onClick={() => onViewDetails(item)}
                                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                                        aria-label={`View details for ${item.title}`}
                                      >
                                        <Info className="w-4 h-4" />
                                      </button>
                                    </Tooltip>
                                  )}

                                  {onOpenEdit && (
                                    <Tooltip content="Edit scheduled class">
                                      <button
                                        type="button"
                                        onClick={() => onOpenEdit(item)}
                                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                                        aria-label={`Edit ${item.title}`}
                                      >
                                        <Edit2 className="w-4 h-4" />
                                      </button>
                                    </Tooltip>
                                  )}

                                  {onOpenDelete && (
                                    <Tooltip content="Delete scheduled class">
                                      <button
                                        type="button"
                                        onClick={() => onOpenDelete(item)}
                                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                        aria-label={`Delete ${item.title}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </Tooltip>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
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
            itemLabel="classes"
            variant="numbered"
            showPageNumbers
          />
        </div>
      )}
    </div>
  );
};

export default ScheduleClassAgenda;
