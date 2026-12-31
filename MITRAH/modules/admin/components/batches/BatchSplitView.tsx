"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  ChevronRight,
  ExternalLink,
  Loader2,
  MapPin,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  useBatchStudents,
  useRemoveStudentFromBatch,
} from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import Button from "@/components/ui/Button";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import searchAnimation from "../../../../../public/animations/No History.json";
import StudentAvatar, {
  getAvatarColor,
  getInitials,
} from "@/modules/admin/components/StudentAvatar";
import BatchAssignStudentsPanel from "@/modules/admin/components/batches/BatchAssignStudentsPanel";
import QuickAddStudentInput from "@/modules/admin/components/batches/QuickAddStudentInput";
import { showToast } from "@/utils/toast";
import type { BatchResponseDto, BatchStatusDto } from "@/types/batch";
import { DeliveryModeEnum } from "@/types/mode";

export interface BatchSplitViewProps {
  batches: BatchResponseDto[];
  statuses: BatchStatusDto[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (batch: BatchResponseDto, nextStatusId: number) => void;
  updatingStatusId?: string | null;
  onOpenEdit?: (batch: BatchResponseDto) => void;
  onOpenDelete?: (batch: BatchResponseDto) => void;
  onOpenDetail?: (batch: BatchResponseDto) => void;
  onOpenCreate?: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  readOnly?: boolean;
}

const ROSTER_PAGE_SIZE = 12;

function formatDateRange(start?: string | null, end?: string | null): string {
  if (!start) return "—";
  const fmt = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
}

function getStatusDotClass(statusName?: string): string {
  const s = (statusName ?? "").toLowerCase();
  if (s.includes("active")) return "bg-emerald-500";
  if (s.includes("upcoming")) return "bg-amber-500";
  if (s.includes("completed")) return "bg-slate-400";
  if (s.includes("cancel")) return "bg-rose-500";
  return "bg-indigo-500";
}

function getStatusBadgeClass(statusName?: string): string {
  const s = (statusName ?? "").toLowerCase();
  if (s.includes("active"))
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s.includes("upcoming"))
    return "bg-amber-50 text-amber-700 border-amber-200";
  if (s.includes("completed"))
    return "bg-slate-100 text-slate-700 border-slate-200";
  if (s.includes("cancel")) return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-indigo-50 text-indigo-700 border-indigo-200";
}

