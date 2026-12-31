"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  MapPin,
  Table2,
} from "lucide-react";
import {
  useCreateScheduledClass,
  useDeleteScheduledClass,
  useInfiniteScheduledClasses,
  useScheduledClasses,
  useScheduledClassStatuses,
  useUpdateScheduledClass,
  useUpdateScheduledClassStatus,
} from "@/hooks/useScheduleClasses";
import { useInfiniteBatches } from "@/hooks/useBatches";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useAdminListState } from "@/hooks/useAdminListState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  ClassSessionStatus,
  CreateScheduledClassPayload,
  ScheduleClassStatusDto,
  ScheduledClass,
} from "@/types/scheduleClass";
import { showToast } from "@/utils/toast";
import CancelConfirmModal from "@/components/ui/CancelConfirmModal";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import Tooltip from "@/components/ui/Tooltip";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import ViewModeToggle from "@/modules/admin/components/shared/ViewModeToggle";
import ScheduleClassFilters, {
  ScheduleSortOption,
  ScheduleStatusFilter,
} from "@/modules/admin/components/scheduleClasses/ScheduleClassFilters";
import ScheduleClassTable from "@/modules/admin/components/scheduleClasses/ScheduleClassTable";
import ScheduleClassAgenda from "@/modules/admin/components/scheduleClasses/ScheduleClassAgenda";
import { ScheduleClassCalendar } from "@/modules/admin/components/scheduleClasses/ScheduleClassCalendar";
import ScheduleClassModal from "@/modules/admin/components/scheduleClasses/ScheduleClassModal";
import MentorClassDetailModal from "@/modules/mentor/components/schedule/MentorClassDetailModal";
import { ClassAttendanceSheetModal } from "@/modules/attendance/components/ClassAttendanceSheetModal";

const PAGE_SIZE = 10;

type ScheduleViewMode = "agenda" | "table";

