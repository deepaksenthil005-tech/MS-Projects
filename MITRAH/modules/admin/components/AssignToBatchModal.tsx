"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Armchair,
  Calendar,
  Check,
  Layers,
  Loader2,
  MapPin,
  Search,
  UserPlus,
  Video,
  X,
} from "lucide-react";
import { useAssignStudentToBatch, useBatches } from "@/hooks/useBatches";
import { useEnrolmentById } from "@/hooks/useMyEnrolments";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { showToast } from "@/utils/toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Pagination from "@/components/ui/Pagination";
import type { BatchResponseDto } from "@/types/batch";
import type { EnrolmentDto } from "@/types/enrolment";

const PAGE_SIZE = 6;

export interface AssignToBatchModalProps {
  enrolmentId?: string | null;
  enrolment?: EnrolmentDto | null;
  onClose: () => void;
  onAssigned?: (batch: BatchResponseDto) => void;
  justApproved?: boolean;
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isBatchFull(batch: BatchResponseDto): boolean {
  return (
    batch.hasSeatingAllocation &&
    batch.availableSeatsCount != null &&
    batch.availableSeatsCount <= 0
  );
}

export const AssignToBatchModal: React.FC<AssignToBatchModalProps> = ({
  enrolmentId,
  enrolment: initialEnrolment = null,
  onClose,
  onAssigned,
  justApproved = false,
}) => {
  const resolvedId = enrolmentId || initialEnrolment?.enrolmentId || "";
  const isOpen = Boolean(resolvedId);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [selectedBatch, setSelectedBatch] = useState<BatchResponseDto | null>(
    null,
  );

  const { data: fetchedEnrolmentRes, isLoading: isLoadingEnrolment } =
    useEnrolmentById(resolvedId, {
      enabled: Boolean(resolvedId) && !initialEnrolment,
    });

  const enrolment = initialEnrolment ?? fetchedEnrolmentRes?.data ?? null;

  const {
    data: batchesRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useBatches(
    {
      courseId: enrolment?.courseId,
      mode: enrolment?.mode || undefined,
      locationId: enrolment?.locationId ?? undefined,
      isActive: true,
      search: debouncedSearch.trim() || undefined,
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      sortCol: "startDate",
      sortDir: "asc",
    },
    { enabled: isOpen && Boolean(enrolment?.courseId) },
  );

  const assignMutation = useAssignStudentToBatch();

  const batches = useMemo(
    () => batchesRes?.data?.items ?? [],
    [batchesRes],
  );
  const totalCount = batchesRes?.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleClose = () => {
    if (assignMutation.isPending) return;
    setSearch("");
    setPage(1);
    setSelectedBatch(null);
    onClose();
  };

  const handleAssign = async () => {
    if (!enrolment || !selectedBatch || isBatchFull(selectedBatch)) return;
    try {
      await assignMutation.mutateAsync({
        batchId: selectedBatch.id,
        payload: {
          students: [
            {
              studentId: enrolment.studentId,
              enrolmentId: enrolment.enrolmentId,
            },
          ],
        },
      });
      showToast.success(
        `${enrolment.studentName || "Student"} assigned to ${selectedBatch.batchName}.`,
      );
      onAssigned?.(selectedBatch);
      setSearch("");
      setPage(1);
      setSelectedBatch(null);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to assign student to batch.";
      showToast.error(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={justApproved ? "Enrollment Approved — Assign to Batch" : "Assign Student to Batch"}
      subtitle={
        enrolment
          ? `${enrolment.studentName || "Student"} • ${enrolment.courseTitle || "Course"}`
          : undefined
      }
      maxWidth="xl"
    >
      <div className="p-4 sm:p-6 space-y-4">
        {justApproved && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Enrollment approved! Pick an active batch below to assign{" "}
              <strong className="font-semibold">
                {enrolment?.studentName || "this student"}
              </strong>{" "}
              right away, or skip for later.
            </span>
          </div>
        )}

        {/* Search batches */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search active batches for this course..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear batch search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Batches list */}
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {isLoadingEnrolment || isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
              <span>Loading batches for this course...</span>
            </div>
          ) : isError ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs font-medium text-rose-600">
                Could not load batches.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : batches.length === 0 ? (
            <div className="py-8 px-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 text-center space-y-2">
              <Layers className="w-6 h-6 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                No active batches found
              </p>
              <p className="text-xs text-slate-500">
                {search.trim()
                  ? "Try clearing your search filter."
                  : "Create an active batch for this course before assigning students."}
              </p>
              {!search.trim() && (
                <Link
                  href="/admin/batches"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 pt-1"
                >
                  Go to Batches →
                </Link>
              )}
            </div>
          ) : (
            batches.map((batch) => {
              const full = isBatchFull(batch);
              const isSelected = selectedBatch?.id === batch.id;
              const loc = batch.locationName || batch.location;

              return (
                <button
                  key={batch.id}
                  type="button"
                  disabled={full || assignMutation.isPending}
                  onClick={() => setSelectedBatch(batch)}
                  className={`w-full text-left rounded-xl border p-3.5 transition flex items-start justify-between gap-3 ${
                    full
                      ? "border-slate-200 bg-slate-50/80 opacity-60 cursor-not-allowed"
                      : isSelected
                        ? "border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20 cursor-pointer"
                        : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/60 cursor-pointer"
                  }`}
                >
                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {batch.batchName}
                      </span>
                      {batch.batchCode && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                          {batch.batchCode}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                        {batch.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-slate-400" />
                        {batch.mode}
                      </span>
                      {loc && (
                        <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{loc}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(batch.startDate)}
                        {batch.endDate ? ` – ${formatDate(batch.endDate)}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1.5">
                    {batch.hasSeatingAllocation &&
                    batch.availableSeatsCount != null ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          full
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        <Armchair className="w-3 h-3" />
                        {full ? "Full" : `${batch.availableSeatsCount} left`}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">
                        {batch.studentCount} enrolled
                      </span>
                    )}

                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Pagination */}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          isLoading={isFetching}
          onPageChange={setPage}
          itemLabel="batches"
          showPageNumbers
        />

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button
            variant="outline"
            size="md"
            onClick={handleClose}
            disabled={assignMutation.isPending}
          >
            {justApproved ? "Skip for now" : "Cancel"}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleAssign}
            disabled={!selectedBatch || isBatchFull(selectedBatch) || assignMutation.isPending}
            isLoading={assignMutation.isPending}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            Assign to Batch
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AssignToBatchModal;
