"use client";

import React, { useMemo, useEffect, useCallback } from "react";
import {
  X,
  BookOpen,
  CheckCircle2,
  XCircle,
  Ban,
  GraduationCap,
  Hourglass,
  Calendar,
  UserCheck,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { EnrolmentDto } from "../types";
import { EnrolmentStatusKind } from "./EnrolledCourseCard";

export interface EnrolmentDetailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  enrolment: EnrolmentDto | null;
  onStartLearning?: (enrolment: EnrolmentDto) => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getEnrolmentKind(status?: string): EnrolmentStatusKind {
  const s = (status || "").toLowerCase();
  if (
    s === "pending" ||
    s === "approved" ||
    s === "rejected" ||
    s === "cancelled" ||
    s === "completed"
  ) {
    return s;
  }
  return "unknown";
}

function formatDateTime(iso?: string | null) {
  if (!iso) return { date: "—", time: null };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "—", time: null };
  return {
    date: d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

// ─── Status Configuration ────────────────────────────────────────────────────

interface StatusTheme {
  title: string;
  subtitle: string;
  badgeText: string;
  badgeClass: string;
  dotClass: string;
  headerBg: string;
  headerBorder: string;
  iconBg: string;
  Icon: React.ComponentType<{ className?: string }>;
  infoBanner?: {
    title: string;
    description: string;
    containerClass: string;
    titleClass: string;
    descClass: string;
    iconClass: string;
  };
}

const STATUS_THEMES: Record<EnrolmentStatusKind, StatusTheme> = {
  approved: {
    title: "Enrolment Details",
    subtitle: "Your enrolment request has been approved",
    badgeText: "Approved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dotClass: "bg-emerald-500",
    headerBg: "from-emerald-50 via-slate-50 to-white",
    headerBorder: "border-emerald-100/70",
    iconBg: "bg-emerald-100 text-emerald-700",
    Icon: CheckCircle2,
    infoBanner: {
      title: "You are enrolled in this course!",
      description:
        "Your application was reviewed and approved. You can start learning now and access all course lessons and materials.",
      containerClass: "bg-emerald-50/80 border-emerald-200/80 text-emerald-950",
      titleClass: "text-emerald-900",
      descClass: "text-emerald-700",
      iconClass: "text-emerald-600",
    },
  },
  pending: {
    title: "Enrolment Details",
    subtitle: "Your enrolment request is under review",
    badgeText: "In Review",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    dotClass: "bg-amber-500",
    headerBg: "from-amber-50 via-slate-50 to-white",
    headerBorder: "border-amber-100/70",
    iconBg: "bg-amber-100 text-amber-700",
    Icon: Hourglass,
    infoBanner: {
      title: "Enrolment Under Review",
      description:
        "Your enrolment request is currently being reviewed by our administration team. You will receive access once your request is approved.",
      containerClass: "bg-amber-50/80 border-amber-200/80 text-amber-950",
      titleClass: "text-amber-900",
      descClass: "text-amber-700",
      iconClass: "text-amber-600",
    },
  },
  rejected: {
    title: "Enrolment Details",
    subtitle: "Review the reason for this decision",
    badgeText: "Rejected",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
    dotClass: "bg-rose-500",
    headerBg: "from-rose-50 via-slate-50 to-white",
    headerBorder: "border-rose-100/70",
    iconBg: "bg-rose-100 text-rose-600",
    Icon: XCircle,
  },
  cancelled: {
    title: "Enrolment Details",
    subtitle: "This enrolment request was cancelled",
    badgeText: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200/80",
    dotClass: "bg-slate-400",
    headerBg: "from-slate-100 via-slate-50 to-white",
    headerBorder: "border-slate-200/70",
    iconBg: "bg-slate-200 text-slate-700",
    Icon: Ban,
  },
  completed: {
    title: "Enrolment Details",
    subtitle: "You have completed this course",
    badgeText: "Completed",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    dotClass: "bg-indigo-500",
    headerBg: "from-indigo-50 via-slate-50 to-white",
    headerBorder: "border-indigo-100/70",
    iconBg: "bg-indigo-100 text-indigo-700",
    Icon: GraduationCap,
    infoBanner: {
      title: "Course Completed",
      description:
        "Congratulations! You have completed all lessons and modules for this course.",
      containerClass: "bg-indigo-50/80 border-indigo-200/80 text-indigo-950",
      titleClass: "text-indigo-900",
      descClass: "text-indigo-700",
      iconClass: "text-indigo-600",
    },
  },
  unknown: {
    title: "Enrolment Details",
    subtitle: "Course enrolment information",
    badgeText: "Unknown",
    badgeClass: "bg-slate-50 text-slate-600 border-slate-200",
    dotClass: "bg-slate-400",
    headerBg: "from-slate-50 via-slate-50 to-white",
    headerBorder: "border-slate-200",
    iconBg: "bg-slate-100 text-slate-600",
    Icon: AlertCircle,
  },
};

// ─── Component ───────────────────────────────────────────────────────────────

export const EnrolmentDetailDialog: React.FC<EnrolmentDetailDialogProps> = ({
  isOpen,
  onClose,
  enrolment,
  onStartLearning,
}) => {
  const kind = getEnrolmentKind(enrolment?.status);
  const theme = STATUS_THEMES[kind];
  const StatusIcon = theme.Icon;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  const requestedAtFormatted = useMemo(
    () => formatDateTime(enrolment?.requestedAt),
    [enrolment?.requestedAt],
  );

  const reviewDate = enrolment?.reviewedAt || enrolment?.approvedAt;
  const reviewedAtFormatted = useMemo(
    () => formatDateTime(reviewDate),
    [reviewDate],
  );

  if (!isOpen || !enrolment) return null;

  const reason = enrolment.rejectionReason?.trim();
  const reviewer = enrolment.reviewedByName || enrolment.approvedByName;
  const isRejectedOrCancelled = kind === "rejected" || kind === "cancelled";
  const hasPrimaryAction = kind === "approved" || kind === "completed";

  const handleAction = () => {
    onClose();
    onStartLearning?.(enrolment);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div
          className={`bg-gradient-to-r ${theme.headerBg} px-6 py-5 border-b ${theme.headerBorder} flex items-start justify-between gap-4 shrink-0`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl ${theme.iconBg} flex items-center justify-center shrink-0 shadow-xs`}
            >
              <StatusIcon className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  {theme.title}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold tracking-wide uppercase ${theme.badgeClass}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${theme.dotClass}`}
                  />
                  {enrolment.status || theme.badgeText}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {theme.subtitle}
              </p>
            </div>
          </div>

          <Tooltip content="Close">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Full Course Title Card */}
          <div className="bg-slate-50/90 rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <BookOpen className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Course Title
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug break-words mt-0.5">
                  {enrolment.courseTitle || "Untitled Course"}
                </h3>
              </div>
            </div>
          </div>

          {/* Reason Section (Rejected & Cancelled) */}
          {isRejectedOrCancelled && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <AlertCircle
                    className={`w-3.5 h-3.5 ${
                      kind === "rejected" ? "text-rose-500" : "text-slate-500"
                    }`}
                  />
                  <span>
                    {kind === "rejected"
                      ? "Reason for Rejection"
                      : "Reason for Cancellation"}
                  </span>
                </span>
              </div>

              <div
                className={`rounded-2xl p-4 sm:p-5 border max-h-[35vh] overflow-y-auto leading-relaxed text-sm break-words whitespace-pre-wrap select-text shadow-2xs ${
                  kind === "rejected"
                    ? "bg-rose-50/50 border-rose-200/90 text-slate-800"
                    : "bg-slate-50/80 border-slate-200 text-slate-800"
                }`}
              >
                {reason ? (
                  <p className="font-normal text-slate-800">{reason}</p>
                ) : (
                  <p className="text-slate-400 italic font-normal">
                    No specific reason was provided by the reviewer.
                  </p>
                )}
              </div>

              {kind === "rejected" && (
                <p className="text-xs text-slate-500 px-1 leading-relaxed">
                  If you have questions regarding this decision, you can reach
                  out to the administration team or browse our other available
                  courses.
                </p>
              )}
            </div>
          )}

          {/* Status Info Banner (Approved / Pending / Completed) */}
          {theme.infoBanner && (
            <div
              className={`rounded-2xl p-4 border flex items-start gap-3 shadow-2xs ${theme.infoBanner.containerClass}`}
            >
              <StatusIcon
                className={`w-5 h-5 shrink-0 mt-0.5 ${theme.infoBanner.iconClass}`}
              />
              <div>
                <p
                  className={`text-sm font-bold ${theme.infoBanner.titleClass}`}
                >
                  {theme.infoBanner.title}
                </p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${theme.infoBanner.descClass}`}
                >
                  {theme.infoBanner.description}
                </p>
              </div>
            </div>
          )}

          {/* Metadata Grid (Dates, Reviewer) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Requested Date */}
            <div className="bg-slate-50/80 rounded-xl border border-slate-200/70 p-3 flex items-center gap-3 shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Requested On
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  {requestedAtFormatted.date}
                </p>
                {requestedAtFormatted.time && (
                  <p className="text-[11px] text-slate-400">
                    {requestedAtFormatted.time}
                  </p>
                )}
              </div>
            </div>

            {/* Reviewed/Approved Date & Reviewer */}
            <div className="bg-slate-50/80 rounded-xl border border-slate-200/70 p-3 flex items-center gap-3 shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {kind === "approved"
                    ? "Approved On"
                    : kind === "rejected"
                      ? "Reviewed On"
                      : "Reviewer"}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  {reviewDate ? reviewedAtFormatted.date : "Awaiting Review"}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {reviewer ? `by ${reviewer}` : "Academic Admin"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50/90 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className={
              hasPrimaryAction
                ? "px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                : "px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            }
          >
            Close
          </button>

          {kind === "approved" && (
            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span>Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {kind === "completed" && (
            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span>Review Course</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnrolmentDetailDialog;