export default function ScheduleClassesPage() {
  const searchParams = useSearchParams();
  const urlBatchId = searchParams.get("batchId") || "all";
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("agenda");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [courseSearch, setCourseSearch] = useState<string>("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);
  const [batchFilter, setBatchFilter] = useState<string>(urlBatchId);
  const [batchSearch, setBatchSearch] = useState<string>("");
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);
  const [modeFilter, setModeFilter] = useState<string>("all");
  const getCurrentWeekStartIso = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + diffToMonday,
    );
    const y = monday.getFullYear();
    const m = String(monday.getMonth() + 1).padStart(2, "0");
    const d = String(monday.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const [dateFilter, setDateFilter] = useState<string>("");
  const [attendanceClassId, setAttendanceClassId] = useState<string | null>(
    null,
  );
  const [agendaWeekStart, setAgendaWeekStart] = useState<string>(() =>
    getCurrentWeekStartIso(),
  );

  const addDaysIso = (iso: string, days: number) => {
    const [y, m, d] = iso.split("-").map(Number);
    const next = new Date(y, m - 1, d + days);
    return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
  };

  const agendaWeekEnd = useMemo(
    () => addDaysIso(agendaWeekStart, 6),
    [agendaWeekStart],
  );

  const agendaRangeLabel = useMemo(() => {
    const [sy, sm, sd] = agendaWeekStart.split("-").map(Number);
    const [ey, em, ed] = agendaWeekEnd.split("-").map(Number);
    const start = new Date(sy, sm - 1, sd);
    const end = new Date(ey, em - 1, ed);
    const startStr = start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const endStr = end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${startStr} – ${endStr}`;
  }, [agendaWeekStart, agendaWeekEnd]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBatchFilter(urlBatchId);
  }, [urlBatchId]);
  const {
    search,
    setSearch,
    debouncedSearch,
    statusFilter,
    setStatusFilter,
    sortOption,
    setSortOption,
    sortCol,
    sortDir,
    currentPage,
    setCurrentPage,
  } = useAdminListState<ScheduleStatusFilter, ScheduleSortOption>({
    defaultStatus: "all",
    defaultSort: "date-asc",
  });

  const {
    data: coursesPages,
    isLoading: isCoursesLoading,
    fetchNextPage: fetchNextCourses,
    hasNextPage: hasMoreCourses,
    isFetchingNextPage: isFetchingMoreCourses,
  } = useInfiniteCourses(
    {
      search: debouncedCourseSearch.trim() || undefined,
      sortCol: "title",
      sortDir: "asc",
      isDropdown: true,
      statusId: 2,
    },
    15,
  );

  const courseOptions = useMemo(() => {
    const items =
      coursesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const unique = new Map<string, string>();
    for (const c of items) {
      const item = c as typeof c & { id?: string; name?: string };
      const id = item.id ?? item.courseId;
      const label = item.name ?? item.title;
      if (id && label && !unique.has(id)) {
        unique.set(id, label);
      }
    }
    return [
      { label: "All Courses", value: "all" },
      ...Array.from(unique.entries()).map(([value, label]) => ({
        value,
        label,
      })),
    ];
  }, [coursesPages]);

  const {
    data: batchesPages,
    isLoading: isBatchesLoading,
    fetchNextPage: fetchNextBatches,
    hasNextPage: hasMoreBatches,
    isFetchingNextPage: isFetchingMoreBatches,
  } = useInfiniteBatches(
    {
      courseId: courseFilter === "all" ? undefined : courseFilter,
      search: debouncedBatchSearch.trim() || undefined,
      sortCol: "batchName",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
  );

  const batchOptions = useMemo(() => {
    const items =
      batchesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const unique = new Map<string, string>();
    for (const b of items) {
      const item = b as typeof b & { name?: string };
      const label =
        item.name ??
        (item.batchCode
          ? `${item.batchName} (${item.batchCode})`
          : item.batchName);
      if (item.id && label && !unique.has(item.id)) {
        unique.set(item.id, label);
      }
    }
    return [
      { label: "All Batches", value: "all" },
      ...Array.from(unique.entries()).map(([value, label]) => ({
        value,
        label,
      })),
    ];
  }, [batchesPages]);

  const sharedScheduleParams = {
    search: debouncedSearch.trim() || undefined,
    statusId: statusFilter === "all" ? undefined : statusFilter,
    courseId: courseFilter === "all" ? undefined : courseFilter,
    batchId: batchFilter === "all" ? undefined : batchFilter,
    mode: modeFilter === "all" ? undefined : modeFilter,
    sortCol,
    sortDir,
  };

  const {
    data: response,
    isLoading: isTableLoading,
    isFetching: isTableFetching,
    isError: isTableError,
    refetch: refetchTable,
  } = useScheduledClasses(
    {
      ...sharedScheduleParams,
      start: (currentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      fromDate: dateFilter || undefined,
      toDate: dateFilter || undefined,
    },
    { enabled: viewMode === "table" },
  );

  const {
    data: agendaPages,
    isLoading: isAgendaLoading,
    isFetching: isAgendaFetching,
    isError: isAgendaError,
    refetch: refetchAgenda,
    fetchNextPage: fetchNextAgendaPage,
    hasNextPage: hasMoreAgenda,
    isFetchingNextPage: isFetchingMoreAgenda,
  } = useInfiniteScheduledClasses(
    {
      ...sharedScheduleParams,
      fromDate: dateFilter || agendaWeekStart,
      toDate: dateFilter || agendaWeekEnd,
    },
    20,
    { enabled: viewMode === "agenda" },
  );

  const isLoading = viewMode === "agenda" ? isAgendaLoading : isTableLoading;
  const isFetching = viewMode === "agenda" ? isAgendaFetching : isTableFetching;
  const isError = viewMode === "agenda" ? isAgendaError : isTableError;
  const refetch = viewMode === "agenda" ? refetchAgenda : refetchTable;

  const agendaSentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (viewMode !== "agenda" || !hasMoreAgenda || isFetchingMoreAgenda) {
      return;
    }
    const el = agendaSentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextAgendaPage();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewMode, hasMoreAgenda, isFetchingMoreAgenda, fetchNextAgendaPage]);

  const { data: statusesRes } = useScheduledClassStatuses();
  const statusItems = useMemo<ScheduleClassStatusDto[]>(() => {
    const raw = statusesRes?.data;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item, idx) => {
        if (typeof item === "string") {
          return { id: idx + 1, name: item };
        }
        if (item && typeof item === "object") {
          const obj = item as {
            id?: number;
            name?: string;
            statusName?: string;
          };
          const name = obj.name ?? obj.statusName ?? "";
          if (typeof obj.id === "number" && name) {
            return { id: obj.id, name };
          }
        }
        return null;
      })
      .filter((s): s is ScheduleClassStatusDto => s !== null);
  }, [statusesRes]);

  const statuses = useMemo<ClassSessionStatus[]>(
    () => statusItems.map((s) => s.name as ClassSessionStatus),
    [statusItems],
  );

  const createMutation = useCreateScheduledClass();
  const updateMutation = useUpdateScheduledClass();
  const statusMutation = useUpdateScheduledClassStatus();
  const deleteMutation = useDeleteScheduledClass();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ScheduledClass | null>(null);
  const [deletingClass, setDeletingClass] = useState<ScheduledClass | null>(
    null,
  );
  const [cancellingClass, setCancellingClass] = useState<ScheduledClass | null>(
    null,
  );
  const [detailsClass, setDetailsClass] = useState<ScheduledClass | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const classes = useMemo(() => {
    if (viewMode === "agenda") {
      return agendaPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    }
    return response?.data?.items ?? [];
  }, [viewMode, agendaPages, response]);

  const totalCount =
    viewMode === "agenda"
      ? (agendaPages?.pages[0]?.data?.totalCount ?? 0)
      : (response?.data?.totalCount ?? 0);

  const handleOpenCreate = () => {
    setEditingClass(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: ScheduledClass) => {
    setEditingClass(item);
    setModalOpen(true);
  };

  const handleModalSubmit = async (payload: CreateScheduledClassPayload) => {
    if (editingClass) {
      await updateMutation.mutateAsync({
        id: editingClass.id,
        payload: {
          ...payload,
          cancellationReason: editingClass.cancellationReason ?? null,
        },
      });
      showToast.success("Scheduled class updated.");
    } else {
      await createMutation.mutateAsync(payload);
      showToast.success("Class scheduled successfully.");
    }
  };

  const submitStatusChange = async (
    item: ScheduledClass,
    nextStatus: ClassSessionStatus,
    cancellationReason: string | null = null,
  ) => {
    const nextStatusId = statusItems.find((s) => s.name === nextStatus)?.id;
    if (!nextStatusId) {
      showToast.error(
        "Unable to resolve selected status. Please refresh and try again.",
      );
      return false;
    }

    const courseSyllabusIds =
      item.courseSyllabusIds && item.courseSyllabusIds.length > 0
        ? item.courseSyllabusIds
        : item.courseSyllabi && item.courseSyllabi.length > 0
          ? item.courseSyllabi.map((s) => s.id)
          : item.courseSyllabusId
            ? [item.courseSyllabusId]
            : [];

    const parsedMentorId = Number(item.mentorId);
    setUpdatingStatusId(item.id);
    try {
      await statusMutation.mutateAsync({
        id: item.id,
        payload: {
          batchId: item.batchId,
          courseSyllabusIds,
          title: item.title,
          description: item.description ?? undefined,
          classLocationId: item.classLocationId ?? item.locationId ?? null,
          meetingUrl: item.meetingUrl ?? item.meetingLink ?? null,
          mentorId: Number.isFinite(parsedMentorId)
            ? parsedMentorId
            : item.mentorId,
          classDate: item.classDate.slice(0, 10),
          startTime: item.startTime,
          endTime: item.endTime,
          scheduleStatusId: nextStatusId,
          cancellationReason,
          isActive: item.isActive ?? true,
        },
      });
      showToast.success(`Class marked as ${nextStatus}.`);
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update class status.";
      showToast.error(msg);
      return false;
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleStatusChange = async (
    item: ScheduledClass,
    nextStatus: ClassSessionStatus,
  ) => {
    if (item.status === nextStatus) return;
    if (nextStatus === "Cancelled") {
      setCancellingClass(item);
      return;
    }
    await submitStatusChange(item, nextStatus, null);
  };

  const handleConfirmCancel = async (reason: string) => {
    if (!cancellingClass) return;
    const trimmedReason = reason.trim() || null;
    const ok = await submitStatusChange(
      cancellingClass,
      "Cancelled",
      trimmedReason,
    );
    if (ok) {
      setCancellingClass(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingClass) return;
    try {
      await deleteMutation.mutateAsync(deletingClass.id);
      showToast.success("Scheduled class deleted.");
      setDeletingClass(null);
    } catch {
      showToast.error("Failed to delete scheduled class.");
    }
  };

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() ||
    statusFilter !== "all" ||
    courseFilter !== "all" ||
    batchFilter !== "all" ||
    modeFilter !== "all" ||
    dateFilter,
  );

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCourseFilter("all");
    setBatchFilter("all");
    setModeFilter("all");
    setDateFilter("");
    setCurrentPage(1);
  };

  const listViewProps = {
    classes,
    statuses,
    isLoading,
    isFetching,
    isError,
    onRetry: () => refetch(),
    totalCount,
    currentPage,
    pageSize: PAGE_SIZE,
    onPageChange: setCurrentPage,
    onStatusChange: handleStatusChange,
    updatingStatusId,
    onOpenEdit: handleOpenEdit,
    onOpenDelete: setDeletingClass,
    onViewDetails: setDetailsClass,
    onOpenAttendance: (item: ScheduledClass) => setAttendanceClassId(item.id),
    onOpenCreate: handleOpenCreate,
    hasActiveFilters,
    onResetFilters: handleResetFilters,
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <AdminPageHeader
        icon={<CalendarClock className="w-6 h-6 stroke-[2.2]" />}
        title="Schedule Classes"
        description="Plan, manage, and track live and in-person class sessions."
        createLabel="Schedule Class"
        refreshLabel="Refresh scheduled classes"
        isFetching={isFetching}
        onRefresh={() => refetch()}
        onOpenCreate={handleOpenCreate}
        extraActions={
          <Tooltip content="Manage class locations">
            <Link
              href="/admin/locations"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold shadow-xs transition"
            >
              <MapPin className="w-4 h-4 text-slate-500" />
              <span>Locations</span>
            </Link>
          </Tooltip>
        }
      />

      <ScheduleClassFilters
        search={search}
        onSearchChange={setSearch}
        isSearching={isFetching && !isLoading}
        sortOption={sortOption}
        onSortChange={setSortOption}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        statuses={statusItems}
        totalCount={totalCount}
        courseFilter={courseFilter}
        onCourseFilterChange={(next) => {
          setCourseFilter(next);
          setBatchFilter("all");
          setBatchSearch("");
          setCurrentPage(1);
        }}
        courseOptions={courseOptions}
        courseSearch={courseSearch}
        onCourseSearchChange={setCourseSearch}
        isCoursesLoading={isCoursesLoading}
        hasMoreCourses={Boolean(hasMoreCourses)}
        isFetchingMoreCourses={isFetchingMoreCourses}
        onLoadMoreCourses={() => fetchNextCourses()}
        batchFilter={batchFilter}
        onBatchFilterChange={(next) => {
          setBatchFilter(next);
          setCurrentPage(1);
        }}
        batchOptions={batchOptions}
        batchSearch={batchSearch}
        onBatchSearchChange={setBatchSearch}
        isBatchesLoading={isBatchesLoading}
        hasMoreBatches={Boolean(hasMoreBatches)}
        isFetchingMoreBatches={isFetchingMoreBatches}
        onLoadMoreBatches={() => fetchNextBatches()}
        modeFilter={modeFilter}
        onModeFilterChange={(next) => {
          setModeFilter(next);
          setCurrentPage(1);
        }}
        dateFilter={dateFilter}
        onDateFilterChange={(next) => {
          setDateFilter(next);
          setCurrentPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            {totalCount}{" "}
            {totalCount === 1 ? "scheduled class" : "scheduled classes"}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {viewMode === "agenda" && !dateFilter && (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAgendaWeekStart(getCurrentWeekStartIso())}
                  disabled={agendaWeekStart === getCurrentWeekStartIso()}
                  className="inline-flex h-9 items-center px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
                >
                  Today
                </button>
                <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-1.5 shadow-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setAgendaWeekStart((prev) => addDaysIso(prev, -7))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Previous week"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {agendaRangeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAgendaWeekStart((prev) => addDaysIso(prev, 7))
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Next week"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              options={[
                {
                  value: "agenda",
                  label: "Agenda",
                  icon: <CalendarDays className="w-3.5 h-3.5" />,
                },
                {
                  value: "table",
                  label: "Table",
                  icon: <Table2 className="w-3.5 h-3.5" />,
                },
              ]}
            />
          </div>
        </div>

        {viewMode === "agenda" ? (
          <>
            <ScheduleClassAgenda {...listViewProps} />
            {hasMoreAgenda && (
              <div ref={agendaSentinelRef} className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => fetchNextAgendaPage()}
                  disabled={isFetchingMoreAgenda}
                  className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isFetchingMoreAgenda ? "Loading more..." : "Load more"}
                </button>
              </div>
            )}
          </>
        ) : (
          <ScheduleClassTable {...listViewProps} />
        )}
      </div>

      {modalOpen && (
        <ScheduleClassModal
          key={
            editingClass?.id ??
            (batchFilter !== "all" ? `batch-${batchFilter}` : "new")
          }
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={editingClass}
          defaultBatchId={
            !editingClass && batchFilter !== "all" ? batchFilter : undefined
          }
          defaultBatchName={
            !editingClass && batchFilter !== "all"
              ? batchesPages?.pages
                  .flatMap((p) => p?.data?.items ?? [])
                  .find((b) => b.id === batchFilter)?.batchName
              : undefined
          }
          defaultCourseId={
            !editingClass && batchFilter !== "all"
              ? batchesPages?.pages
                  .flatMap((p) => p?.data?.items ?? [])
                  .find((b) => b.id === batchFilter)?.courseId
              : undefined
          }
          defaultCourseTitle={
            !editingClass && batchFilter !== "all"
              ? batchesPages?.pages
                  .flatMap((p) => p?.data?.items ?? [])
                  .find((b) => b.id === batchFilter)?.courseTitle
              : undefined
          }
          onSubmit={handleModalSubmit}
        />
      )}

      {cancellingClass && (
        <CancelConfirmModal
          key={cancellingClass.id}
          isOpen
          onClose={() => setCancellingClass(null)}
          onConfirm={handleConfirmCancel}
          title="Cancel Scheduled Class"
          subtitle="Provide an optional reason before marking this session as cancelled."
          details={
            <div className="bg-slate-50/90 rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CalendarClock className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Class Session
                  </p>
                  <p className="text-base font-extrabold text-slate-900 truncate leading-snug">
                    {cancellingClass.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                    {cancellingClass.courseTitle}
                  </p>
                </div>
              </div>
              <div className="h-px bg-slate-200/70" />
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-semibold min-w-0">
                  <Layers className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">
                    <span className="text-slate-500 font-medium">Batch :</span>{" "}
                    {cancellingClass.batchName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>
                    {cancellingClass.classDate.slice(0, 10)} ·{" "}
                    {cancellingClass.startTime.slice(0, 5)} –{" "}
                    {cancellingClass.endTime.slice(0, 5)}
                  </span>
                </div>
              </div>
            </div>
          }
          warningMessage="Students and the assigned mentor will see this session marked as Cancelled."
          reasonPlaceholder="e.g. Mentor unavailable, public holiday, or session rescheduled…"
          initialReason={cancellingClass.cancellationReason ?? ""}
          cancelText="Keep Class"
          confirmText="Confirm Cancellation"
          isLoading={statusMutation.isPending}
        />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingClass)}
        onClose={() => setDeletingClass(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Scheduled Class"
        itemName={deletingClass?.title}
        message="Are you sure you want to remove this scheduled class? This action cannot be undone."
        confirmText="Delete Class"
        isLoading={deleteMutation.isPending}
      />

      <MentorClassDetailModal
        selectedClass={detailsClass}
        onClose={() => setDetailsClass(null)}
        onOpenAttendance={(item) => {
          setDetailsClass(null);
          setAttendanceClassId(item.id);
        }}
      />

      {attendanceClassId && (
        <ClassAttendanceSheetModal
          key={attendanceClassId}
          scheduledClassId={attendanceClassId}
          onClose={() => setAttendanceClassId(null)}
        />
      )}
    </div>
  );
}
