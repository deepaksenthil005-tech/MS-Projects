"use client";

import React from "react";
import {
  Hourglass,
  CheckCircle2,
  XCircle,
  CalendarDays,
  BookOpen,
  Ban,
  GraduationCap,
  Info,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { EnrolmentDto } from "../types";

// ─── Shared constants & helpers ───────────────────────────────────────────────

export const GRADIENTS = [
  "from-[#4f46e5] via-[#5d54f5] to-[#7466f8]",
  "from-[#0f766e] via-[#0d9488] to-[#14b8a6]",
  "from-[#1e40af] via-[#2563eb] to-[#3b82f6]",
  "from-[#047857] via-[#059669] to-[#10b981]",
  "from-[#9f1239] via-[#be123c] to-[#e11d48]",
  "from-[#b45309] via-[#d97706] to-[#f59e0b]",
];

export function hashIndex(key: string, mod: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return mod > 0 ? hash % mod : 0;
}

export function getMonogram(title: string): string {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type EnrolmentStatusKind =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed"
  | "unknown";

export interface EnrolledCourseCardProps {
  enrolment: EnrolmentDto;
  onStartLearning?: (enrolment: EnrolmentDto) => void;
  onViewDetails?: (enrolment: EnrolmentDto) => void;
  index?: number;
}

// ─── Status Pill ──────────────────────────────────────────────────────────────

function StatusPill({
  kind,
  status,
}: {
  kind: EnrolmentStatusKind;
  status: string;
}) {
  const base =
    "text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1 backdrop-blur-md shrink-0";
  if (kind === "approved")
    return (
      <span className={`${base} bg-white/95 text-emerald-700`}>
        <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
        <span>{status || "Approved"}</span>
      </span>
    );
  if (kind === "pending")
    return (
      <span className={`${base} bg-white/95 text-amber-700 gap-1.5`}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block" />
        <span>{status || "Pending"}</span>
      </span>
    );
  if (kind === "rejected")
    return (
      <span className={`${base} bg-white/95 text-rose-700`}>
        <XCircle className="w-3 h-3 stroke-[2.5]" />
        <span>{status || "Rejected"}</span>
      </span>
    );
  if (kind === "completed")
    return (
      <span className={`${base} bg-white/95 text-indigo-700`}>
        <GraduationCap className="w-3 h-3" />
        <span>{status || "Completed"}</span>
      </span>
    );
  if (kind === "cancelled")
    return (
      <span className={`${base} bg-white/90 text-slate-600`}>
        <Ban className="w-3 h-3" />
        <span>{status || "Cancelled"}</span>
      </span>
    );
  return (
    <span className={`${base} bg-black/25 text-white`}>{status || "—"}</span>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export const EnrolledCourseCard: React.FC<EnrolledCourseCardProps> = ({
  enrolment,
  onStartLearning,
  onViewDetails,
  index = 0,
}) => {
  const statusLower = (enrolment.status || "").toLowerCase();
  const kind: EnrolmentStatusKind =
    statusLower === "pending"
      ? "pending"
      : statusLower === "approved"
      ? "approved"
      : statusLower === "rejected"
      ? "rejected"
      : statusLower === "cancelled"
      ? "cancelled"
      : statusLower === "completed"
      ? "completed"
      : "unknown";

  const gradient = GRADIENTS[hashIndex(enrolment.courseId, GRADIENTS.length)];
  const monogram = getMonogram(enrolment.courseTitle || "?");

  const approvedTooltip = `Approved ${formatDate(enrolment.approvedAt)}${
    enrolment.approvedByName ? ` by ${enrolment.approvedByName}` : ""
  }`;
  const rejectionTooltip = enrolment.rejectionReason
    ? `Reason: ${enrolment.rejectionReason}`
    : "Enrolment rejected";
  const cancellationTooltip = enrolment.rejectionReason
    ? `Reason: ${enrolment.rejectionReason}`
    : "Enrolment cancelled";

  return (
    <div
      className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(30,27,75,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* ── Banner ── */}
      <div
        className={`relative h-28 sm:h-32 bg-gradient-to-br ${gradient} p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden shrink-0`}
      >
        <div className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full border-[5px] border-white/15" />
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-40 h-40 rounded-full border-[7px] border-white/10" />

        <div className="relative z-10 flex items-center justify-between w-full gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
            <BookOpen className="w-3 h-3" />
            <span>Course</span>
          </span>
          <StatusPill kind={kind} status={enrolment.status} />
        </div>

        <div className="relative z-10 flex items-end justify-between">
          <span className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none drop-shadow-xs select-none group-hover:scale-105 transition-transform duration-300">
            {monogram}
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="p-4 sm:p-4.5 flex-1 flex flex-col justify-between gap-3 min-w-0 overflow-hidden">
        <div className="space-y-2 min-w-0 overflow-hidden">
          {/* Title with Tooltip & click to open detail dialog */}
          <Tooltip content={enrolment.courseTitle || "Untitled course"}>
            <h3
              onClick={() => onViewDetails?.(enrolment)}
              className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[40px] tracking-tight break-all cursor-pointer hover:text-indigo-600 transition-colors duration-150"
            >
              {enrolment.courseTitle || "Untitled course"}
            </h3>
          </Tooltip>

          {/* Status detail snippet with Tooltip */}
          <div className="min-h-[22px] flex items-center text-xs min-w-0 overflow-hidden">
            {kind === "approved" && (
              <Tooltip content={approvedTooltip}>
                <div
                  onClick={() => onViewDetails?.(enrolment)}
                  className="flex items-center gap-1.5 text-emerald-700 font-medium truncate cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">
                    Approved {formatDate(enrolment.approvedAt)}
                    {enrolment.approvedByName
                      ? ` · ${enrolment.approvedByName}`
                      : ""}
                  </span>
                </div>
              </Tooltip>
            )}

            {kind === "rejected" && (
              <Tooltip content={rejectionTooltip}>
                <button
                  type="button"
                  onClick={() => onViewDetails?.(enrolment)}
                  className="flex items-center gap-1.5 text-rose-600 font-medium min-w-0 overflow-hidden hover:text-rose-700 transition-colors text-left w-full cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">
                    {enrolment.rejectionReason
                      ? `Reason: ${enrolment.rejectionReason}`
                      : "Enrolment rejected"}
                  </span>
                </button>
              </Tooltip>
            )}

            {kind === "completed" && (
              <Tooltip content="You have completed this course">
                <div
                  onClick={() => onViewDetails?.(enrolment)}
                  className="flex items-center gap-1.5 text-indigo-700 font-medium truncate cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span className="truncate">Course Completed</span>
                </div>
              </Tooltip>
            )}

            {kind === "cancelled" && (
              <Tooltip content={cancellationTooltip}>
                <button
                  type="button"
                  onClick={() => onViewDetails?.(enrolment)}
                  className="flex items-center gap-1.5 text-slate-600 font-medium min-w-0 overflow-hidden hover:text-slate-700 transition-colors text-left w-full cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {enrolment.rejectionReason
                      ? `Reason: ${enrolment.rejectionReason}`
                      : "Enrolment cancelled"}
                  </span>
                </button>
              </Tooltip>
            )}

            {kind === "pending" && (
              <Tooltip content="Awaiting administrator review">
                <div
                  onClick={() => onViewDetails?.(enrolment)}
                  className="flex items-center gap-1.5 text-amber-700 font-medium truncate cursor-pointer"
                >
                  <Hourglass className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">Awaiting admin review</span>
                </div>
              </Tooltip>
            )}

            {kind === "unknown" && (
              <span className="text-slate-400 italic truncate">
                Status unknown
              </span>
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="pt-3 mt-auto border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>{formatDate(enrolment.requestedAt)}</span>
          </div>

          {kind === "approved" ? (
            <button
              type="button"
              onClick={() => onStartLearning?.(enrolment)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-xs hover:shadow-indigo-500/25 transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Start Learning</span>
            </button>
          ) : kind === "completed" ? (
            <button
              type="button"
              onClick={() => onStartLearning?.(enrolment)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-colors cursor-pointer active:scale-95 shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Review</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onViewDetails?.(enrolment)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 transition-colors cursor-pointer shrink-0"
            >
              <Info className="w-3 h-3" />
              <span>View details</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnrolledCourseCard;
