"use client";

import React from "react";
import { ChevronDown, ClipboardCheck, Edit2, Eye, Info, Loader2, Trash2 } from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { ClassSessionStatus, ScheduledClass } from "@/types/scheduleClass";

export const CLASS_STATUS_OPTIONS: DropdownOption<ClassSessionStatus>[] = [
  {
    value: "Scheduled",
    label: "Scheduled",
    icon: (
      <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
    ),
  },
  {
    value: "Live",
    label: "Live",
    icon: (
      <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
    ),
  },
  {
    value: "Completed",
    label: "Completed",
    icon: (
      <span className="w-2 h-2 rounded-full bg-slate-500 ring-2 ring-slate-200 shrink-0" />
    ),
  },
  {
    value: "Cancelled",
    label: "Cancelled",
    icon: (
      <span className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-rose-200 shrink-0" />
    ),
  },
];

function getStatusBadgeClasses(status: ClassSessionStatus) {
  switch (status) {
    case "Live":
      return "bg-emerald-50/90 text-emerald-800 border-emerald-300 hover:bg-emerald-100";
    case "Completed":
      return "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200/70";
    case "Cancelled":
      return "bg-rose-50/90 text-rose-700 border-rose-300 hover:bg-rose-100";
    case "Scheduled":
    default:
      return "bg-emerald-50/90 text-emerald-700 border-emerald-300 hover:bg-emerald-100";
  }
}

export function getStatusDotClass(status: ClassSessionStatus | string) {
  switch (status) {
    case "Live":
      return "bg-emerald-500 animate-pulse";
    case "Completed":
      return "bg-slate-500";
    case "Cancelled":
      return "bg-rose-500";
    case "Scheduled":
    default:
      return "bg-emerald-500";
  }
}

export const ScheduleClassStatusControl: React.FC<{
  item: ScheduledClass;
  statuses: ClassSessionStatus[];
  readOnly: boolean;
  isUpdating: boolean;
  onStatusChange?: (item: ScheduledClass, status: ClassSessionStatus) => void;
}> = ({ item, statuses, readOnly, isUpdating, onStatusChange }) => {
  if (readOnly || !onStatusChange) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${getStatusBadgeClasses(
          item.status,
        )}`}
      >
        <span
          className={`w-2 h-2 rounded-full ${getStatusDotClass(item.status)}`}
        />
        <span>{item.status}</span>
      </span>
    );
  }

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
      onChange={(nextStatus) => onStatusChange(item, nextStatus)}
    />
  );
};

export const ScheduleClassActions: React.FC<{
  item: ScheduledClass;
  readOnly: boolean;
  onViewDetails?: (item: ScheduledClass) => void;
  onOpenAttendance?: (item: ScheduledClass) => void;
  onOpenEdit?: (item: ScheduledClass) => void;
  onOpenDelete?: (item: ScheduledClass) => void;
}> = ({
  item,
  readOnly,
  onViewDetails,
  onOpenAttendance,
  onOpenEdit,
  onOpenDelete,
}) => {
  const canTakeAttendance =
    Boolean(onOpenAttendance) && item.status !== "Cancelled";

  if (readOnly) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        {canTakeAttendance && (
          <Tooltip content="Mark or view class attendance">
            <button
              type="button"
              onClick={() => onOpenAttendance?.(item)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
              aria-label={`Take attendance for ${item.title}`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Attendance</span>
            </button>
          </Tooltip>
        )}
        {onViewDetails && (
          <Tooltip content="View class details">
            <button
              type="button"
              onClick={() => onViewDetails(item)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-600 text-xs font-bold transition cursor-pointer"
              aria-label={`View details for ${item.title}`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </Tooltip>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      {canTakeAttendance && (
        <Tooltip content="Mark or edit attendance">
          <button
            type="button"
            onClick={() => onOpenAttendance?.(item)}
            className="p-2 rounded-xl text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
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
            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
            aria-label={`View details for ${item.title}`}
          >
            <Info className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {onOpenEdit && (
        <Tooltip content="Edit class">
          <button
            type="button"
            onClick={() => onOpenEdit(item)}
            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
            aria-label={`Edit ${item.title}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {onOpenDelete && (
        <Tooltip content="Delete class">
          <button
            type="button"
            onClick={() => onOpenDelete(item)}
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            aria-label={`Delete ${item.title}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
    </div>
  );
};
