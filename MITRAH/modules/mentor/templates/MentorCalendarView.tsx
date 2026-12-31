"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ClipboardCheck, Plus, RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import ErrorState from "@/components/ui/ErrorState";
import Tooltip from "@/components/ui/Tooltip";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { getAttendancePath } from "@/modules/attendance/utils/routes";
import {
  useCreateScheduledClass,
  useDeleteScheduledClass,
  useInfiniteScheduledClasses,
  useScheduledClassStatuses,
  useUpdateScheduledClass,
} from "@/hooks/useScheduleClasses";
import { ScheduleClassCalendar } from "@/modules/admin/components/scheduleClasses/ScheduleClassCalendar";
import ScheduleClassModal from "@/modules/admin/components/scheduleClasses/ScheduleClassModal";
import type { ScheduledClass } from "@/types/scheduleClass";
import { showToast } from "@/utils/toast";
import { MentorClassDetailModal } from "../components/schedule/MentorClassDetailModal";
import {
  normalizeScheduledClass,
  useClientTodayIso,
} from "../utils/formatters";

const FALLBACK_STATUSES = [
  { id: 1, name: "Scheduled" },
  { id: 2, name: "Live" },
  { id: 3, name: "Completed" },
  { id: 4, name: "Cancelled" },
];

export interface MentorCalendarViewProps {
  readOnly?: boolean;
}

