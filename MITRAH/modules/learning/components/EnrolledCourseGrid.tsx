"use client";

import React from "react";
import { useRouter } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "./../../../../public/animations/No History.json";
import {
  ArrowRight,
  Ban,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Hourglass,
  Info,
  XCircle,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import EnrolledCourseCard, {
  formatDate,
  getMonogram,
  GRADIENTS,
  hashIndex,
} from "./EnrolledCourseCard";
import { EnrolmentDto } from "../types";

export interface EnrolledCourseGridProps {
  enrolments: EnrolmentDto[];
  onStartLearning: (enrolment: EnrolmentDto) => void;
  onViewDetails?: (enrolment: EnrolmentDto) => void;
  onResetFilters?: () => void;
  onClearSearch?: () => void;
  isFiltered?: boolean;
  isLoading?: boolean;
  searchQuery?: string;
  viewMode?: "grid" | "list";
}

function SkeletonCard() {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden animate-pulse flex flex-col">
      {/* Banner */}
      <div className="h-28 sm:h-32 bg-gradient-to-br from-slate-200 via-slate-200/90 to-slate-300/80 p-3.5 sm:p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="h-4 w-16 rounded-full bg-white/50" />
          <div className="h-4 w-20 rounded-full bg-white/50" />
        </div>
        <div className="h-7 w-12 rounded bg-white/40" />
      </div>

      {/* Body */}
      <div className="p-4 sm:p-4.5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-100" />
          <div className="h-3 w-1/3 rounded bg-slate-100 mt-2" />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="h-3 w-20 rounded bg-slate-100" />
          <div className="h-7 w-24 rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export const EnrolledCourseGrid: React.FC<EnrolledCourseGridProps> = ({
  enrolments,
  onStartLearning,
  onViewDetails,
  onResetFilters,
  onClearSearch,
  isFiltered = false,
  isLoading = false,
  searchQuery,
  viewMode = "grid",
}) => {
  const router = useRouter();

  if (isLoading && enrolments.length === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (enrolments.length === 0) {
    if (isFiltered) {
      const trimmedQuery = searchQuery?.trim();
      const hasSearch = Boolean(trimmedQuery);

      return (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={searchAnimation}
              width={240}
              height={240}
            />
          }
          title={
            hasSearch
              ? `No results found for "${trimmedQuery}"`
              : "No matching enrolments found"
          }
          description={
            hasSearch
              ? "We couldn't find any enrolments matching your search. Please check for typos or try clearing your search query."
              : "We couldn't find any enrolments matching your filter criteria. Try adjusting your filters or resetting to view all."
          }
          actionLabel={hasSearch ? "Clear search" : "Reset Filters"}
          onAction={hasSearch && onClearSearch ? onClearSearch : onResetFilters}
        />
      );
    }

    return (
      <EmptyState
        animation={
          <LottieAnimation
            animationData={searchAnimation}
            width={240}
            height={240}
          />
        }
        title="No courses enrolled yet"
        description="Browse our catalog and enrol in expert-led courses to start learning."
        actionLabel="Explore Catalog"
        onAction={() => router.push("/courses")}
      />
    );
  }

  if (viewMode === "list") {
    return (
      <div className="space-y-3">
        {enrolments.map((enrolment) => {
          const status = (enrolment.status || "").toLowerCase();
          const statusDetail =
            status === "approved"
              ? `Approved ${formatDate(enrolment.approvedAt)}${enrolment.approvedByName ? ` · ${enrolment.approvedByName}` : ""}`
              : status === "pending"
                ? "Awaiting admin review"
                : status === "rejected"
                  ? enrolment.rejectionReason || "Enrolment rejected"
                  : status === "cancelled"
                    ? enrolment.rejectionReason || "Enrolment cancelled"
                    : status === "completed"
                      ? "Course completed"
                      : "Status unknown";
          return (
            <article
              key={enrolment.enrolmentId}
              className="group bg-white rounded-2xl border border-slate-200/80 p-4 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[96px]"
            >
              {/* Left: Monogram graphic & Main Info */}
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <Tooltip content={`View ${enrolment.courseTitle || "course"}`}>
                  <div
                    onClick={() => onViewDetails?.(enrolment)}
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${GRADIENTS[hashIndex(enrolment.courseId, GRADIENTS.length)]} text-white font-black text-xl flex items-center justify-center shrink-0 cursor-pointer shadow-sm group-hover:scale-105 transition-transform`}
                    aria-hidden="true"
                  >
                    {getMonogram(enrolment.courseTitle || "?")}
                  </div>
                </Tooltip>

                <div className="min-w-0 flex-1">
                  {/* Row 1: Badges */}
                  <div className="flex items-center gap-2 mb-1 overflow-hidden flex-nowrap">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 border-indigo-200/60 bg-indigo-50 text-indigo-700">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span>Course</span>
                    </span>
                    <Tooltip content={statusDetail}>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 capitalize ${
                          status === "approved"
                            ? "border-emerald-200/60 bg-emerald-50 text-emerald-700"
                            : status === "pending"
                              ? "border-amber-200/60 bg-amber-50 text-amber-700"
                              : status === "rejected"
                                ? "border-rose-200/60 bg-rose-50 text-rose-700"
                                : status === "completed"
                                  ? "border-purple-200/60 bg-purple-50 text-purple-700"
                                  : "border-slate-200/60 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {status === "approved" && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        )}
                        {status === "pending" && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block shrink-0" />
                        )}
                        {status === "rejected" && (
                          <XCircle className="w-3 h-3 text-rose-600 shrink-0" />
                        )}
                        {status === "completed" && (
                          <GraduationCap className="w-3 h-3 text-purple-600 shrink-0" />
                        )}
                        {status === "cancelled" && (
                          <Ban className="w-3 h-3 text-slate-500 shrink-0" />
                        )}
                        <span>{enrolment.status || "Unknown"}</span>
                      </span>
                    </Tooltip>
                  </div>

                  {/* Row 2: Title */}
                  <Tooltip content={enrolment.courseTitle || "Untitled course"}>
                    <h3
                      className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer truncate"
                      onClick={() => onViewDetails?.(enrolment)}
                    >
                      {enrolment.courseTitle || "Untitled course"}
                    </h3>
                  </Tooltip>

                  {/* Row 3: Meta */}
                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium mt-1 truncate">
                    <span className="flex items-center gap-1 shrink-0 text-slate-400">
                      <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{formatDate(enrolment.requestedAt)}</span>
                    </span>
                    {status !== "pending" && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-400 truncate">
                          {statusDetail}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                {status === "approved" ? (
                  <Tooltip content="Start learning this course">
                    <button
                      type="button"
                      onClick={() => onStartLearning(enrolment)}
                      className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Start Learning</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </Tooltip>
                ) : status === "pending" ? (
                  <Tooltip content="Enrolment pending administrator approval">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(enrolment)}
                      className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition cursor-pointer shrink-0"
                    >
                      <Hourglass className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Awaiting Approval</span>
                    </button>
                  </Tooltip>
                ) : status === "completed" ? (
                  <Tooltip content="Review completed course">
                    <button
                      type="button"
                      onClick={() => onStartLearning(enrolment)}
                      className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 hover:bg-purple-100 text-xs font-bold transition cursor-pointer shrink-0"
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>Review Course</span>
                    </button>
                  </Tooltip>
                ) : (
                  <Tooltip content="View enrolment details">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(enrolment)}
                      className="h-9 min-w-[140px] sm:w-36 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition cursor-pointer shrink-0"
                    >
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>View details</span>
                    </button>
                  </Tooltip>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-5">
      {enrolments.map((enrolment, idx) => (
        <EnrolledCourseCard
          key={enrolment.enrolmentId}
          enrolment={enrolment}
          index={idx}
          onStartLearning={onStartLearning}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
};

export default EnrolledCourseGrid;
