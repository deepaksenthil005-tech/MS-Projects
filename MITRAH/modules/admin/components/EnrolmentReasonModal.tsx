"use client";

import React, { useEffect, useCallback } from "react";
import { X, XCircle, Ban, BookOpen, AlertCircle, Calendar, UserCheck } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrolmentReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  courseTitle: string;
  studentName?: string;
  reason: string;
  date?: string | null;
  reviewedByName?: string | null;
  isRejected?: boolean;
}

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export const EnrolmentReasonModal: React.FC<EnrolmentReasonModalProps> = ({
  isOpen,
  onClose,
  title,
  courseTitle,
  reason,
  date,
  reviewedByName,
  isRejected = true,
}) => {
  // Handle escape key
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

  if (!isOpen) return null;

  const headerTitle =
    title || (isRejected ? "Rejection Reason" : "Cancellation Reason");
  const headerSubtitle = isRejected
    ? "Official feedback recorded for this rejected course request"
    : "Recorded note for this cancelled course enrolment";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrolment-reason-title"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div
          className={`px-6 py-5 border-b flex items-start justify-between gap-3 ${isRejected
              ? "bg-gradient-to-r from-rose-50 via-slate-50 to-white border-rose-100/70"
              : "bg-gradient-to-r from-slate-100 via-slate-50 to-white border-slate-200/70"
            }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${isRejected
                  ? "bg-rose-100 text-rose-600"
                  : "bg-slate-200 text-slate-700"
                }`}
            >
              {isRejected ? (
                <XCircle className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <Ban className="w-5 h-5 stroke-[2.2]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="enrolment-reason-title"
                  className="text-lg font-extrabold text-slate-900 tracking-tight"
                >
                  {headerTitle}
                </h2>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${isRejected
                      ? "bg-rose-100 text-rose-700 border-rose-200"
                      : "bg-slate-200 text-slate-700 border-slate-300"
                    }`}
                >
                  {isRejected ? "Rejected" : "Cancelled"}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {headerSubtitle}
              </p>
            </div>
          </div>

          <Tooltip content="Close dialog">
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

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Prominent Course Details Card */}
          <div className="bg-slate-50/90 rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Course
              </p>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug break-words mt-0.5">
                {courseTitle || "Untitled Course"}
              </h3>
            </div>
          </div>

          {/* Reason Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <AlertCircle
                  className={`w-3.5 h-3.5 ${isRejected ? "text-rose-500" : "text-slate-500"
                    }`}
                />
                <span>
                  {isRejected ? "Reason for Rejection" : "Reason for Cancellation"}
                </span>
              </span>

            </div>

            <div
              className={`rounded-2xl p-4 sm:p-5 border max-h-[38vh] overflow-y-auto leading-relaxed text-sm break-words whitespace-pre-wrap select-text shadow-2xs ${isRejected
                  ? "bg-rose-50/50 border-rose-200/90 text-slate-800"
                  : "bg-slate-50/80 border-slate-200 text-slate-800"
                }`}
            >
              {reason ? (
                <p className="font-normal text-slate-800">{reason}</p>
              ) : (
                <p className="text-slate-400 italic font-normal">
                  No specific reason was recorded.
                </p>
              )}
            </div>
          </div>

          {/* Metadata Grid (Dates, Reviewer) */}
          {(date || reviewedByName) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {date && (
                <div className="bg-slate-50/80 rounded-xl border border-slate-200/70 p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0 shadow-2xs">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {isRejected ? "Rejected On" : "Cancelled On"}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                      {formatDate(date)}
                    </p>
                  </div>
                </div>
              )}

              {reviewedByName && (
                <div className="bg-slate-50/80 rounded-xl border border-slate-200/70 p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0 shadow-2xs">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Reviewed By
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate mt-0.5">
                      {reviewedByName}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrolmentReasonModal;