export default function MentorCalendarView({
  readOnly = false,
}: MentorCalendarViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawDateParam = searchParams.get("date")?.trim() || "";
  const urlFocusDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDateParam)
    ? rawDateParam
    : undefined;
  const urlClassId = searchParams.get("classId")?.trim() || undefined;
  const attendanceActionText = readOnly ? "My Attendance" : "Attendance";
  const attendanceTooltipText = readOnly
    ? "View my class attendance"
    : "View class attendance";
  const todayIso = useClientTodayIso();

  const updateDateParam = useCallback(
    (nextDate: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextDate && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
        params.set("date", nextDate);
        if (nextDate !== urlFocusDate) {
          params.delete("classId");
        }
      } else {
        params.delete("date");
        params.delete("classId");
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams, urlFocusDate],
  );

  const clearClassParam = useCallback(() => {
    if (!urlClassId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("classId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams, urlClassId]);
  const [visibleRange, setVisibleRange] = useState<{
    fromDate: string;
    toDate: string;
  } | null>(null);
  const [selectedClass, setSelectedClass] = useState<ScheduledClass | null>(
    null,
  );
  const [editingClass, setEditingClass] = useState<ScheduledClass | null>(null);
  const [creatingSlot, setCreatingSlot] = useState<{
    classDate: string;
    startTime: string;
    endTime: string;
  } | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingClass, setDeletingClass] = useState<ScheduledClass | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { isResolvingMentorId, isMentorScopeError, refetchMentorScope } =
    useLoggedInMentorScope();

  const { data: statusesRes } = useScheduledClassStatuses();
  const createMutation = useCreateScheduledClass();
  const updateMutation = useUpdateScheduledClass();
  const deleteMutation = useDeleteScheduledClass();
  const statusItems = useMemo(() => {
    const raw = statusesRes?.data;
    if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_STATUSES;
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

  const selectedStatusName = useMemo(
    () =>
      statusFilter === "all"
        ? null
        : (statusItems.find((s) => String(s.id) === statusFilter)?.name ??
          null),
    [statusFilter, statusItems],
  );

  const updateVisibleRange = useCallback(
    (nextRange: { fromDate: string; toDate: string }) => {
      setVisibleRange((prev) =>
        prev?.fromDate === nextRange.fromDate && prev?.toDate === nextRange.toDate
          ? prev
          : nextRange,
      );
    },
    [],
  );

  const handleToggleStatus = useCallback(
    (statusName: string) => {
      const matched = statusItems.find(
        (s) => s.name.toLowerCase() === statusName.toLowerCase(),
      );
      if (!matched) return;
      const nextId = String(matched.id);
      setStatusFilter((prev) => (prev === nextId ? "all" : nextId));
    },
    [statusItems],
  );

  const queryRange = useMemo(
    () =>
      urlFocusDate
        ? { fromDate: urlFocusDate, toDate: urlFocusDate }
        : visibleRange,
    [urlFocusDate, visibleRange],
  );

  const {
    data: classesRes,
    isLoading,
    isFetching,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteScheduledClasses(
    {
      ...queryRange,
      sortCol: "classDate",
      sortDir: "asc",
    },
    100,
    { enabled: Boolean(queryRange), retry: false, refetchOnMount: "always" },
  );

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isError) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage]);

  const classes = useMemo(
    () =>
      (classesRes?.pages.flatMap((page) => page?.data?.items ?? []) ?? []).map(
        normalizeScheduledClass,
      ),
    [classesRes?.pages],
  );

  const filteredClasses = useMemo(
    () =>
      classes.filter((item) => {
        if (selectedStatusName && item.status !== selectedStatusName) {
          return false;
        }
        if (urlFocusDate && item.classDate.slice(0, 10) !== urlFocusDate) {
          return false;
        }
        if (urlClassId && item.id !== urlClassId) {
          return false;
        }
        return true;
      }),
    [classes, selectedStatusName, urlFocusDate, urlClassId],
  );

  const filteredClassTitle = urlClassId
    ? (classes.find((item) => item.id === urlClassId)?.title ??
      "Selected session")
    : undefined;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (isResolvingMentorId || isMentorScopeError) {
        await refetchMentorScope();
      } else {
        await refetch();
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingClass) return;
    try {
      await deleteMutation.mutateAsync(deletingClass.id);
      showToast.success(`Deleted "${deletingClass.title}".`);
      setDeletingClass(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete scheduled class.";
      showToast.error(msg);
    }
  };

  const loading =
    isResolvingMentorId ||
    !queryRange ||
    isLoading ||
    (isFetching && classes.length === 0);

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-5 xl:p-6 2xl:p-8 space-y-4 sm:space-y-5 overflow-y-auto lg:overflow-hidden">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
            <CalendarDays className="w-5 h-5 stroke-[2.2]" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Calendar
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              View and filter your scheduled classes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Tooltip
            content={
              readOnly
                ? "Open my attendance history"
                : "Open batch attendance manager"
            }
          >
            <Link
              href={getAttendancePath(pathname)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-700 py-2.5 px-4 text-xs shadow-2xs transition-all shrink-0"
            >
              <ClipboardCheck className="w-4 h-4 text-indigo-600" />
              <span>{attendanceActionText}</span>
            </Link>
          </Tooltip>
          {!readOnly && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateOpen(true)}
              leftIcon={<Plus className="w-4 h-4 stroke-[2.5]" />}
              className="py-2.5 px-4 shadow-sm shrink-0"
            >
              Schedule Class
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            leftIcon={
              <RefreshCw
                className={`w-4 h-4 ${refreshing || isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
              />
            }
            className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 py-2.5 px-4 shadow-2xs shrink-0"
          >
            Refresh
          </Button>
        </div>
      </header>

      {isError || isMentorScopeError ? (
        <ErrorState
          title="Couldn't load your calendar"
          description={error?.message || "Please try again."}
          onRetry={handleRefresh}
        />
      ) : (
        <ScheduleClassCalendar
          readOnly={readOnly}
          classes={filteredClasses}
          isLoading={loading}
          focusDate={urlFocusDate}
          filteredDate={urlFocusDate}
          filteredClassTitle={filteredClassTitle}
          initialDate={todayIso || undefined}
          activeStatusName={selectedStatusName}
          onToggleStatus={handleToggleStatus}
          onApplyDateFilter={(iso) => updateDateParam(iso)}
          onClearDateFilter={() => updateDateParam(null)}
          onClearClassFilter={clearClassParam}
          onVisibleRangeChange={updateVisibleRange}
          onViewDetails={setSelectedClass}
          onOpenEdit={readOnly ? undefined : setEditingClass}
          onOpenDelete={readOnly ? undefined : setDeletingClass}
          getBatchAttendanceHref={(cls) =>
            getAttendancePath(pathname, {
              batchId: cls.batchId,
              date: cls.classDate,
              classId: cls.id,
            })
          }
          batchAttendanceLabel={attendanceTooltipText}
          onCreateFromSlot={readOnly ? undefined : setCreatingSlot}
        />
      )}

      <MentorClassDetailModal
        selectedClass={selectedClass}
        onClose={() => setSelectedClass(null)}
        batchAttendanceHref={
          selectedClass?.batchId
            ? getAttendancePath(pathname, {
                batchId: selectedClass.batchId,
                date: selectedClass.classDate,
                classId: selectedClass.id,
              })
            : undefined
        }
        batchAttendanceLabel={readOnly ? "My Attendance" : "Class Attendance"}
      />

      {!readOnly && (isCreateOpen || Boolean(creatingSlot)) && (
        <ScheduleClassModal
          isOpen={isCreateOpen || Boolean(creatingSlot)}
          onClose={() => {
            setIsCreateOpen(false);
            setCreatingSlot(null);
          }}
          defaultClassDate={creatingSlot?.classDate}
          defaultStartTime={creatingSlot?.startTime}
          defaultEndTime={creatingSlot?.endTime}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
            showToast.success("Scheduled class created.");
            setIsCreateOpen(false);
            setCreatingSlot(null);
            void refetch();
          }}
        />
      )}

      {!readOnly && editingClass && (
        <ScheduleClassModal
          isOpen={Boolean(editingClass)}
          onClose={() => setEditingClass(null)}
          initialData={editingClass}
          onSubmit={async (payload) => {
            await updateMutation.mutateAsync({
              id: editingClass.id,
              payload,
            });
            showToast.success("Scheduled class updated.");
            setEditingClass(null);
            void refetch();
          }}
        />
      )}

      {!readOnly && (
        <DeleteConfirmModal
          isOpen={Boolean(deletingClass)}
          onClose={() => setDeletingClass(null)}
          onConfirm={handleConfirmDelete}
          isLoading={deleteMutation.isPending}
          title="Delete Scheduled Class"
          itemName={deletingClass?.title}
        />
      )}
    </main>
  );
}
