"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit2,
  GripVertical,
  Layers,
  Loader2,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useBatches } from "@/hooks/useBatches";
import {
  useCreateCourseSyllabus,
  useDeleteCourseSyllabus,
  useToggleCourseSyllabusStatus,
  useUpdateCourseSyllabus,
  useUpdateCourseSyllabusCompletion,
} from "@/hooks/useCourseSyllabus";
import { showToast } from "@/utils/toast";
import Button from "@/components/ui/Button";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import CourseSyllabusModal from "./CourseSyllabusModal";
import type {
  CourseSyllabusResponseDto,
  CreateCourseSyllabusRequestDto,
  UpdateCourseSyllabusRequestDto,
} from "@/types/courseSyllabus";

export type AdminSyllabusStatusFilter = "all" | "completed" | "upcoming";

const STATUS_PILLS: { value: AdminSyllabusStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Pending" },
];

function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return "0 mins";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"}`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function formatCompletedDate(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface CourseSyllabusTabProps {
  courseId: string;
  items: CourseSyllabusResponseDto[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  isLoading: boolean;
  isFetching: boolean;
  isError?: boolean;
  readOnly?: boolean;
  canMarkCompletion?: boolean;
  isStudentView?: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  batchFilter: string;
  onBatchFilterChange: (batchId: string) => void;
  statusFilter: AdminSyllabusStatusFilter;
  onStatusFilterChange: (status: AdminSyllabusStatusFilter) => void;
  onPageChange: (page: number) => void;
  onRefetch: () => void;
}

