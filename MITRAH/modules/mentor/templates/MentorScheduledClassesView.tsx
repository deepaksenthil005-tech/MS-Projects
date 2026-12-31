"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Loader2, Table2 } from "lucide-react";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useCreateScheduledClass,
  useDeleteScheduledClass,
  useScheduledClassById,
  useScheduledClasses,
  useScheduledClassStatuses,
  useUpdateScheduledClass,
} from "@/hooks/useScheduleClasses";
import { useMyProfile } from "@/hooks/useProfile";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import ViewModeToggle from "@/modules/admin/components/shared/ViewModeToggle";
import ScheduleClassAgenda from "@/modules/admin/components/scheduleClasses/ScheduleClassAgenda";
import ScheduleClassFilters, {
  type ScheduleSortOption,
  type ScheduleStatusFilter,
} from "@/modules/admin/components/scheduleClasses/ScheduleClassFilters";
import ScheduleClassHeader from "@/modules/admin/components/scheduleClasses/ScheduleClassHeader";
import ScheduleClassModal from "@/modules/admin/components/scheduleClasses/ScheduleClassModal";
import ScheduleClassTable from "@/modules/admin/components/scheduleClasses/ScheduleClassTable";
import { showToast } from "@/utils/toast";
import type {
  ClassSessionStatus,
  ScheduleClassStatusDto,
  ScheduledClass,
} from "@/types/scheduleClass";
import { MentorClassDetailModal } from "../components/schedule/MentorClassDetailModal";
import { ClassAttendanceSheetModal } from "@/modules/attendance/components/ClassAttendanceSheetModal";
import { normalizeScheduledClass } from "../utils/formatters";

const PAGE_SIZE = 10;
type ScheduleViewMode = "agenda" | "table";

