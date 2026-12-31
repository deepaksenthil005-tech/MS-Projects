"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  ClipboardCheck,
  Clock,
  Edit2,
  Eye,
  Layers,
  MapPin,
  PanelRightClose,
  Trash2,
  Video,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { ClassModeEnum, ScheduledClass } from "@/types/scheduleClass";

export const CALENDAR_WEEKDAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export function toIsoDate(
  year: number,
  monthIndex: number,
  day: number,
): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return "";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr ?? "00"} ${period}`;
}

export function formatCompactTime(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? "p" : "a";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr ?? "00"}${period}`;
}

export function formatDateLabel(dateStr: string, long = false): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: long ? "long" : "short",
    month: long ? "long" : "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getCalendarEventPillClass(status: ScheduledClass["status"]) {
  switch (status) {
    case "Live":
      return "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100";
    case "Completed":
      return "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
    case "Cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200 line-through hover:bg-rose-100";
    case "Scheduled":
    default:
      return "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100";
  }
}

export function buildMonthGridCells(year: number, month: number) {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = firstDayOfWeek + daysInMonth > 35 ? 42 : 35;

  const cells: { iso: string; dayNumber: number; inCurrentMonth: boolean }[] =
    [];
  for (let i = 0; i < totalCells; i++) {
    const dateObj = new Date(year, month, 1 - firstDayOfWeek + i);
    cells.push({
      iso: toIsoDate(
        dateObj.getFullYear(),
        dateObj.getMonth(),
        dateObj.getDate(),
      ),
      dayNumber: dateObj.getDate(),
      inCurrentMonth: dateObj.getMonth() === month,
    });
  }
  return cells;
}

function getStatusPillStyle(
  status: ScheduledClass["status"],
  readOnly: boolean,
) {
  switch (status) {
    case "Live":
      return {
        label: "Live",
        classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "Completed":
      return {
        label: "Completed",
        classes: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "Cancelled":
      return {
        label: "Cancelled",
        classes: "bg-rose-50 text-rose-700 border-rose-200",
      };
    case "Scheduled":
    default:
      return {
        label: "Scheduled",
        classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
  }
}

export const ScheduleClassCalendarDayPanel: React.FC<{
  selectedDate: string;
  classes: ScheduledClass[];
  readOnly?: boolean;
  onViewDetails?: (item: ScheduledClass) => void;
  onOpenEdit?: (item: ScheduledClass) => void;
  onOpenDelete?: (item: ScheduledClass) => void;
  getBatchAttendanceHref?: (item: ScheduledClass) => string;
  batchAttendanceLabel?: string;
  onCollapse?: () => void;
}> = ({
  selectedDate,
  classes,
  readOnly = false,
  onViewDetails,
  onOpenEdit,
  onOpenDelete,
  getBatchAttendanceHref,
  batchAttendanceLabel = "View batch attendance",
  onCollapse,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-start gap-2 min-w-0">
          {onCollapse && (
            <Tooltip content="Collapse agenda">
              <button
                type="button"
                onClick={onCollapse}
                aria-label="Collapse Selected Day Agenda"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 -ml-1"
              >
                <PanelRightClose className="w-4 h-4" />
              </button>
            </Tooltip>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Selected Day Agenda</span>
            </p>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
              {formatDateLabel(selectedDate, true) || "—"}
            </h3>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold shrink-0">
          {classes.length} {classes.length === 1 ? "class" : "classes"}
        </span>
      </div>

      {classes.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <Calendar className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-slate-700">
            No classes scheduled
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Select another highlighted date on the calendar to inspect its
            scheduled sessions.
          </p>
        </div>
      ) : (
        <div className="pt-3 space-y-2 overflow-y-auto overflow-x-hidden max-h-[420px] lg:max-h-[calc(100vh-260px)]">
          {classes.map((cls) => {
            const dotColor =
              cls.status === "Completed"
                ? "bg-slate-400"
                : cls.status === "Cancelled"
                  ? "bg-rose-500"
                  : "bg-emerald-500";
            const accentBorder =
              cls.status === "Completed"
                ? "border-l-slate-400"
                : cls.status === "Cancelled"
                  ? "border-l-rose-500"
                  : "border-l-emerald-500";
            return (
              <div
                key={cls.id}
                onClick={() => onViewDetails?.(cls)}
                className={`group rounded-xl border border-slate-200/80 border-l-[3px] ${accentBorder} bg-slate-50/40 hover:bg-white hover:border-indigo-200 hover:shadow-2xs px-3 py-2.5 transition space-y-2 ${
                  onViewDetails ? "cursor-pointer" : ""
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <Tooltip
                    content={`${formatTime12h(cls.startTime)} – ${formatTime12h(cls.endTime)}`}
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                      <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>
                        {formatTime12h(cls.startTime)} –{" "}
                        {formatTime12h(cls.endTime)}
                      </span>
                    </div>
                  </Tooltip>

                  <Tooltip content={cls.title}>
                    <h4 className="text-sm font-bold text-slate-900 leading-snug truncate group-hover:text-indigo-600 transition-colors">
                      {cls.title}
                    </h4>
                  </Tooltip>

                  <Tooltip
                    content={[cls.courseTitle, cls.batchName, cls.mode]
                      .filter(Boolean)
                      .join(" · ")}
                  >
                    <p className="text-xs text-slate-500 truncate">
                      <span className="font-medium text-indigo-600">
                        {cls.courseTitle}
                      </span>
                      {cls.batchName ? ` · ${cls.batchName}` : ""}
                      {cls.mode ? ` · ${cls.mode}` : ""}
                    </p>
                  </Tooltip>
                </div>

                <div
                  className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 shrink-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                    {cls.status}
                  </span>

                  <div className="flex items-center gap-0.5 shrink-0">
                  {getBatchAttendanceHref &&
                    cls.batchId &&
                    cls.status !== "Cancelled" && (
                    <Tooltip content={batchAttendanceLabel}>
                      <Link
                        href={getBatchAttendanceHref(cls)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                        aria-label={`${batchAttendanceLabel} for ${cls.batchName || cls.title}`}
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                      </Link>
                    </Tooltip>
                  )}
                  {onViewDetails && (
                    <Tooltip content="View details">
                      <button
                        type="button"
                        onClick={() => onViewDetails(cls)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        aria-label={`View ${cls.title}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  )}
                  {!readOnly && onOpenEdit && (
                    <Tooltip content="Edit class">
                      <button
                        type="button"
                        onClick={() => onOpenEdit(cls)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        aria-label={`Edit ${cls.title}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  )}
                  {!readOnly && onOpenDelete && (
                    <Tooltip content="Delete class">
                      <button
                        type="button"
                        onClick={() => onOpenDelete(cls)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        aria-label={`Delete ${cls.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