export const CourseSyllabusTab: React.FC<CourseSyllabusTabProps> = ({
  courseId,
  items,
  totalCount,
  totalPages,
  currentPage,
  pageSize,
  isLoading,
  isFetching,
  isError = false,
  readOnly = false,
  canMarkCompletion = true,
  isStudentView = false,
  searchQuery,
  onSearchChange,
  batchFilter,
  onBatchFilterChange,
  statusFilter,
  onStatusFilterChange,
  onPageChange,
  onRefetch,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] =
    useState<CourseSyllabusResponseDto | null>(null);
  const [deletingItem, setDeletingItem] =
    useState<CourseSyllabusResponseDto | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [viewingTopic, setViewingTopic] =
    useState<CourseSyllabusResponseDto | null>(null);
  const [optimisticItems, setOptimisticItems] = useState<
    CourseSyllabusResponseDto[] | null
  >(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOptimisticItems(null);
  }, [items]);

  const { data: batchesRes } = useBatches({
    courseId,
    length: 10,
    isDropdown: true,
  });

  const batchFilterOptions: DropdownOption<string>[] = useMemo(() => {
    const list = batchesRes?.data?.items ?? [];
    return [
      { value: "all", label: "All Batches" },
      ...list.map((b) => {
        const item = b as typeof b & { name?: string };
        return {
          value: item.id,
          label:
            item.name ??
            (item.batchCode
              ? `${item.batchName} (${item.batchCode})`
              : item.batchName),
        };
      }),
    ];
  }, [batchesRes]);

  const createMutation = useCreateCourseSyllabus();
  const updateMutation = useUpdateCourseSyllabus();
  const deleteMutation = useDeleteCourseSyllabus();
  const toggleMutation = useToggleCourseSyllabusStatus();
  const completionMutation = useUpdateCourseSyllabusCompletion();

  const handleToggleCompletion = async (
    item: CourseSyllabusResponseDto,
    nextCompleted: boolean,
    targetBatchId?: string,
  ) => {
    if (!canMarkCompletion) return;
    const effectiveBatchId = targetBatchId ?? batchFilter;
    if (!effectiveBatchId || effectiveBatchId === "all") return;
    setCompletingId(`${item.id}:${effectiveBatchId}`);
    try {
      await completionMutation.mutateAsync({
        payload: {
          batchId: effectiveBatchId,
          courseSyllabusId: item.id,
          isCompleted: nextCompleted,
        },
      });
      showToast.success(
        `Marked "${item.title}" as ${nextCompleted ? "completed" : "upcoming"}.`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update completion status.";
      showToast.error(msg);
    } finally {
      setCompletingId(null);
    }
  };

  const handleCreate = async (payload: CreateCourseSyllabusRequestDto) => {
    await createMutation.mutateAsync({ payload });
    showToast.success("Syllabus topic added successfully.");
  };

  const handleUpdate = async (
    id: string,
    payload: UpdateCourseSyllabusRequestDto,
  ) => {
    await updateMutation.mutateAsync({ id, payload });
    showToast.success("Syllabus topic updated.");
  };

  const handleToggleStatus = async (item: CourseSyllabusResponseDto) => {
    const action = item.isActive ? "disable" : "enable";
    setTogglingId(item.id);
    try {
      await toggleMutation.mutateAsync({ id: item.id, action });
      showToast.success(
        `Topic "${item.title}" ${action === "enable" ? "activated" : "deactivated"}.`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update topic status.";
      showToast.error(msg);
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingItem.id });
      showToast.success(`Topic "${deletingItem.title}" deleted.`);
      setDeletingItem(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete topic.";
      showToast.error(msg);
    }
  };

  const displayItems = optimisticItems ?? items;
  const canReorder =
    !readOnly &&
    !isReordering &&
    !searchQuery.trim() &&
    statusFilter === "all" &&
    displayItems.length > 1;

  const handleDropReorder = async (targetId: string) => {
    const sourceId = draggingId;
    setDraggingId(null);
    setDragOverId(null);
    if (!canReorder || !sourceId || sourceId === targetId) return;

    const fromIdx = displayItems.findIndex((i) => i.id === sourceId);
    const toIdx = displayItems.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const existingOrders = displayItems.map((i) => i.sortOrder);
    const hasDistinctOrders =
      new Set(existingOrders).size === displayItems.length &&
      existingOrders.every((o) => typeof o === "number" && o > 0);
    const baseStart = (currentPage - 1) * pageSize + 1;
    const targetOrders = hasDistinctOrders
      ? [...existingOrders].sort((a, b) => a - b)
      : displayItems.map((_, i) => baseStart + i);

    const moved = [...displayItems];
    const [dragged] = moved.splice(fromIdx, 1);
    moved.splice(toIdx, 0, dragged);

    const reordered = moved.map((item, idx) => ({
      ...item,
      sortOrder: targetOrders[idx],
    }));

    const nextSortOrder = targetOrders[toIdx];
    if (dragged.sortOrder === nextSortOrder) return;

    setOptimisticItems(reordered);
    setIsReordering(true);
    try {
      await updateMutation.mutateAsync({
        id: dragged.id,
        payload: {
          courseId,
          title: dragged.title,
          description: dragged.description,
          durationMinutes: dragged.durationMinutes,
          sortOrder: nextSortOrder,
        },
      });
      showToast.success("Syllabus order updated.");
    } catch (err: unknown) {
      setOptimisticItems(null);
      const msg =
        err instanceof Error ? err.message : "Failed to reorder syllabus.";
      showToast.error(msg);
      onRefetch();
    } finally {
      setIsReordering(false);
    }
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    (batchFilter && batchFilter !== "all") ||
    statusFilter !== "all",
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] sm:max-w-xs lg:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search syllabus topics..."
                className={`w-full pl-9 pr-9 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
                  searchQuery.trim()
                    ? "!border-indigo-400 ring-1 ring-indigo-500/20 bg-indigo-50/40 text-indigo-900"
                    : "border-slate-200 bg-slate-50/70"
                }`}
              />
              {searchQuery && (
                <Tooltip content="Clear search">
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Clear syllabus search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </Tooltip>
              )}
            </div>

            {!isStudentView && (
              <div className="w-full sm:w-52">
                <Dropdown<string>
                  options={batchFilterOptions}
                  value={batchFilter}
                  onChange={onBatchFilterChange}
                  leftIcon={
                    <Layers
                      className={`w-3.5 h-3.5 ${batchFilter !== "all" ? "text-indigo-500" : "text-slate-400"}`}
                    />
                  }
                  fullWidth
                  size="md"
                  buttonClassName={
                    batchFilter !== "all"
                      ? "py-2.5 !border-indigo-400 ring-1 ring-indigo-500/20 !bg-indigo-50/50 hover:!bg-indigo-50 text-indigo-700 text-xs sm:text-sm font-semibold"
                      : "py-2.5 bg-slate-50/70 hover:bg-white text-xs sm:text-sm font-semibold"
                  }
                />
              </div>
            )}

            {(isStudentView || batchFilter !== "all") && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200/80 self-start sm:self-auto shrink-0">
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
                          : "text-slate-600 hover:bg-white"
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
            )}
          </div>

          {!readOnly && (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
              leftIcon={<Plus className="w-4 h-4 stroke-[2.5]" />}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-xl shrink-0"
            >
              Add Syllabus Topic
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-10 shadow-xs flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading syllabus topics...
          </p>
        </div>
      ) : isError ? (
        <ErrorState
          title="Failed to load syllabus"
          description="Unable to fetch course syllabus topics. Please try again."
          onRetry={onRefetch}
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
            hasActiveFilters
              ? "No matching syllabus topics"
              : "No syllabus topics yet"
          }
          description={
            hasActiveFilters
              ? "No syllabus topics match your current search, batch, or status filter."
              : "Add structured syllabus topics and estimated durations for this course."
          }
          actionLabel={
            hasActiveFilters
              ? "Clear Filters"
              : readOnly
                ? undefined
                : "Add First Syllabus Topic"
          }
          onAction={
            hasActiveFilters
              ? () => {
                  onSearchChange("");
                  onBatchFilterChange("all");
                  onStatusFilterChange("all");
                }
              : !readOnly
                ? () => {
                    setEditingItem(null);
                    setModalOpen(true);
                  }
                : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div
            className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs transition-opacity ${
              isFetching ? "opacity-75" : "opacity-100"
            }`}
          >
            {/* Desktop Table Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-3 border-b border-slate-200/80 bg-slate-50/70 rounded-t-2xl text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <div className={readOnly ? "md:col-span-7" : "md:col-span-6"}>
                Topic &amp; Description
              </div>
              <div className="md:col-span-2">Duration</div>
              <div className={readOnly ? "md:col-span-3" : "md:col-span-2"}>
                {isStudentView ? "Status" : "Batch Progress"}
              </div>
              {!readOnly && (
                <div className="md:col-span-2 text-right">Actions</div>
              )}
            </div>

            <div className="divide-y divide-slate-100">
              {displayItems.map((item, idx) => {
                const isToggling = togglingId === item.id;
                const isDragging = draggingId === item.id;
                const isDragOver =
                  dragOverId === item.id && draggingId !== item.id;
                const progresses = item.batchProgresses ?? [];
                const selectedProgress =
                  isStudentView
                    ? (progresses.find((bp) => bp.isCompleted) ?? progresses[0])
                    : batchFilter !== "all"
                      ? progresses.find((bp) => bp.batchId === batchFilter)
                      : undefined;
                const completedBatches = progresses.filter(
                  (bp) => bp.isCompleted,
                );
                const isCompleted =
                  isStudentView || batchFilter !== "all"
                    ? Boolean(selectedProgress?.isCompleted)
                    : progresses.length > 0 &&
                      completedBatches.length === progresses.length;
                const isPartiallyCompleted =
                  batchFilter === "all" &&
                  completedBatches.length > 0 &&
                  completedBatches.length < progresses.length;
                const stepNumber = String(item.sortOrder || idx + 1).padStart(
                  2,
                  "0",
                );
                const isBatchCompleting =
                  completingId === `${item.id}:${batchFilter}`;
                const hasLongDesc = Boolean(
                  item.description &&
                  (item.description.length > 160 ||
                    item.description.split("\n").length > 2),
                );
                const selectedDateLabel = formatCompletedDate(
                  selectedProgress?.completedAt,
                );
                const canMarkSelected =
                  canMarkCompletion &&
                  selectedProgress?.canMarkComplete !== false;

                return (
                  <div
                    key={item.id}
                    draggable={canReorder}
                    onDragStart={(e) => {
                      if (!canReorder) return;
                      setDraggingId(item.id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", item.id);
                    }}
                    onDragOver={(e) => {
                      if (!canReorder || !draggingId || draggingId === item.id)
                        return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (dragOverId !== item.id) setDragOverId(item.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === item.id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      void handleDropReorder(item.id);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOverId(null);
                    }}
                    className={`px-4 sm:px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start md:items-center transition-all ${
                      isDragging
                        ? "opacity-50 bg-indigo-50/40"
                        : isDragOver
                          ? "bg-indigo-50/60 ring-2 ring-inset ring-indigo-400/70"
                          : "hover:bg-slate-50/60"
                    }`}
                  >
                    {/* Topic & Always-Visible Description */}
                    <div
                      className={`${
                        readOnly ? "md:col-span-7" : "md:col-span-6"
                      } flex items-start gap-2.5 sm:gap-3 min-w-0`}
                    >
                      {!readOnly && (
                        <Tooltip
                          content={
                            isReordering
                              ? "Saving order..."
                              : canReorder
                                ? "Drag to reorder"
                                : "Clear search and status filters to reorder"
                          }
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-1.5 p-0.5 rounded text-slate-400 shrink-0 ${
                              canReorder
                                ? "cursor-grab active:cursor-grabbing hover:text-indigo-600 hover:bg-indigo-50"
                                : "opacity-35 cursor-not-allowed"
                            }`}
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                        </Tooltip>
                      )}
                      <div
                        className={`w-8 h-8 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 border mt-0.5 tabular-nums ${
                          isCompleted
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-indigo-50 border-indigo-100 text-indigo-700"
                        }`}
                      >
                        {stepNumber}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {item.title}
                          </h4>
                          {!isStudentView && batchFilter === "all" && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                isCompleted
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : isPartiallyCompleted
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-slate-100 text-slate-600 border-transparent"
                              }`}
                            >
                              {isCompleted
                                ? "Completed"
                                : isPartiallyCompleted
                                  ? "In Progress"
                                  : "Pending"}
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <div className="space-y-0.5">
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] line-clamp-2">
                              {item.description}
                            </p>
                            {hasLongDesc && (
                              <button
                                type="button"
                                onClick={() => setViewingTopic(item)}
                                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                              >
                                Read more
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="md:col-span-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 pl-11 md:pl-0">
                      <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{formatDuration(item.durationMinutes)}</span>
                    </div>

                    {/* Batch Progress / Per-Batch Action */}
                    <div
                      className={`${
                        readOnly ? "md:col-span-3" : "md:col-span-2"
                      } pl-11 md:pl-0 relative`}
                    >
                      {isStudentView || batchFilter !== "all" ? (
                        <div className="flex flex-col items-start gap-1">
                          {canMarkSelected ? (
                            <Tooltip
                              content={
                                isCompleted
                                  ? "Mark topic upcoming for this batch"
                                  : "Mark topic completed for this batch"
                              }
                            >
                              <button
                                type="button"
                                disabled={isBatchCompleting}
                                onClick={() =>
                                  handleToggleCompletion(item, !isCompleted)
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer disabled:opacity-60 ${
                                  isCompleted
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                                }`}
                              >
                                {isBatchCompleting ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3 h-3" />
                                )}
                                <span>
                                  {isCompleted ? "Completed" : "Mark Done"}
                                </span>
                              </button>
                            </Tooltip>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                isCompleted
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-100 text-slate-600 border-slate-200"
                              }`}
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              <span>
                                {isCompleted ? "Completed" : "Pending"}
                              </span>
                            </span>
                          )}
                          {isCompleted &&
                            (selectedProgress?.completedByMentorName ||
                              selectedDateLabel) && (
                              <span className="text-[11px] text-emerald-700/90 truncate max-w-full">
                                {[
                                  selectedProgress?.completedByMentorName,
                                  selectedDateLabel,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                        </div>
                      ) : progresses.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          No batches
                        </span>
                      ) : (
                        <Dropdown
                          align="right"
                          direction="auto"
                          menuClassName="w-72 sm:w-80 !p-0 overflow-hidden"
                          trigger={(isOpen) => (
                            <Tooltip
                              content="View batch progress"
                              disabled={isOpen}
                            >
                              <span
                                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                                  isOpen
                                    ? "border-indigo-400 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15"
                                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50 text-slate-700"
                                }`}
                              >
                                <span className="tabular-nums font-bold">
                                  <span
                                    className={
                                      isCompleted
                                        ? "text-emerald-600"
                                        : "text-slate-900"
                                    }
                                  >
                                    {completedBatches.length}
                                  </span>
                                  /{progresses.length}
                                </span>
                                <span className="w-12 h-1.5 rounded-full bg-slate-200 overflow-hidden hidden sm:inline-block">
                                  <span
                                    className="block h-full rounded-full bg-emerald-500 transition-all"
                                    style={{
                                      width: `${Math.round((completedBatches.length / progresses.length) * 100)}%`,
                                    }}
                                  />
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                                    isOpen ? "rotate-180 text-indigo-600" : ""
                                  }`}
                                />
                              </span>
                            </Tooltip>
                          )}
                        >
                          {(close) => (
                            <div>
                              <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  Batch Progress
                                </span>
                                <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                                  {completedBatches.length}/{progresses.length}{" "}
                                  Completed
                                </span>
                              </div>
                              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                                {[...progresses]
                                  .sort(
                                    (a, b) =>
                                      Number(b.isCompleted) -
                                      Number(a.isCompleted),
                                  )
                                  .map((bp) => {
                                    const completedDateLabel =
                                      formatCompletedDate(bp.completedAt);
                                    const rowKey = `${item.id}:${bp.batchId}`;
                                    const isRowUpdating =
                                      completingId === rowKey;
                                    const canMarkBatch =
                                      canMarkCompletion &&
                                      bp.canMarkComplete !== false;
                                    return (
                                      <div
                                        key={bp.batchId}
                                        className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs hover:bg-slate-50/80 transition"
                                      >
                                        <Tooltip
                                          content={`Filter by ${bp.batchName}`}
                                        >
                                          <button
                                            type="button"
                                            onClick={() => {
                                              close();
                                              onBatchFilterChange(bp.batchId);
                                            }}
                                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
                                          >
                                            {bp.isCompleted ? (
                                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                            ) : (
                                              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                              <p className="font-bold text-slate-800 group-hover:text-indigo-600 truncate">
                                                {bp.batchName}
                                              </p>
                                              {bp.isCompleted &&
                                              (bp.completedByMentorName ||
                                                completedDateLabel) ? (
                                                <p className="text-[11px] text-emerald-700/90 truncate">
                                                  {[
                                                    bp.completedByMentorName,
                                                    completedDateLabel,
                                                  ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                                </p>
                                              ) : bp.batchCode ? (
                                                <p className="text-[11px] text-slate-400 truncate">
                                                  {bp.batchCode}
                                                </p>
                                              ) : null}
                                            </div>
                                          </button>
                                        </Tooltip>

                                        {canMarkBatch ? (
                                          <Tooltip
                                            content={
                                              bp.isCompleted
                                                ? "Click to mark upcoming"
                                                : "Click to mark completed"
                                            }
                                          >
                                            <button
                                              type="button"
                                              disabled={isRowUpdating}
                                              onClick={() =>
                                                handleToggleCompletion(
                                                  item,
                                                  !bp.isCompleted,
                                                  bp.batchId,
                                                )
                                              }
                                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 transition cursor-pointer disabled:opacity-60 ${
                                                bp.isCompleted
                                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                                              }`}
                                            >
                                              {isRowUpdating ? (
                                                <Loader2 className="w-3 h-3 animate-spin" />
                                              ) : bp.isCompleted ? (
                                                "Done"
                                              ) : (
                                                "Mark Done"
                                              )}
                                            </button>
                                          </Tooltip>
                                        ) : (
                                          <span
                                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                                              bp.isCompleted
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-slate-100 text-slate-500 border-slate-200"
                                            }`}
                                          >
                                            {bp.isCompleted
                                              ? "Done"
                                              : "Pending"}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          )}
                        </Dropdown>
                      )}
                    </div>

                    {/* Status & Actions */}
                    {!readOnly && (
                      <div className="md:col-span-2 flex items-center justify-end gap-1.5 pl-11 md:pl-0">
                        <Tooltip
                          content={
                            item.isActive
                              ? "Click to deactivate topic"
                              : "Click to activate topic"
                          }
                        >
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggleStatus(item)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer disabled:opacity-60 ${
                              item.isActive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                            }`}
                          >
                            {isToggling ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Power className="w-3 h-3" />
                            )}
                            <span>{item.isActive ? "Active" : "Inactive"}</span>
                          </button>
                        </Tooltip>

                        <Tooltip content="Edit syllabus topic">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </Tooltip>

                        <Tooltip content="Delete syllabus topic">
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-xs">
              <Pagination
                page={currentPage}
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

      <Modal
        isOpen={Boolean(viewingTopic)}
        onClose={() => setViewingTopic(null)}
        title={viewingTopic?.title ?? "Topic Description"}
      >
        {viewingTopic && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                <span>Duration: {formatDuration(viewingTopic.durationMinutes)}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                Topic {String(viewingTopic.sortOrder || 1).padStart(2, "0")}
              </span>
            </div>

            <div className="max-h-[55vh] overflow-y-auto pr-1">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                {viewingTopic.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingTopic(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {!readOnly && modalOpen && (
        <CourseSyllabusModal
          key={editingItem?.id ?? "new"}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          courseId={courseId}
          initialData={editingItem}
          defaultSortOrder={totalCount + 1}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      {!readOnly && (
        <DeleteConfirmModal
          isOpen={Boolean(deletingItem)}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Syllabus Topic"
          itemName={deletingItem?.title}
          message="Are you sure you want to delete this syllabus topic? This action cannot be undone."
          confirmText="Delete Topic"
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default CourseSyllabusTab;
