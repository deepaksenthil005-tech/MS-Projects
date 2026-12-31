"use client";

import React from "react";
import Link from "next/link";
import { ChevronDown, Edit2, Eye, Loader2, Trash2, Users } from "lucide-react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import type { BatchResponseDto, BatchStatusDto } from "@/types/batch";

export function getBatchStatusPillClass(
  status: string,
  isActive: boolean,
): string {
  if (!isActive) return "bg-slate-100 text-slate-500 border-slate-200";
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
  if (lower.includes("cancel"))
    return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-indigo-50 text-indigo-700 border-indigo-200";
}

export function getBatchStatusDotClass(
  status: string,
  isActive: boolean,
): string {
  if (!isActive) return "bg-slate-400";
  const lower = (status || "").toLowerCase();
  if (
    lower.includes("active") ||
    lower.includes("ongoing") ||
    lower.includes("running")
  ) {
    return "bg-emerald-500";
  }
  if (lower.includes("upcoming") || lower.includes("planned"))
    return "bg-amber-500";
  if (lower.includes("complete") || lower.includes("closed"))
    return "bg-slate-500";
  if (lower.includes("cancel")) return "bg-rose-500";
  return "bg-indigo-500";
}

export const BatchStatusControl: React.FC<{
  batch: BatchResponseDto;
  statuses: BatchStatusDto[];
  readOnly?: boolean;
  isUpdating?: boolean;
  onStatusChange?: (batch: BatchResponseDto, statusId: number) => void;
}> = ({
  batch,
  statuses,
  readOnly = false,
  isUpdating = false,
  onStatusChange,
}) => {
  const statusLabel = batch.isActive ? batch.status || "Active" : "Inactive";

  if (readOnly || !onStatusChange) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold select-none whitespace-nowrap ${getBatchStatusPillClass(
          batch.status,
          batch.isActive,
        )}`}
      >
        <span
          className={`w-2 h-2 rounded-full ${getBatchStatusDotClass(
            batch.status,
            batch.isActive,
          )}`}
        />
        <span>{statusLabel}</span>
      </span>
    );
  }

  const statusOptions: DropdownOption<string>[] = statuses.map((s) => ({
    value: String(s.id),
    label: s.name,
    icon: (
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${getBatchStatusDotClass(s.name, true)}`}
      />
    ),
  }));

  return (
    <Dropdown<string>
      options={statusOptions}
      value={String(batch.batchStatusId)}
      disabled={isUpdating || statusOptions.length === 0}
      align="left"
      menuClassName="!min-w-[140px] !rounded-xl !p-1.5 shadow-lg border-slate-200/90 z-30"
      trigger={(isOpen) => (
        <Tooltip content="Click to change batch status">
          <div
            className={`inline-flex items-center gap-2 justify-between min-w-[125px] px-2.5 py-1.5 rounded-xl border shadow-2xs transition-all select-none cursor-pointer ${getBatchStatusPillClass(
              batch.status,
              batch.isActive,
            )}`}
          >
            <div className="flex items-center gap-1.5">
              {isUpdating ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <span
                  className={`w-2 h-2 rounded-full ${getBatchStatusDotClass(
                    batch.status,
                    batch.isActive,
                  )}`}
                />
              )}
              <span className="text-xs font-bold">{statusLabel}</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </div>
        </Tooltip>
      )}
      onChange={(nextId) => onStatusChange(batch, Number(nextId))}
    />
  );
};

export const BatchTableActions: React.FC<{
  batch: BatchResponseDto;
  readOnly: boolean;
  basePath: string;
  onOpenStudents: (batch: BatchResponseDto) => void;
  onOpenEdit?: (batch: BatchResponseDto) => void;
  onOpenDelete?: (batch: BatchResponseDto) => void;
}> = ({
  batch,
  readOnly,
  basePath,
  onOpenStudents,
  onOpenEdit,
  onOpenDelete,
}) => {
  if (readOnly) {
    return (
      <Tooltip content="View Batch Details">
        <Link
          href={`${basePath}/batches/${batch.id}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition whitespace-nowrap shrink-0"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Details</span>
        </Link>
      </Tooltip>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip content="Manage batch students">
        <button
          type="button"
          onClick={() => onOpenStudents(batch)}
          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
          aria-label={`Manage students in ${batch.batchName}`}
        >
          <Users className="w-4 h-4" />
        </button>
      </Tooltip>
      {onOpenEdit && (
        <Tooltip content="Edit batch">
          <button
            type="button"
            onClick={() => onOpenEdit(batch)}
            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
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
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            aria-label={`Delete ${batch.batchName}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
    </div>
  );
};
