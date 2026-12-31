"use client";

import React, { useMemo, useState } from "react";
import { Check, Info, Loader2, Search, UserPlus, X } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useAssignStudentToBatch } from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { enrolmentService } from "@/services/enrolments";
import { showToast } from "@/utils/toast";
import Button from "@/components/ui/Button";
import type { BatchResponseDto } from "@/types/batch";
import { DeliveryModeEnum } from "@/types/mode";
import { ENROLMENT_STATUS_ID, type EnrolmentDto } from "@/types/enrolment";

export interface BatchAssignStudentsPanelProps {
  batch: BatchResponseDto;
  /** Visual layout variant: card (BatchDetailPage) or inline (BatchStudentsModal). */
  variant?: "card" | "inline";
  onAssigned?: () => void;
}

interface SelectedStudentItem {
  studentId: string;
  enrolmentId: string;
  studentName?: string | null;
  studentEmail?: string | null;
}

export const BatchAssignStudentsPanel: React.FC<
  BatchAssignStudentsPanelProps
> = ({ batch, variant = "card", onAssigned }) => {
  const [selectedStudents, setSelectedStudents] = useState<
    SelectedStudentItem[]
  >([]);
  const [enrolmentSearch, setEnrolmentSearch] = useState("");
  const debouncedEnrolmentSearch = useDebouncedValue(enrolmentSearch, 300);

  const assignMutation = useAssignStudentToBatch();
  const isHybrid = batch.mode === DeliveryModeEnum.Hybrid;

  const {
    data: infiniteEnrolmentsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingEnrolments,
  } = useInfiniteQuery({
    queryKey: [
      "enrolments",
      "for-batch-assign",
      "infinite",
      batch.id,
      batch.courseId,
      batch.mode,
      batch.locationId,
      debouncedEnrolmentSearch.trim(),
    ],
    queryFn: ({ pageParam = 0 }) =>
      enrolmentService.getEnrolments({
        start: pageParam as number,
        length: 15,
        courseId: batch.courseId,
        mode: batch.mode || undefined,
        locationId: batch.locationId ?? undefined,
        excludeBatchId: batch.id,
        StatusId: ENROLMENT_STATUS_ID.Approved,
        search: debouncedEnrolmentSearch.trim() || undefined,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalCount ?? 0;
      const loaded = allPages.reduce(
        (acc, p) => acc + (p?.data?.items?.length ?? 0),
        0,
      );
      return loaded < total ? loaded : undefined;
    },
    enabled: Boolean(batch.courseId),
    retry: false,
  });

  const availableEnrolments = useMemo<EnrolmentDto[]>(
    () =>
      infiniteEnrolmentsData?.pages.flatMap((p) => p?.data?.items ?? []) ?? [],
    [infiniteEnrolmentsData],
  );

  const isLoadingAny = isLoadingEnrolments;
  const hasAnyNextPage = hasNextPage;
  const isFetchingAnyNextPage = isFetchingNextPage;

  const handleLoadMore = () => {
    fetchNextPage();
  };

  const totalWaitingCount =
    infiniteEnrolmentsData?.pages[0]?.data?.totalCount ??
    availableEnrolments.length;

  const selectedIds = useMemo(
    () => new Set(selectedStudents.map((s) => s.enrolmentId)),
    [selectedStudents],
  );

  const seatLimit =
    batch.hasSeatingAllocation && batch.availableSeatsCount != null
      ? batch.availableSeatsCount
      : null;

  const isAtSeatLimit =
    seatLimit !== null && selectedStudents.length >= seatLimit;

  const handleToggleStudent = (enrolment: EnrolmentDto) => {
    const exists = selectedIds.has(enrolment.enrolmentId);
    if (exists) {
      setSelectedStudents((prev) =>
        prev.filter((s) => s.enrolmentId !== enrolment.enrolmentId),
      );
      return;
    }
    if (seatLimit !== null && selectedStudents.length >= seatLimit) {
      showToast.error(
        `Only ${seatLimit} seat${seatLimit === 1 ? "" : "s"} remaining in this batch.`,
      );
      return;
    }
    setSelectedStudents((prev) => [
      ...prev,
      {
        studentId: enrolment.studentId,
        enrolmentId: enrolment.enrolmentId,
        studentName: enrolment.studentName,
        studentEmail: enrolment.studentEmail,
      },
    ]);
  };

  const handleSelectAllLoaded = () => {
    const remainingCapacity =
      seatLimit !== null
        ? Math.max(0, seatLimit - selectedStudents.length)
        : availableEnrolments.length;
    if (remainingCapacity === 0) return;

    const toAdd = availableEnrolments
      .filter((e) => !selectedIds.has(e.enrolmentId))
      .slice(0, remainingCapacity)
      .map((e) => ({
        studentId: e.studentId,
        enrolmentId: e.enrolmentId,
        studentName: e.studentName,
        studentEmail: e.studentEmail,
      }));

    if (toAdd.length > 0) {
      setSelectedStudents((prev) => [...prev, ...toAdd]);
    }
  };

  const handleAssign = async () => {
    if (selectedStudents.length === 0) return;
    if (seatLimit !== null && selectedStudents.length > seatLimit) {
      showToast.error(
        `Only ${seatLimit} seat${seatLimit === 1 ? "" : "s"} remaining in this batch.`,
      );
      return;
    }

    try {
      await assignMutation.mutateAsync({
        batchId: batch.id,
        payload: {
          students: selectedStudents.map((s) => ({
            studentId: s.studentId,
            enrolmentId: s.enrolmentId,
          })),
        },
      });
      const count = selectedStudents.length;
      showToast.success(
        count === 1
          ? `${selectedStudents[0].studentName || "Student"} assigned to ${batch.batchName}.`
          : `${count} students assigned to ${batch.batchName}.`,
      );
      setSelectedStudents([]);
      onAssigned?.();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to assign students.";
      showToast.error(msg);
    }
  };

  const isInline = variant === "inline";

  return (
    <div className={isInline ? "space-y-3" : "p-5 space-y-3.5"}>
      {/* Hybrid mode info banner */}
      {isHybrid && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] text-emerald-700 font-medium">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            Showing approved students enrolled in <strong>Hybrid</strong> mode
            for this course and location.
          </span>
        </div>
      )}

      {/* Search + quick select bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={enrolmentSearch}
            onChange={(e) => setEnrolmentSearch(e.target.value)}
            disabled={assignMutation.isPending}
            placeholder="Search unassigned approved students..."
            className={`w-full pl-8 pr-8 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
              isInline ? "bg-white" : "bg-slate-50/70 focus:bg-white"
            }`}
          />
          {enrolmentSearch && (
            <button
              type="button"
              onClick={() => setEnrolmentSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear student search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {availableEnrolments.length > 0 && (
          <div className="flex items-center gap-2 shrink-0 text-[11px] font-semibold">
            <button
              type="button"
              onClick={handleSelectAllLoaded}
              disabled={assignMutation.isPending || isAtSeatLimit}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {seatLimit !== null ? `Select up to ${seatLimit}` : "Select all"}
            </button>
            {selectedStudents.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedStudents([])}
                disabled={assignMutation.isPending}
                className="px-2 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                Clear ({selectedStudents.length})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Waiting count summary */}
      {!isLoadingAny && (
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>
            {totalWaitingCount === 0
              ? "No unassigned approved students waiting"
              : `${totalWaitingCount} approved student${totalWaitingCount === 1 ? "" : "s"} available`}
          </span>
          {selectedStudents.length > 0 && (
            <span className="font-semibold text-indigo-600">
              {selectedStudents.length} selected
            </span>
          )}
        </div>
      )}

      {/* Multi-select checklist */}
      <div
        className={`rounded-xl border border-slate-200/90 bg-white divide-y divide-slate-100 overflow-y-auto ${
          isInline ? "max-h-44" : "max-h-64"
        }`}
      >
        {isLoadingAny ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            <span>Loading approved students...</span>
          </div>
        ) : availableEnrolments.length === 0 ? (
          <div className="py-6 px-4 text-center text-xs text-slate-400">
            {enrolmentSearch.trim()
              ? "No matching unassigned students found."
              : "All matching approved students are already assigned."}
          </div>
        ) : (
          <>
            {availableEnrolments.map((enrolment) => {
              const checked = selectedIds.has(enrolment.enrolmentId);
              const disabled =
                assignMutation.isPending || (!checked && isAtSeatLimit);

              return (
                <button
                  key={enrolment.enrolmentId}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggleStudent(enrolment)}
                  className={`w-full px-3 py-2.5 flex items-center gap-3 text-left transition ${
                    checked
                      ? "bg-indigo-50/70"
                      : disabled
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-slate-50 cursor-pointer"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                      checked
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {enrolment.studentName || enrolment.studentId}
                    </p>
                    {enrolment.studentEmail && (
                      <p className="text-[11px] text-slate-400 truncate">
                        {enrolment.studentEmail}
                      </p>
                    )}
                    {isHybrid && enrolment.mode && (
                      <p className="text-[10px] text-slate-400 truncate">
                        {enrolment.mode} enrolment
                      </p>
                    )}
                  </div>
                </button>
              );
            })}

            {hasAnyNextPage && (
              <div className="p-2 text-center bg-slate-50/60">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isFetchingAnyNextPage}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {isFetchingAnyNextPage
                    ? "Loading more..."
                    : "Load more students"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Assign CTA */}
      <Button
        variant="primary"
        size="md"
        onClick={handleAssign}
        disabled={selectedStudents.length === 0 || assignMutation.isPending}
        isLoading={assignMutation.isPending}
        leftIcon={<UserPlus className="w-4 h-4" />}
        className="w-full"
      >
        {selectedStudents.length > 0
          ? `Assign ${selectedStudents.length} ${selectedStudents.length === 1 ? "Student" : "Students"}`
          : "Assign to Batch"}
      </Button>
    </div>
  );
};

export default BatchAssignStudentsPanel;