export const BatchSplitView: React.FC<BatchSplitViewProps> = ({
  batches,
  statuses,
  isLoading,
  isError,
  onRetry,
  totalCount,
  currentPage,
  pageSize,
  onPageChange,
  onStatusChange,
  updatingStatusId,
  onOpenEdit,
  onOpenDelete,
  onOpenDetail,
  onOpenCreate,
  hasActiveFilters,
  onResetFilters,
  readOnly = false,
}) => {
  const searchParams = useSearchParams();
  const urlBatchId = searchParams.get("batchId");

  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(
    urlBatchId,
  );
  const [isLeftPaneCollapsed, setIsLeftPaneCollapsed] = useState(false);
  const [rosterSearch, setRosterSearch] = useState("");
  const debouncedRosterSearch = useDebouncedValue(rosterSearch, 350);
  const [rosterPage, setRosterPage] = useState(1);
  const [removingStudentId, setRemovingStudentId] = useState<string | null>(
    null,
  );
  const [studentToRemove, setStudentToRemove] = useState<{
    studentId: string;
    studentName: string;
  } | null>(null);
  const [showAssignPanel, setShowAssignPanel] = useState(false);

  // Auto-select first batch when list changes and current selection is missing
  useEffect(() => {
    if (batches.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedBatchId(null);
      return;
    }
    if (urlBatchId && batches.some((b) => b.id === urlBatchId)) {
      if (selectedBatchId !== urlBatchId) {
        setSelectedBatchId(urlBatchId);
      }
      return;
    }
    if (!selectedBatchId || !batches.some((b) => b.id === selectedBatchId)) {
      setSelectedBatchId(batches[0].id);
      setRosterPage(1);
      setRosterSearch("");
    }
  }, [batches, selectedBatchId, urlBatchId]);

  const selectedBatch = useMemo(
    () => batches.find((b) => b.id === selectedBatchId) ?? null,
    [batches, selectedBatchId],
  );

  const {
    data: studentsRes,
    isLoading: isRosterLoading,
    isFetching: isRosterFetching,
  } = useBatchStudents(
    selectedBatch?.id ?? "",
    {
      start: (rosterPage - 1) * ROSTER_PAGE_SIZE,
      length: ROSTER_PAGE_SIZE,
      search: debouncedRosterSearch.trim() || undefined,
    },
    { enabled: Boolean(selectedBatch) },
  );

  const removeMutation = useRemoveStudentFromBatch();

  const statusOptions: DropdownOption<string>[] = useMemo(
    () => statuses.map((st) => ({ value: String(st.id), label: st.name })),
    [statuses],
  );

  const rosterStudents = useMemo(
    () => studentsRes?.data?.items ?? [],
    [studentsRes],
  );
  const rosterTotalCount = studentsRes?.data?.totalCount ?? 0;
  const rosterTotalPages = Math.max(
    1,
    Math.ceil(rosterTotalCount / ROSTER_PAGE_SIZE),
  );
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handleSelectBatch = (batchId: string) => {
    if (batchId === selectedBatchId) return;
    setSelectedBatchId(batchId);
    setRosterPage(1);
    setRosterSearch("");
    setShowAssignPanel(false);
    const params = new URLSearchParams(window.location.search);
    params.set("batchId", batchId);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params.toString()}`,
    );
  };

  const handleConfirmRemoveStudent = async () => {
    if (!selectedBatch || !studentToRemove) return;
    const { studentId, studentName } = studentToRemove;
    setRemovingStudentId(studentId);
    try {
      await removeMutation.mutateAsync({
        batchId: selectedBatch.id,
        studentId,
      });
      showToast.success(`${studentName || "Student"} removed from batch.`);
      setStudentToRemove(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to remove student.";
      showToast.error(msg);
    } finally {
      setRemovingStudentId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mb-3" />
        <p className="text-sm font-medium">Loading batches...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load batches"
        description="We couldn't fetch the batch list. Please try again."
        onRetry={onRetry}
      />
    );
  }

  if (batches.length === 0) {
    return (
      <EmptyState
        animation={
          <LottieAnimation
            animationData={hasActiveFilters ? searchAnimation : emptyAnimation}
            width={180}
            height={180}
            loop
          />
        }
        title={hasActiveFilters ? "No matching batches" : "No batches found"}
        description={
          hasActiveFilters
            ? "No batches match your current search or filter criteria."
            : readOnly
              ? "Admin-approved batches assigned to you will appear here."
              : "Create a batch to organize students and schedule classes."
        }
        actionLabel={
          hasActiveFilters
            ? "Clear Filters"
            : readOnly || !onOpenCreate
              ? undefined
              : "Create First Batch"
        }
        onAction={
          hasActiveFilters
            ? onResetFilters
            : readOnly
              ? undefined
              : onOpenCreate
        }
      />
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col lg:flex-row lg:h-[calc(100vh-290px)] lg:min-h-[520px]">
      {/* Left Pane (34% on lg, smoothly collapses to 0) */}
      <div
        className={`border-b lg:border-b-0 border-slate-200 flex flex-col min-h-0 bg-slate-50/40 transition-all duration-300 ease-in-out shrink-0 ${
          isLeftPaneCollapsed
            ? "lg:w-0 lg:opacity-0 lg:overflow-hidden lg:border-r-0"
            : "w-full lg:w-[34%] lg:opacity-100 lg:border-r"
        }`}
      >
        <div className="px-4 py-3 border-b border-slate-200/80 bg-white flex items-center justify-between shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Batches ({totalCount})
          </span>
          <Tooltip content="Collapse batch list">
            <button
              type="button"
              onClick={() => setIsLeftPaneCollapsed(true)}
              className="hidden lg:inline-flex p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
              aria-label="Collapse batch list"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[320px] lg:max-h-none">
          {batches.map((batch) => {
            const isSelected = batch.id === selectedBatchId;
            const enrolled = batch.studentCount ?? 0;
            const seatLabel =
              batch.hasSeatingAllocation && batch.totalSeats
                ? `${enrolled}/${batch.totalSeats}`
                : `${enrolled} enrolled`;

            return (
              <button
                key={batch.id}
                type="button"
                onClick={() => handleSelectBatch(batch.id)}
                className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                  isSelected
                    ? "bg-indigo-50/70 border-l-4 border-l-indigo-600"
                    : "hover:bg-slate-50 border-l-4 border-l-transparent"
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Tooltip content={batch.status || "Status"}>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotClass(
                          batch.status,
                        )}`}
                      />
                    </Tooltip>
                    <p
                      className={`text-sm font-semibold truncate ${
                        isSelected ? "text-indigo-950" : "text-slate-900"
                      }`}
                    >
                      {batch.batchName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 pl-4 truncate">
                    <span className="font-mono text-[11px] text-slate-600 shrink-0">
                      {batch.batchCode}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="shrink-0">
                      {batch.mode === DeliveryModeEnum.Online
                        ? "Online"
                        : batch.mode === DeliveryModeEnum.Hybrid
                          ? "Hybrid"
                          : "Offline"}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="truncate">{batch.courseTitle}</span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      enrolled === 0
                        ? "text-slate-400 bg-slate-100/70"
                        : "text-indigo-700 bg-indigo-50"
                    }`}
                  >
                    <Users className="w-3 h-3" />
                    {seatLabel}
                  </span>
                  {isSelected && (
                    <ChevronRight className="w-4 h-4 text-indigo-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {totalCount > 0 && (
          <div className="p-3 border-t border-slate-200/80 bg-white shrink-0">
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={pageSize}
              onPageChange={onPageChange}
              itemLabel="batches"
              alwaysShow
            />
          </div>
        )}
      </div>

      {/* Collapsed Vertical Rail */}
      {isLeftPaneCollapsed && (
        <Tooltip content="Expand batch list">
          <button
            type="button"
            onClick={() => setIsLeftPaneCollapsed(false)}
            className="hidden lg:flex flex-col items-center justify-start gap-3 w-11 shrink-0 py-3.5 border-r border-slate-200 bg-slate-50/70 hover:bg-indigo-50/70 text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            aria-label="Expand batch list"
          >
            <PanelLeftOpen className="w-4 h-4 shrink-0" />
            <span
              className="text-[11px] font-bold uppercase tracking-widest select-none"
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
              }}
            >
              Batches ({totalCount})
            </span>
          </button>
        </Tooltip>
      )}

      {/* Right Pane (fills remaining width smoothly) */}
      <div className="flex-1 min-w-0 bg-white flex flex-col min-h-0 overflow-x-hidden transition-all duration-300 ease-in-out">
        {selectedBatch ? (
          <div
            key={selectedBatch.id}
            className="flex flex-col h-full min-h-0 animate-batch-panel-in"
          >
            {/* Sticky Batch Header & Metadata */}
            <div className="p-5 border-b border-slate-100 space-y-3.5 shrink-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      {selectedBatch.courseTitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">
                      {selectedBatch.batchName}
                    </h2>
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {selectedBatch.batchCode}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {readOnly ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                        selectedBatch.status,
                      )}`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${getStatusDotClass(selectedBatch.status)}`}
                      />
                      {selectedBatch.status || "Active"}
                    </span>
                  ) : (
                    <div className="w-36">
                      <Dropdown<string>
                        options={statusOptions}
                        value={String(selectedBatch.batchStatusId)}
                        onChange={(val) =>
                          onStatusChange?.(selectedBatch, Number(val))
                        }
                        disabled={updatingStatusId === selectedBatch.id}
                        placeholder="Status"
                      />
                    </div>
                  )}

                  {onOpenDetail && (
                    <Tooltip content="Open full detail page">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(selectedBatch)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                        aria-label="Open full detail page"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )}

                  {!readOnly && onOpenEdit && (
                    <Tooltip content="Edit batch">
                      <button
                        type="button"
                        onClick={() => onOpenEdit(selectedBatch)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                        aria-label="Edit batch"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )}

                  {!readOnly && onOpenDelete && (
                    <Tooltip content="Delete batch">
                      <button
                        type="button"
                        onClick={() => onOpenDelete(selectedBatch)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        aria-label="Delete batch"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              </div>

              {/* Compact Metadata Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-100">
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-slate-400" />
                  {selectedBatch.mode === DeliveryModeEnum.Online
                    ? "Online"
                    : selectedBatch.mode === DeliveryModeEnum.Hybrid
                      ? "Hybrid"
                      : "Offline"}
                </span>

                {selectedBatch.locationName && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {selectedBatch.locationName}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDateRange(
                    selectedBatch.startDate,
                    selectedBatch.endDate,
                  )}
                </span>

                <span className="inline-flex items-center gap-2 font-medium text-slate-700 ml-auto">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  {selectedBatch.hasSeatingAllocation &&
                  selectedBatch.totalSeats ? (
                    <span className="inline-flex items-center gap-2">
                      <span>
                        {selectedBatch.studentCount ?? 0} /{" "}
                        {selectedBatch.totalSeats} seats
                      </span>
                      <span className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <span
                          className="block h-full rounded-full bg-indigo-600 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                ((selectedBatch.studentCount ?? 0) /
                                  selectedBatch.totalSeats) *
                                  100,
                              ),
                            )}%`,
                          }}
                        />
                      </span>
                    </span>
                  ) : (
                    <span>
                      {selectedBatch.studentCount ?? 0} enrolled · Open seating
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Inline Student Roster (Scrollable Body) */}
            <div className="p-5 space-y-4 flex-1 overflow-y-auto min-h-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Student Roster
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {rosterTotalCount}
                  </span>
                  {(isRosterLoading || isRosterFetching) && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                  )}
                </h3>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {!readOnly && <QuickAddStudentInput batch={selectedBatch} />}

                  <div className="relative flex-1 sm:w-48">
                    <Input
                      type="text"
                      value={rosterSearch}
                      onChange={(e) => {
                        setRosterSearch(e.target.value);
                        setRosterPage(1);
                      }}
                      placeholder="Search roster..."
                      leftIcon={<Search className="w-3.5 h-3.5" />}
                      className="py-1.5 text-xs pr-8"
                    />
                    {rosterSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setRosterSearch("");
                          setRosterPage(1);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {!readOnly && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setShowAssignPanel(true)}
                      className="shrink-0 text-xs"
                    >
                      <UserPlus className="w-3.5 h-3.5 mr-1" />
                      Add Students
                    </Button>
                  )}
                </div>
              </div>

              {isRosterLoading && rosterStudents.length === 0 ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-slate-100 rounded-xl px-3.5 py-2.5 flex items-center gap-3 animate-pulse"
                    >
                      <div className="w-5 h-3 rounded bg-slate-100 hidden sm:block shrink-0" />
                      <div className="w-8 h-8 rounded-full bg-slate-200/80 shrink-0" />
                      <div className="flex-1 space-y-1.5 min-w-0">
                        <div className="h-3.5 w-32 rounded bg-slate-200/80" />
                        <div className="h-2.5 w-44 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : rosterStudents.length === 0 ? (
                <EmptyState
                  className="py-8 sm:py-10 rounded-2xl"
                  animation={
                    <LottieAnimation
                      animationData={
                        debouncedRosterSearch.trim()
                          ? searchAnimation
                          : emptyAnimation
                      }
                      width={130}
                      height={130}
                      loop
                    />
                  }
                  title={
                    debouncedRosterSearch.trim()
                      ? "No matching students"
                      : "No students assigned yet"
                  }
                  description={
                    debouncedRosterSearch.trim()
                      ? `No students in this batch match "${debouncedRosterSearch.trim()}".`
                      : readOnly
                        ? "Students assigned to this batch will appear here."
                        : "Use Quick add or click Add Students to assign learners to this batch."
                  }
                  actionLabel={
                    debouncedRosterSearch.trim()
                      ? "Clear Search"
                      : readOnly
                        ? undefined
                        : "Add Students"
                  }
                  onAction={
                    debouncedRosterSearch.trim()
                      ? () => {
                          setRosterSearch("");
                          setRosterPage(1);
                        }
                      : readOnly
                        ? undefined
                        : () => setShowAssignPanel(true)
                  }
                />
              ) : (
                <div
                  className={`grid grid-cols-1 xl:grid-cols-2 gap-2.5 transition-opacity duration-150 ${
                    isRosterFetching ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {rosterStudents.map((student, idx) => {
                    const isRemoving = removingStudentId === student.studentId;
                    const rowNum = String(
                      (rosterPage - 1) * ROSTER_PAGE_SIZE + idx + 1,
                    ).padStart(2, "0");
                    return (
                      <div
                        key={student.studentId}
                        style={{
                          animationDelay: `${Math.min(idx * 25, 200)}ms`,
                        }}
                        className="group bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-indigo-200 hover:bg-slate-50/60 transition-colors animate-roster-item"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-[11px] font-mono text-slate-400 w-5 shrink-0 hidden sm:inline">
                            {rowNum}
                          </span>
                          {readOnly ? (
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${getAvatarColor(
                                  student.studentId,
                                )}`}
                              >
                                {getInitials(student.studentName)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  {student.studentName}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {student.studentEmail}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <Link
                              href={`/admin/students/${student.studentId}`}
                              className="flex items-center gap-3 min-w-0 group/link"
                            >
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${getAvatarColor(
                                  student.studentId,
                                )}`}
                              >
                                {getInitials(student.studentName)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 group-hover/link:text-indigo-600 transition-colors truncate">
                                  {student.studentName}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {student.studentEmail}
                                </p>
                              </div>
                            </Link>
                          )}
                        </div>

                        {!readOnly && (
                          <Tooltip content="Remove from batch">
                            <button
                              type="button"
                              disabled={isRemoving}
                              onClick={() =>
                                setStudentToRemove({
                                  studentId: student.studentId,
                                  studentName: student.studentName,
                                })
                              }
                              className="p-1.5 rounded-lg text-slate-400 lg:opacity-0 lg:group-hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 transition-all disabled:opacity-50"
                              aria-label={`Remove ${student.studentName}`}
                            >
                              {isRemoving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </Tooltip>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {rosterTotalPages > 1 && (
              <div className="px-5 py-3 border-t border-slate-200/80 bg-white shrink-0">
                <Pagination
                  page={rosterPage}
                  totalPages={rosterTotalPages}
                  totalCount={rosterTotalCount}
                  pageSize={ROSTER_PAGE_SIZE}
                  itemLabel="students"
                  isLoading={isRosterFetching}
                  onPageChange={setRosterPage}
                />
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Modal for Assigning Students */}
      {!readOnly && (
        <Modal
          isOpen={Boolean(showAssignPanel && selectedBatch)}
          onClose={() => setShowAssignPanel(false)}
          title={`Add Students — ${selectedBatch?.batchName ?? ""}`}
        >
          {selectedBatch && (
            <div className="pt-1">
              <BatchAssignStudentsPanel
                batch={selectedBatch}
                onAssigned={() => setShowAssignPanel(false)}
              />
            </div>
          )}
        </Modal>
      )}

      {/* Confirmation Modal for Removing Student */}
      {!readOnly && (
        <DeleteConfirmModal
          isOpen={Boolean(studentToRemove)}
          onClose={() => setStudentToRemove(null)}
          onConfirm={handleConfirmRemoveStudent}
          title="Remove Student"
          itemName={studentToRemove?.studentName}
          message={`Are you sure you want to remove this student from "${selectedBatch?.batchName ?? "this batch"}"?`}
          confirmText="Remove Student"
          isLoading={removeMutation.isPending}
        />
      )}
    </div>
  );
};

export default BatchSplitView;
