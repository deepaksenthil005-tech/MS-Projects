"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Layers,
  Loader2,
  UserCheck,
} from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { CourseSyllabusResponseDto } from "@/types/courseSyllabus";

export type SyllabusCompletionFilter = "all" | "completed" | "upcoming";

function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return "0 mins";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"}`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export interface CourseSyllabusTabProps {
  items: CourseSyllabusResponseDto[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  isFetching: boolean;
  isError?: boolean;
  search: string;
  statusFilter: SyllabusCompletionFilter;
  onStatusFilterChange: (status: SyllabusCompletionFilter) => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

const STATUS_PILLS: { value: SyllabusCompletionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
];

export const CourseSyllabusTab: React.FC<CourseSyllabusTabProps> = ({
  items,
  totalCount,
  totalPages,
  page,
  pageSize,
  isLoading,
  isFetching,
  isError = false,
  search,
  statusFilter,
  onStatusFilterChange,
  onClearFilters,
  onPageChange,
  onRetry,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandableIds = items
    .filter(
      (i) =>
        Boolean(i.description) || (i.batchProgresses?.length ?? 0) > 0,
    )
    .map((i) => i.id);

  const allExpanded =
    expandableIds.length > 0 &&
    expandableIds.every((id) => expandedIds.has(id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(expandableIds));
    }
  };

  const hasFilters = Boolean(search.trim()) || statusFilter !== "all";

  return (
    <div className="space-y-4">
      {/* Filter Pills + Expand/Collapse Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.value;
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() => onStatusFilterChange(pill.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  active
                    ? pill.value === "completed"
                      ? "bg-emerald-600 text-white"
                      : "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-white/80"
                }`}
              >
                <span>{pill.label}</span>
                {active && (
                  <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold leading-none tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {expandableIds.length > 0 && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-12 shadow-xs flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading course syllabus...
          </p>
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load syllabus"
          description="There was a problem loading the syllabus for this course."
          onRetry={onRetry}
        />
      ) : items.length === 0 ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              width={180}
              height={180}
              loop
            />
          }
          title={
            hasFilters ? "No matching syllabus topics" : "Syllabus not added yet"
          }
          description={
            hasFilters
              ? "No syllabus topics match your current search or status filter."
              : "Your instructor hasn't published syllabus topics for this course yet."
          }
          actionLabel={hasFilters ? "Clear Filters" : undefined}
          onAction={hasFilters ? onClearFilters : undefined}
        />
      ) : (
        <div className="space-y-4">
          {/* Compact Accordion Timeline */}
          <div
            className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden divide-y divide-slate-200 transition-opacity ${
              isFetching ? "opacity-75" : "opacity-100"
            }`}
          >
            {items.map((item, idx) => {
              const stepNumber = String(item.sortOrder || idx + 1).padStart(
                2,
                "0",
              );
              const progresses = item.batchProgresses ?? [];
              const activeProgress =
                progresses.find((bp) => bp.isCompleted) ?? progresses[0];
              const isCompleted = Boolean(activeProgress?.isCompleted);
              const canExpand =
                Boolean(item.description) || progresses.length > 0;
              const isExpanded = expandedIds.has(item.id);

              return (
                <div
                  key={item.id}
                  className={`transition-colors ${
                    isCompleted ? "bg-emerald-50/15" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    disabled={!canExpand}
                    onClick={() => canExpand && toggleExpand(item.id)}
                    aria-expanded={canExpand ? isExpanded : undefined}
                    className={`w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left transition ${
                      canExpand
                        ? "hover:bg-slate-50/80 cursor-pointer"
                        : "cursor-default"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold border shrink-0 ${
                          isCompleted
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-indigo-50 border-indigo-100 text-indigo-700"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          stepNumber
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 text-[11px] font-bold shrink-0">
                            Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold shrink-0">
                            Upcoming
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatDuration(item.durationMinutes)}
                      </span>
                      {canExpand && (
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-indigo-600" : ""
                          }`}
                        />
                      )}
                    </div>
                  </button>

                  {canExpand && isExpanded && (
                    <div className="px-4 sm:px-5 pb-4 pl-15 sm:pl-16 space-y-2.5">
                      {item.description && (
                        <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 px-3.5 py-2.5 min-w-0 overflow-hidden">
                          <div className="flex items-start gap-2 min-w-0">
                            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <p className="flex-1 min-w-0 text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      )}

                      {activeProgress &&
                        (activeProgress.batchName ||
                          activeProgress.completedByMentorName) && (
                          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                            {activeProgress.batchName && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                                <Layers className="w-3 h-3 text-slate-400" />
                                {activeProgress.batchName}
                              </span>
                            )}
                            {activeProgress.completedByMentorName && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <UserCheck className="w-3.5 h-3.5" />
                                Covered by {activeProgress.completedByMentorName}
                              </span>
                            )}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-xs">
              <Pagination
                page={page}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                isLoading={isFetching}
                onPageChange={onPageChange}
                itemLabel="topics"
                variant="numbered"
                showPageNumbers
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseSyllabusTab;
