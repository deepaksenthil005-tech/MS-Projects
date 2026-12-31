"use client";

import React, { useMemo, useState } from "react";
import { Loader2, Search, Trash2, UserPlus, Users, X } from "lucide-react";
import {
  useBatchStudents,
  useRemoveStudentFromBatch,
} from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import { showToast } from "@/utils/toast";
import type { BatchResponseDto } from "@/types/batch";
import type { RosterStudentItem } from "./BatchStudentsContent";
import BatchAssignStudentsPanel from "./BatchAssignStudentsPanel";

export interface BatchStudentsModalProps {
  batch: BatchResponseDto | null;
  onClose: () => void;
  readOnly?: boolean;
}

const PAGE_SIZE = 8;

export const BatchStudentsModal: React.FC<BatchStudentsModalProps> = ({
  batch,
  onClose,
  readOnly = false,
}) => {
  const isOpen = Boolean(batch);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [page, setPage] = useState(1);
  const [removingStudentId, setRemovingStudentId] = useState<string | null>(
    null,
  );

  const {
    data: studentsRes,
    isLoading,
    isFetching,
  } = useBatchStudents(
    batch?.id ?? "",
    {
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
    },
    { enabled: isOpen },
  );

  const removeMutation = useRemoveStudentFromBatch();

  const totalCount = studentsRes?.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const assignedStudents: RosterStudentItem[] = useMemo(() => {
    return studentsRes?.data?.items ?? [];
  }, [studentsRes]);

  const handleRemove = async (studentId: string, studentName: string) => {
    if (!batch) return;
    setRemovingStudentId(studentId);
    try {
      await removeMutation.mutateAsync({
        batchId: batch.id,
        studentId,
      });
      showToast.success(`${studentName || "Student"} removed from batch.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to remove student.";
      showToast.error(msg);
    } finally {
      setRemovingStudentId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={batch ? `Batch Roster — ${batch.batchName}` : "Batch Roster"}
      subtitle={
        batch
          ? `${batch.courseTitle} • ${totalCount} assigned student${totalCount === 1 ? "" : "s"}`
          : undefined
      }
      maxWidth="2xl"
    >
      <div className="p-4 sm:p-6 pb-8 sm:pb-10 space-y-5">
        {!readOnly && batch && (
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
              <span>Assign Approved Students</span>
            </p>
            <BatchAssignStudentsPanel batch={batch} variant="inline" />
          </div>
        )}

        {/* Search Roster */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              readOnly
                ? "Search students by name, ID, email, or phone..."
                : "Search assigned students by name or email..."
            }
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear roster search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Student List */}
        {isLoading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <p className="text-xs font-medium">Loading batch students...</p>
          </div>
        ) : assignedStudents.length === 0 ? (
          <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              No students in this batch yet
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {readOnly
                ? search
                  ? "No students match your search query."
                  : "No students have been assigned to this batch yet."
                : "Assign approved students for this course above."}
            </p>
          </div>
        ) : (
          <div
            className={`divide-y divide-slate-100 rounded-2xl border border-slate-200/90 overflow-hidden transition-opacity ${
              isFetching ? "opacity-75" : "opacity-100"
            }`}
          >
            {assignedStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/70 transition"
              >
                <div className="min-w-0">
                  <Tooltip content={student.studentName}>
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {student.studentName}
                    </p>
                  </Tooltip>
                  <Tooltip content={student.studentEmail}>
                    <p className="text-xs text-slate-500 truncate">
                      {student.studentEmail}
                    </p>
                  </Tooltip>
                </div>
                {!readOnly && (
                  <Tooltip content="Remove from batch">
                    <button
                      type="button"
                      disabled={removingStudentId === student.studentId}
                      onClick={() =>
                        handleRemove(student.studentId, student.studentName)
                      }
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50 shrink-0"
                      aria-label={`Remove ${student.studentName}`}
                    >
                      {removingStudentId === student.studentId ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </Tooltip>
                )}
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          isLoading={isFetching}
          onPageChange={setPage}
          itemLabel="students"
          variant="numbered"
          showPageNumbers
        />
      </div>
    </Modal>
  );
};

export default BatchStudentsModal;
