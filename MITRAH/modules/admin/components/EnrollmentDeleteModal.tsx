"use client";

import React from "react";
import {
  X,
  Trash2,
  Loader2,
  User,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { EnrolmentDto } from "@/types/enrolment";
import CancelConfirmModal from "@/components/ui/CancelConfirmModal";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrollmentDeleteModalProps {
  enrolment: EnrolmentDto;
  mode?: "delete" | "cancel";
  onConfirm: (reason?: string) => void;
  onClose: () => void;
  isPending: boolean;
}

export const EnrollmentDeleteModal: React.FC<EnrollmentDeleteModalProps> = ({
  enrolment,
  mode = "delete",
  onConfirm,
  onClose,
  isPending,
}) => {
  const isCancel = mode === "cancel";

  const enrolmentDetailsCard = (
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
            {isCancel ? "Enrolled Course" : "Course"}
          </p>
          <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug mt-0.5">
            {enrolment.courseTitle ?? "Course not specified"}
          </p>
        </div>
      </div>
    </div>
  );

  if (isCancel) {
    return (
      <CancelConfirmModal
        key={enrolment.enrolmentId}
        isOpen
        onClose={onClose}
        onConfirm={(reason) => onConfirm(reason)}
        title="Cancel Course Enrollment"
        subtitle="Revoke or cancel this student's enrollment in the course."
        details={enrolmentDetailsCard}
        warningMessage="Cancelling this enrollment will revoke the student's active access to this course and its materials."
        reasonPlaceholder="e.g. Student requested cancellation, batch schedule conflict, or administrative decision…"
        cancelText="Keep Enrollment"
        confirmText="Confirm Cancellation"
        isLoading={isPending}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b flex items-start justify-between gap-3 bg-gradient-to-r from-rose-50 via-slate-50 to-white border-rose-100/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs bg-rose-100 text-rose-600">
              <Trash2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Delete Course Enrollment
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Permanently delete this course enrollment record.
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
          {enrolmentDetailsCard}

          {/* Warning Banner */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50/80 border border-rose-200/60 text-rose-800 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              <strong>Warning:</strong> This action cannot be undone. All records associated with this enrollment request will be permanently removed.
            </span>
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
              onClick={() => onConfirm()}
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-60 inline-flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 shadow-rose-600/25"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Confirm Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentDeleteModal;
