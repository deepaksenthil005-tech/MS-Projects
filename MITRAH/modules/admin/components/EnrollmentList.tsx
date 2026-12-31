"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Trash2,
  Ban,
  MoreHorizontal,
  GraduationCap,
  UserRoundPlus,
  RotateCcw,
  MapPin,
} from "lucide-react";
import { EnrolmentDto } from "@/types/enrolment";
import { DeliveryModeEnum } from "@/types/mode";
import { type AdminStatus as Status } from "@/constants/admin";
import { STATUS_CONFIG } from "./EnrollmentFilters";
import Tooltip from "@/components/ui/Tooltip";
import Dropdown from "@/components/ui/Dropdown";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "./../../../../public/animations/empty.json";

const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-teal-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-sky-500",
  "bg-pink-500",
  "bg-emerald-500",
  "bg-orange-500",
];

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function normalizeStatus(status: string): Status {
  const lower = status?.toLowerCase() as Status;
  if (
    lower === "pending" ||
    lower === "approved" ||
    lower === "rejected" ||
    lower === "cancelled" ||
    lower === "completed"
  ) {
    return lower;
  }
  return "pending";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface ReasonBoxProps {
  reason: string;
  title: string;
}

const ReasonBox: React.FC<ReasonBoxProps> = ({ reason, title }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = reason.length > 120;

  return (
    <div className="col-span-2 sm:col-span-4 bg-rose-50/60 border border-rose-100 rounded-xl p-3 sm:p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-rose-500 font-semibold uppercase tracking-wider">
          {title}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer select-none underline-offset-2 hover:underline shrink-0"
          >
            {isExpanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>
      <p
        className={`text-slate-800 mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap ${
          !isExpanded && isLong ? "line-clamp-2" : ""
        }`}
      >
        {reason}
      </p>
    </div>
  );
};

export interface EnrollmentListProps {
  enrollments: EnrolmentDto[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onApprove: (enroll: EnrolmentDto) => void;
  onReject: (enroll: EnrolmentDto) => void;
  onCancel: (enroll: EnrolmentDto) => void;
  onComplete: (enroll: EnrolmentDto) => void;
  onDelete: (enroll: EnrolmentDto) => void;
  onAssignToBatch?: (enroll: EnrolmentDto) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  approvingId: string | null;
  isUpdating: boolean;
  isDeleting: boolean;
}

export const EnrollmentList: React.FC<EnrollmentListProps> = ({
  enrollments,
  isLoading,
  isFetching,
  isError,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onApprove,
  onReject,
  onCancel,
  onComplete,
  onDelete,
  onAssignToBatch,
  hasActiveFilters = false,
  onResetFilters,
  approvingId,
  isUpdating,
  isDeleting,
}) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const pageStart = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const pageEnd = Math.min(currentPage * pageSize, totalCount);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <p className="font-medium">Loading enrollments…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center space-y-3">
        <p className="text-rose-600 font-semibold text-sm">
          Failed to load enrollments. Please try again.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center">
          <LottieAnimation animationData={emptyAnimation} />

          <p className="text-sm font-medium text-slate-500 mt-2">
            No enrollment requests match your filter criteria.
          </p>
          {hasActiveFilters && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="w-full space-y-3">
          {/* Column Header (Desktop only) */}
          <div className="hidden lg:grid lg:grid-cols-[minmax(190px,1.4fr)_minmax(170px,1.4fr)_minmax(120px,1fr)_108px_118px_112px] lg:items-center lg:gap-3 xl:gap-4 lg:px-4 xl:px-5 py-1 border border-transparent text-[11px] font-bold uppercase tracking-wider text-slate-400 select-none">
            <div>Student</div>
            <div>Course</div>
            <div>Location</div>
            <div>Requested</div>
            <div>Status</div>
            <div className="text-right pr-1">Actions</div>
          </div>

          {/* Enrollment Rows */}
          {enrollments.map((enroll, idx) => {
            const hasBatch =
              !!enroll?.batchId || !!enroll.batchCode || !!enroll.batchName;
            const status = normalizeStatus(enroll.status);
            const isApproved = status === "approved";
            const isCancelled = status === "cancelled";
            const isCompleted = status === "completed";
            const isPending = status === "pending";

            const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
            const StatusIcon = cfg.icon;
            const isOpen = expanded === enroll.enrolmentId;
            const avatarColor = getAvatarColor(enroll.enrolmentId);
            const initials = getInitials(enroll.studentName);
            const isApprovingThis = approvingId === enroll.enrolmentId;
            const isBusy = isApprovingThis || isUpdating || isDeleting;

            return (
              <div
                key={enroll.enrolmentId}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm transition hover:border-slate-300 relative"
              >
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 p-4 sm:p-5 lg:grid-cols-[minmax(190px,1.4fr)_minmax(170px,1.4fr)_minmax(120px,1fr)_108px_118px_112px] lg:gap-3 xl:gap-4 lg:px-4 xl:px-5 lg:py-3.5 xl:py-4">
                  {/* 1. Student avatar + info */}
                  <div className="col-start-1 row-start-1 lg:col-auto lg:row-auto flex items-center gap-3 sm:gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full ${avatarColor} flex items-center justify-center text-white text-xs sm:text-sm font-bold shrink-0 shadow-xs`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Tooltip content={enroll.studentName ?? ""}>
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {enroll.studentName ?? "—"}
                        </p>
                      </Tooltip>
                      <Tooltip content={enroll.studentEmail ?? ""}>
                        <p className="text-xs text-slate-400 truncate">
                          {enroll.studentEmail ?? "—"}
                        </p>
                      </Tooltip>
                    </div>
                  </div>

                  {/* 2. Course & Mode */}
                  <div className="col-span-2 row-start-2 lg:col-auto lg:row-auto min-w-0 py-0.5 lg:py-0 space-y-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-500 shrink-0 lg:hidden" />
                      <Tooltip content={enroll.courseTitle ?? ""}>
                        <p className="text-xs sm:text-sm text-slate-700 font-medium truncate">
                          {enroll.courseTitle ?? "—"}
                        </p>
                      </Tooltip>
                      {enroll.mode && (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold shrink-0 ${
                            enroll.mode === DeliveryModeEnum.Offline
                              ? "border-emerald-200/80 bg-emerald-50/60 text-emerald-700"
                              : "border-sky-200/80 bg-sky-50/60 text-sky-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              enroll.mode === DeliveryModeEnum.Offline
                                ? "bg-emerald-500"
                                : "bg-sky-500"
                            }`}
                          />
                          {enroll.mode}
                        </span>
                      )}
                    </div>
                    {enroll.locationName && (
                      <div className="lg:hidden">
                        <Tooltip content={enroll.locationName}>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium max-w-[180px]">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">
                              {enroll.locationName}
                            </span>
                          </span>
                        </Tooltip>
                      </div>
                    )}
                  </div>

                  {/* 3. Location (Desktop column) */}
                  <div className="hidden lg:flex items-center min-w-0">
                    {enroll.locationName ? (
                      <Tooltip content={enroll.locationName}>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {enroll.locationName}
                          </span>
                        </span>
                      </Tooltip>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </div>

                  {/* 5. Requested Date */}
                  <div className="col-start-2 row-start-3 lg:col-auto lg:row-auto flex items-center justify-end lg:justify-start">
                    <p className="text-xs text-slate-500 whitespace-nowrap">
                      <span className="text-slate-400 font-normal lg:hidden">
                        Requested:{" "}
                      </span>
                      {formatDate(enroll.requestedAt)}
                    </p>
                  </div>

                  {/* 6. Status chip */}
                  <div className="col-start-1 row-start-3 lg:col-auto lg:row-auto flex items-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.chip}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  </div>

                  {/* 7. Uniform Actions (Assign Batch, Dropdown & Expand) */}
                  <div className="col-start-2 row-start-1 lg:col-auto lg:row-auto flex items-center justify-end gap-1.5 relative">
                    {(isApproved || isPending) && onAssignToBatch && (
                      <Tooltip
                        content={
                          hasBatch
                            ? `This student is already assigned to a ${enroll.batchName} batch`
                            : isPending
                              ? "Approve enrollment to assign to a batch"
                              : "Assign to Batch"
                        }
                      >
                        <span className="inline-flex">
                          {!hasBatch && (
                            <button
                              type="button"
                              onClick={() => onAssignToBatch(enroll)}
                              disabled={isPending || isBusy}
                              className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center shadow-2xs ${
                                isPending
                                  ? "border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed"
                                  : "border-indigo-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-indigo-600 cursor-pointer disabled:opacity-50"
                              }`}
                              aria-label="Assign to Batch"
                            >
                              <UserRoundPlus className="w-5 h-5 stroke-[2.2]" />
                            </button>
                          )}
                          {hasBatch && (
                            <span className="w-8 h-8 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 inline-flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5" />
                            </span>
                          )}
                        </span>
                      </Tooltip>
                    )}
                    <Dropdown
                      align="right"
                      direction="auto"
                      disabled={isBusy}
                      menuClassName="!min-w-[185px] !rounded-2xl !p-1.5 shadow-2xl border-slate-200/90 z-50"
                      trigger={(isOpen) => (
                        <Tooltip content="Actions">
                          <div
                            className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center cursor-pointer select-none ${
                              isOpen
                                ? "border-indigo-300 bg-indigo-50/70 text-indigo-600 shadow-2xs"
                                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 shadow-2xs"
                            } ${isBusy ? "opacity-60 cursor-not-allowed" : ""}`}
                            aria-label="Actions"
                          >
                            {isApprovingThis ? (
                              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                            ) : (
                              <MoreHorizontal className="w-4 h-4" />
                            )}
                          </div>
                        </Tooltip>
                      )}
                    >
                      {(close) => (
                        <div className="space-y-0.5">
                          {/* Approve (if not approved and not completed) */}
                          {!isApproved && !isCompleted && (
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onApprove(enroll);
                              }}
                              disabled={isBusy}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer text-left"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Approve Enrollment</span>
                            </button>
                          )}

                          {/* Assign to Batch (if approved) */}
                          {isApproved && !hasBatch && onAssignToBatch && (
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onAssignToBatch(enroll);
                              }}
                              disabled={isBusy}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer text-left"
                            >
                              <UserRoundPlus className="w-4 h-4 text-indigo-600" />
                              <span>Assign to Batch</span>
                            </button>
                          )}

                          {/* Mark as Completed (if approved) */}
                          {isApproved && (
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onComplete(enroll);
                              }}
                              disabled={isBusy}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer text-left"
                            >
                              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                              <span>Mark as Completed</span>
                            </button>
                          )}

                          {/* Reject (if pending) */}
                          {isPending && (
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onReject(enroll);
                              }}
                              disabled={isBusy}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-500" />
                              <span>Reject Enrollment</span>
                            </button>
                          )}

                          {/* Cancel Course (if not already cancelled) */}
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                onCancel(enroll);
                              }}
                              disabled={isBusy}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer text-left"
                            >
                              <Ban className="w-3.5 h-3.5 text-amber-600" />
                              <span>Cancel Course</span>
                            </button>
                          )}

                          <div className="my-1 border-t border-slate-100" />

                          {/* Delete Course */}
                          <button
                            type="button"
                            onClick={() => {
                              close();
                              onDelete(enroll);
                            }}
                            disabled={isBusy}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer text-left"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            <span>Delete Course</span>
                          </button>
                        </div>
                      )}
                    </Dropdown>

                    {/* Expand toggle */}
                    <Tooltip content="Toggle details">
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded(isOpen ? null : enroll.enrolmentId)
                        }
                        className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center cursor-pointer select-none ${
                          isOpen
                            ? "border-indigo-200 bg-indigo-50/60 text-indigo-600"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-700 shadow-2xs"
                        }`}
                        aria-label="Toggle details"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-indigo-600" : ""
                          }`}
                        />
                      </button>
                    </Tooltip>
                  </div>
                </div>

                {/* Expanded details */}
                {isOpen && (
                  <div className="border-t border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 bg-slate-50/70 rounded-b-2xl grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
                    <div>
                      <p className="text-xs text-slate-400 font-medium">
                        Student
                      </p>
                      <Tooltip content={enroll.studentName ?? ""}>
                        <p className="text-slate-800 font-semibold mt-0.5 truncate text-xs sm:text-sm">
                          {enroll.studentName ?? "—"}
                        </p>
                      </Tooltip>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">
                        Course
                      </p>
                      <Tooltip content={enroll.courseTitle ?? ""}>
                        <p className="text-slate-800 mt-0.5 font-medium truncate text-xs sm:text-sm">
                          {enroll.courseTitle ?? "—"}
                        </p>
                      </Tooltip>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">
                        Status
                      </p>
                      <p className="text-slate-800 font-semibold mt-0.5 capitalize text-xs sm:text-sm">
                        {enroll.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">
                        Requested on
                      </p>
                      <p className="text-slate-800 mt-0.5 text-xs sm:text-sm">
                        {formatDate(enroll.requestedAt)}
                      </p>
                    </div>
                    {enroll.mode && (
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          Mode
                        </p>
                        <p className="text-slate-800 font-semibold mt-0.5 text-xs sm:text-sm">
                          {enroll.mode}
                        </p>
                      </div>
                    )}
                    {enroll.locationName && (
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          Location
                        </p>
                        <p className="text-slate-800 mt-0.5 text-xs sm:text-sm truncate">
                          {enroll.locationName}
                        </p>
                      </div>
                    )}
                    {enroll.reviewedAt && (
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          Reviewed on
                        </p>
                        <p className="text-slate-800 mt-0.5 text-xs sm:text-sm">
                          {formatDate(enroll.reviewedAt)}
                        </p>
                      </div>
                    )}
                    {enroll.reviewedByName && (
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          Reviewed by
                        </p>
                        <p className="text-slate-800 mt-0.5 text-xs sm:text-sm">
                          {enroll.reviewedByName}
                        </p>
                      </div>
                    )}
                    {enroll.rejectionReason && (
                      <ReasonBox
                        reason={enroll.rejectionReason}
                        title={
                          enroll.status?.toLowerCase() === "rejected"
                            ? "Rejection Reason"
                            : "Cancellation Reason"
                        }
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalCount > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
          {/* Result count */}
          <p className="text-xs text-slate-500 font-medium text-center sm:text-left">
            Showing{" "}
            <span className="font-bold text-slate-700">{pageStart}</span>
            {" – "}
            <span className="font-bold text-slate-700">{pageEnd}</span>
            {" of "}
            <span className="font-bold text-slate-700">{totalCount}</span>{" "}
            enrollments
          </p>

          {/* Page Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
            <Tooltip content="Previous page">
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1 || isFetching}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </Tooltip>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1,
              )
              .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                  acc.push("…");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "…" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-xs text-slate-400 select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onPageChange(item as number)}
                    disabled={isFetching}
                    className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
                      currentPage === item
                        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                        : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

            <Tooltip content="Next page">
              <button
                type="button"
                onClick={() =>
                  onPageChange(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages || isFetching}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnrollmentList;
