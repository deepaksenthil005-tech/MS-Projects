"use client";

import React, { useState } from "react";
import { X, Loader2, XCircle, User, BookOpen } from "lucide-react";
import { EnrolmentDto } from "@/types/enrolment";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrollmentRejectModalProps {
  enrolment: EnrolmentDto;
  onConfirm: (reason: string) => void;
  onClose: () => void;
  isPending: boolean;
}

export const EnrollmentRejectModal: React.FC<EnrollmentRejectModalProps> = ({
  enrolment,
  onConfirm,
  onClose,
  isPending,
}) => {
  const [reason, setReason] = useState("");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Rose Accent */}
        <div className="bg-gradient-to-r from-rose-50 via-slate-50 to-white px-6 py-5 border-b border-rose-100/70 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
              <XCircle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Reject Enrollment
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide a reason for rejecting this course enrollment request.
              </p>
            </div>
          </div>
          <Tooltip content="Close modal">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        <div className="p-6 space-y-5">
          {/* Prominent Student & Course Detail Card */}
          <div className="bg-slate-50/90 rounded-2xl border border-slate-200/80 p-4 space-y-3.5 shadow-2xs">
            {/* Student Info */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Student Name
                </p>
                <p className="text-base sm:text-lg font-extrabold text-slate-900 truncate leading-snug">
                  {enrolment.studentName ?? "Unknown Student"}
                </p>
                {enrolment.studentEmail && (
                  <p className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                    {enrolment.studentEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="h-px bg-slate-200/70" />

            {/* Course Info */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4 text-amber-700" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Requested Course
                </p>
                <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug mt-0.5">
                  {enrolment.courseTitle ?? "Course not specified"}
                </p>
              </div>
            </div>
          </div>

          {/* Rejection Reason Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <span>Rejection Reason</span>
                <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
            </div>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={5}
              placeholder="e.g. Prerequisites not completed, batch capacity full, or please contact administrator…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-y min-h-[110px] leading-relaxed transition-all"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(reason)}
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-rose-600/25 active:scale-95 cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Confirm Reject</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentRejectModal;