export default function MentorScheduledClassesView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlClassId = searchParams.get("classId")?.trim() || "";

  const [viewMode, setViewMode] = useState<ScheduleViewMode>("agenda");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>("all");
  const [sortOption, setSortOption] = useState<ScheduleSortOption>("date-asc");
  const [page, setPage] = useState(1);
  const [selectedClass, setSelectedClass] = useState<ScheduledClass | null>(
    null,
  );
  const [dismissedUrlClassId, setDismissedUrlClassId] = useState<string | null>(
    null,
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ScheduledClass | null>(null);
  const [deletingClass, setDeletingClass] = useState<ScheduledClass | null>(
    null,
  );
  const [attendanceClassId, setAttendanceClassId] = useState<string | null>(
    null,
  );
  const [refreshSpin, setRefreshSpin] = useState(false);
  const createMutation = useCreateScheduledClass();
  const updateMutation = useUpdateScheduledClass();
  const deleteMutation = useDeleteScheduledClass();

  const { isResolvingMentorId, isMentorScopeError, refetchMentorScope } =
    useLoggedInMentorScope();
  const { data: profileRes } = useMyProfile();
  const mentorLocation =
    profileRes?.data?.locationName?.trim() ||
    profileRes?.data?.locationCode?.trim() ||
    null;
  const { data: statusesRes } = useScheduledClassStatuses();
  const statusItems = useMemo<ScheduleClassStatusDto[]>(() => {
    const raw = statusesRes?.data;
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item, index) => {
      if (typeof item === "string") return [{ id: index + 1, name: item }];
      if (item && typeof item === "object") {
        const value = item as {
          id?: number;
          name?: string;
          statusName?: string;
        };
        const name = value.name ?? value.statusName ?? "";
        return typeof value.id === "number" && name
          ? [{ id: value.id, name }]
          : [];
      }
      return [];
    });
  }, [statusesRes?.data]);
  const statuses = useMemo(
    () => statusItems.map((status) => status.name as ClassSessionStatus),
    [statusItems],
  );

  const sortMap: Record<
    ScheduleSortOption,
    { sortCol: string; sortDir: "asc" | "desc" }
  > = {
    "date-asc": { sortCol: "classDate", sortDir: "asc" },
    "date-desc": { sortCol: "classDate", sortDir: "desc" },
    "createdAt-desc": { sortCol: "createdAt", sortDir: "desc" },
    "title-asc": { sortCol: "title", sortDir: "asc" },
  };
  const { sortCol, sortDir } = sortMap[sortOption];

  const {
    data: classesRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useScheduledClasses(
    {
      start: viewMode === "agenda" ? 0 : (page - 1) * PAGE_SIZE,
      length: viewMode === "agenda" ? 10 : PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      statusId: statusFilter === "all" ? undefined : statusFilter,
      sortCol,
      sortDir,
    },
    { retry: false, refetchOnMount: "always" },
  );

  const classes = useMemo(
    () => (classesRes?.data?.items ?? []).map(normalizeScheduledClass),
    [classesRes?.data?.items],
  );

  const matchedUrlClass = useMemo(
    () => (urlClassId ? classes.find((c) => c.id === urlClassId) ?? null : null),
    [classes, urlClassId],
  );

  const { data: urlClassDetailRes } = useScheduledClassById(urlClassId, {
    enabled:
      Boolean(urlClassId) &&
      dismissedUrlClassId !== urlClassId &&
      !matchedUrlClass,
    retry: false,
  });

  const urlClassDetail = urlClassDetailRes?.data;

  const effectiveSelectedClass = useMemo(() => {
    if (selectedClass) return selectedClass;
    if (!urlClassId || dismissedUrlClassId === urlClassId) return null;
    if (matchedUrlClass) return matchedUrlClass;
    if (urlClassDetail) {
      return normalizeScheduledClass(urlClassDetail);
    }
    return null;
  }, [
    selectedClass,
    urlClassId,
    dismissedUrlClassId,
    matchedUrlClass,
    urlClassDetail,
  ]);

  const handleCloseDetail = () => {
    setSelectedClass(null);
    if (urlClassId) {
      setDismissedUrlClassId(urlClassId);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("classId");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  };
  const totalCount = classesRes?.data?.totalCount ?? classes.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const loading =
    isResolvingMentorId || isLoading || (isFetching && classes.length === 0);
  const hasActiveFilters = Boolean(
    debouncedSearch.trim() || statusFilter !== "all",
  );
  const isClassesError = isError || isMentorScopeError;

  const handleRefresh = async () => {
    setRefreshSpin(true);
    try {
      if (isResolvingMentorId || isMentorScopeError) {
        await refetchMentorScope();
      } else {
        await refetch();
      }
    } finally {
      setRefreshSpin(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deletingClass) return;
    try {
      await deleteMutation.mutateAsync(deletingClass.id);
      showToast.success(`Deleted "${deletingClass.title}".`);
      if (classes.length === 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      }
      setDeletingClass(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete scheduled class.";
      showToast.error(msg);
    }
  };

  const sharedViewProps = {
    classes,
    statuses,
    isLoading: loading,
    isFetching: refreshSpin || isFetching,
    isError: isClassesError,
    onRetry: handleRefresh,
    totalCount,
    currentPage: safePage,
    pageSize: PAGE_SIZE,
    onPageChange: setPage,
    onOpenEdit: setEditingClass,
    onOpenDelete: setDeletingClass,
    onOpenCreate: () => setIsCreateOpen(true),
    hasActiveFilters,
    onResetFilters: handleResetFilters,
    readOnly: false,
    onViewDetails: setSelectedClass,
    onOpenAttendance: (item: ScheduledClass) => setAttendanceClassId(item.id),
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <ScheduleClassHeader
        isFetching={refreshSpin || loading || isFetching}
        onRefresh={handleRefresh}
        onOpenCreate={() => setIsCreateOpen(true)}
        title="Schedule Classes"
        description="Plan, manage, and track live and in-person class sessions."
        locationName={mentorLocation}
      />

      <ScheduleClassFilters
        readOnly
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        isSearching={search !== debouncedSearch}
        sortOption={sortOption}
        onSortChange={(value) => {
          setSortOption(value);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        statuses={statusItems}
        totalCount={totalCount}
      />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            {totalCount}{" "}
            {totalCount === 1 ? "scheduled class" : "scheduled classes"}
          </p>
          <ViewModeToggle
            value={viewMode}
            onChange={(mode) => {
              setViewMode(mode);
              setPage(1);
            }}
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

        {viewMode === "agenda" ? (
          loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">
                Loading scheduled classes...
              </p>
            </div>
          ) : (
            <ScheduleClassAgenda {...sharedViewProps} isLoading={false} />
          )
        ) : (
          <ScheduleClassTable {...sharedViewProps} />
        )}
      </section>

      <MentorClassDetailModal
        selectedClass={effectiveSelectedClass}
        onClose={handleCloseDetail}
        onOpenAttendance={(item) => {
          handleCloseDetail();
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

      {isCreateOpen && (
        <ScheduleClassModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
            showToast.success("Scheduled class created.");
            setIsCreateOpen(false);
            void refetch();
          }}
        />
      )}

      {editingClass && (
        <ScheduleClassModal
          key={editingClass.id}
          isOpen={Boolean(editingClass)}
          onClose={() => setEditingClass(null)}
          initialData={editingClass}
          onSubmit={async (payload) => {
            await updateMutation.mutateAsync({
              id: editingClass.id,
              payload: {
                ...payload,
                cancellationReason: editingClass.cancellationReason ?? null,
              },
            });
            showToast.success("Scheduled class updated.");
            setEditingClass(null);
            void refetch();
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingClass)}
        onClose={() => setDeletingClass(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Scheduled Class"
        itemName={deletingClass?.title}
      />
    </div>
  );
}
