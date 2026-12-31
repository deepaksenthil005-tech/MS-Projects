"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Edit2,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  useBatch,
  useBatchStatuses,
  useBatchStudents,
  useRemoveStudentFromBatch,
  useUpdateBatch,
} from "@/hooks/useBatches";
import {
  useCreateScheduledClass,
  useScheduledClasses,
} from "@/hooks/useScheduleClasses";
import {
  useCourseSyllabus,
  useUpdateCourseSyllabusCompletion,
} from "@/hooks/useCourseSyllabus";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { showToast } from "@/utils/toast";
import Button from "@/components/ui/Button";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import CommonTable, { CommonTableColumn } from "@/components/ui/CommonTable";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Tabs from "@/components/ui/Tabs";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../public/animations/empty.json";
import BatchModal from "@/modules/admin/components/batches/BatchModal";
import BatchAssignStudentsPanel from "@/modules/admin/components/batches/BatchAssignStudentsPanel";
import ScheduleClassModal from "@/modules/admin/components/scheduleClasses/ScheduleClassModal";
import { BatchAttendancePanel } from "@/modules/attendance/components/BatchAttendancePanel";
import { ClassAttendanceSheetModal } from "@/modules/attendance/components/ClassAttendanceSheetModal";
import {
  MentorBatchRosterSection,
  type MentorBatchStudentRow,
} from "@/modules/mentor/components/batches/MentorBatchRosterSection";
import type {
  BatchStudentResponseDto,
  UpdateBatchRequestDto,
} from "@/types/batch";
import type { CreateScheduledClassPayload } from "@/types/scheduleClass";

const PAGE_SIZE = 10;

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

function getInitials(name?: string | null): string {
  if (!name) return "ST";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function getStatusPillClass(status: string, isActive: boolean): string {
  if (!isActive) {
    return "bg-slate-100 text-slate-500 border-slate-200";
  }
  const lower = (status || "").toLowerCase();
  if (
    lower.includes("active") ||
    lower.includes("ongoing") ||
    lower.includes("running")
  ) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (lower.includes("upcoming") || lower.includes("planned")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (lower.includes("complete") || lower.includes("closed")) {
    return "bg-slate-100 text-slate-700 border-slate-200";
  }
  if (lower.includes("cancel")) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-indigo-50 text-indigo-700 border-indigo-200";
}

export function BatchDetailSkeleton() {
  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 animate-pulse">
      <div className="h-4 w-32 bg-slate-200 rounded" />
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-200 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3 w-36 bg-slate-100 rounded" />
            <div className="h-6 w-64 max-w-full bg-slate-200 rounded" />
          </div>
        </div>
        <div className="h-2.5 w-full max-w-md bg-slate-100 rounded-full" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-5 h-52" />
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 h-72" />
      </div>
    </div>
  );
}

export interface BatchDetailPageProps {
  batchId: string;
  readOnly?: boolean;
  hideStudents?: boolean;
  basePath?: string;
}

export default function BatchDetailPage({
  batchId,
  readOnly = false,
  hideStudents = false,
  basePath = "/admin",
}: BatchDetailPageProps) {
  const [activeTab, setActiveTab] = useState<
    "students" | "classes" | "syllabus" | "attendance"
  >(hideStudents ? "classes" : "students");
  const [attendanceClassId, setAttendanceClassId] = useState<string | null>(
    null,
  );
  const [completingSyllabusId, setCompletingSyllabusId] = useState<
    string | null
  >(null);
  const [expandedSyllabusIds, setExpandedSyllabusIds] = useState<Set<string>>(
    new Set(),
  );

  const toggleSyllabusExpand = (id: string) => {
    setExpandedSyllabusIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [page, setPage] = useState(1);

  const [removingStudentId, setRemovingStudentId] = useState<string | null>(
    null,
  );
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  const {
    data: batchRes,
    isLoading: isLoadingBatch,
    isFetching: isFetchingBatch,
    isError: isBatchError,
    refetch: refetchBatch,
  } = useBatch(batchId, undefined, { retry: !readOnly });

  const batch = batchRes?.data ?? null;

  const { data: statusesRes } = useBatchStatuses({ enabled: !readOnly });
  const statuses = useMemo(
    () => (Array.isArray(statusesRes?.data) ? statusesRes.data : []),
    [statusesRes],
  );

  const {
    data: studentsRes,
    isLoading: isLoadingStudents,
    isFetching: isFetchingStudents,
    isError: isStudentsError,
    refetch: refetchStudents,
  } = useBatchStudents(
    batchId,
    {
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
    },
    { enabled: Boolean(batchId) && !hideStudents, retry: !readOnly },
  );

  const updateMutation = useUpdateBatch();
  const removeMutation = useRemoveStudentFromBatch();
  const createScheduleMutation = useCreateScheduledClass();
  const updateSyllabusCompletionMutation = useUpdateCourseSyllabusCompletion();

  const {
    data: syllabusRes,
    isLoading: isLoadingSyllabus,
    isFetching: isFetchingSyllabus,
    refetch: refetchSyllabus,
  } = useCourseSyllabus(
    {
      courseId: batch?.courseId,
      batchId: batch?.id,
      isActive: true,
      start: 0,
      length: 10,
      sortCol: "sortOrder",
      sortDir: "asc",
    },
    { enabled: Boolean(batch?.courseId && batch?.id), retry: !readOnly },
  );

  const syllabusItems = useMemo(
    () => syllabusRes?.data?.items ?? [],
    [syllabusRes],
  );

  const completedSyllabusCount = useMemo(
    () =>
      syllabusItems.filter((item) =>
        item.batchProgresses?.some(
          (bp) => bp.batchId === batch?.id && bp.isCompleted,
        ),
      ).length,
    [syllabusItems, batch?.id],
  );

  const syllabusPct =
    syllabusItems.length > 0
      ? Math.round((completedSyllabusCount / syllabusItems.length) * 100)
      : 0;

  const handleToggleSyllabusCompletion = async (
    courseSyllabusId: string,
    title: string,
    nextCompleted: boolean,
  ) => {
    if (!batch) return;
    setCompletingSyllabusId(courseSyllabusId);
    try {
      await updateSyllabusCompletionMutation.mutateAsync({
        payload: {
          batchId: batch.id,
          courseSyllabusId,
          isCompleted: nextCompleted,
        },
      });
      showToast.success(
        `Marked "${title}" as ${nextCompleted ? "completed" : "upcoming"}.`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update syllabus progress.";
      showToast.error(msg);
    } finally {
      setCompletingSyllabusId(null);
    }
  };

  const {
    data: scheduledClassesRes,
    isLoading: isLoadingClasses,
    isFetching: isFetchingClasses,
    refetch: refetchClasses,
  } = useScheduledClasses(
    {
      batchId,
      start: 0,
      length: 10,
      sortCol: "date",
      sortDir: "asc",
    },
    { enabled: Boolean(batchId), retry: !readOnly },
  );

  const scheduledClasses = useMemo(
    () => scheduledClassesRes?.data?.items ?? [],
    [scheduledClassesRes],
  );
  const totalScheduledCount = scheduledClassesRes?.data?.totalCount ?? 0;

  const handleScheduleClassSubmit = async (
    payload: CreateScheduledClassPayload,
  ) => {
    await createScheduleMutation.mutateAsync(payload);
    showToast.success("Class scheduled successfully.");
  };

  const assignedStudents = useMemo(
    () => studentsRes?.data?.items ?? [],
    [studentsRes],
  );
  const totalCount = studentsRes?.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const statusOptions: DropdownOption<string>[] = useMemo(
    () =>
      statuses.map((s) => ({
        value: String(s.id),
        label: s.name,
      })),
    [statuses],
  );

  const handleRemove = async (studentId: string, studentName: string) => {
    if (!batch) return;
    setRemovingStudentId(studentId);
    try {
      await removeMutation.mutateAsync({ batchId: batch.id, studentId });
      showToast.success(`${studentName || "Student"} removed from batch.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to remove student.";
      showToast.error(msg);
    } finally {
      setRemovingStudentId(null);
    }
  };

  const handleStatusChange = async (nextStatusId: number) => {
    if (!batch || batch.batchStatusId === nextStatusId) return;
    try {
      await updateMutation.mutateAsync({
        id: batch.id,
        payload: {
          courseId: batch.courseId,
          batchName: batch.batchName,
          batchCode: batch.batchCode,
          description: batch.description,
          mode: batch.mode,
          locationId: batch.locationId ?? null,
          batchStatusId: nextStatusId,
          startDate: batch.startDate.slice(0, 10),
          endDate: batch.endDate ? batch.endDate.slice(0, 10) : null,
          hasSeatingAllocation: batch.hasSeatingAllocation,
          totalSeats: batch.totalSeats,
          isActive: batch.isActive,
        },
      });
      showToast.success(`Status updated for "${batch.batchName}".`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update batch status.";
      showToast.error(msg);
    }
  };

  const handleUpdateBatch = async (
    id: string,
    payload: UpdateBatchRequestDto,
  ) => {
    await updateMutation.mutateAsync({ id, payload });
    showToast.success("Batch updated successfully.");
  };

  const columns: CommonTableColumn<BatchStudentResponseDto>[] = [
    {
      key: "student",
      header: "Student",
      className: "py-3.5 px-5",
      render: (student) => (
        <Link
          href={`/admin/students/${student.studentId}`}
          className="group flex items-center gap-3 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition-colors">
            {getInitials(student.studentName)}
          </div>
          <div className="min-w-0">
            <Tooltip content={student.studentName}>
              <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 truncate max-w-[260px] transition-colors">
                {student.studentName}
              </p>
            </Tooltip>
            <Tooltip content={student.studentEmail}>
              <p className="text-xs text-slate-500 truncate max-w-[260px]">
                {student.studentEmail}
              </p>
            </Tooltip>
          </div>
        </Link>
      ),
    },
    {
      key: "assignedAt",
      header: "Assigned On",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (student) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {formatDate(student.assignedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-3.5 px-5 text-right whitespace-nowrap",
      render: (student) => (
        <Tooltip content="Remove from batch">
          <button
            type="button"
            disabled={removingStudentId === student.studentId}
            onClick={() => handleRemove(student.studentId, student.studentName)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
            aria-label={`Remove ${student.studentName}`}
          >
            {removingStudentId === student.studentId ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        </Tooltip>
      ),
    },
  ];

  if (isLoadingBatch) {
    return <BatchDetailSkeleton />;
  }

  if (isBatchError || !batch) {
    return (
      <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-4">
        <Link
          href={`${basePath}/batches`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Batches</span>
        </Link>
        <ErrorState
          title="Could not load batch"
          description="Unable to fetch batch details. Please try again."
          onRetry={() => refetchBatch()}
        />
      </div>
    );
  }

  const totalSeats = batch.hasSeatingAllocation ? (batch.totalSeats ?? 0) : 0;
  const occupiedSeats = batch.hasSeatingAllocation
    ? batch.allocatedSeatsCount || batch.studentCount || 0
    : 0;
  const fillPct =
    totalSeats > 0
      ? Math.min(100, Math.round((occupiedSeats / totalSeats) * 100))
      : 0;
  const barColor =
    fillPct >= 100
      ? "bg-rose-500"
      : fillPct >= 80
        ? "bg-amber-500"
        : "bg-indigo-600";
  const hasActiveSearch = Boolean(debouncedSearch.trim());

  return (
    <div className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      {/* Breadcrumb & Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`${basePath}/batches`}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-2xs transition shrink-0"
            aria-label="Back to Batches"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Link
                href={`${basePath}/batches`}
                className="hover:text-indigo-600 transition-colors"
              >
                Batches
              </Link>
              <span>/</span>
              <span className="text-slate-600 truncate">{batch.batchName}</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
              {batch.batchName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {readOnly ? (
            <span
              className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold border ${getStatusPillClass(
                batch.status,
                batch.isActive,
              )}`}
            >
              {batch.status}
            </span>
          ) : (
            statusOptions.length > 0 && (
              <Dropdown
                options={statusOptions}
                value={String(batch.batchStatusId)}
                onChange={(nextId) => handleStatusChange(Number(nextId))}
                disabled={updateMutation.isPending}
                trigger={
                  <button
                    type="button"
                    disabled={updateMutation.isPending}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${getStatusPillClass(
                      batch.status,
                      batch.isActive,
                    )}`}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : null}
                    <span>{batch.status}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>
                }
              />
            )
          )}

          <Tooltip
            content={
              hideStudents
                ? "Refresh batch, classes & syllabus"
                : "Refresh batch, roster, classes & syllabus"
            }
          >
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                void Promise.all([
                  refetchBatch(),
                  ...(!hideStudents ? [refetchStudents()] : []),
                  refetchClasses(),
                  refetchSyllabus(),
                ]);
              }}
              disabled={
                isFetchingBatch ||
                (!hideStudents && isFetchingStudents) ||
                isFetchingClasses ||
                isFetchingSyllabus
              }
              leftIcon={
                <RefreshCw
                  className={`w-4 h-4 ${isFetchingBatch || (!hideStudents && isFetchingStudents) || isFetchingClasses || isFetchingSyllabus ? "animate-spin text-indigo-600" : "text-slate-500"}`}
                />
              }
              className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl"
            >
              Refresh
            </Button>
          </Tooltip>

          {!readOnly && (
            <>
              <Button
                variant="outline"
                size="md"
                onClick={() => setEditModalOpen(true)}
                leftIcon={<Edit2 className="w-4 h-4 text-slate-600" />}
                className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl"
              >
                Edit Batch
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={() => setScheduleModalOpen(true)}
                leftIcon={<CalendarClock className="w-4 h-4" />}
                className="px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl"
              >
                Schedule Class
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Batch Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 shrink-0">
              <Layers className="w-5 h-5 stroke-[2.2]" />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`${basePath}/courses/${batch.courseId}`}
                  className="text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
                >
                  {batch.courseTitle}
                </Link>
                {batch.batchCode && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-mono text-xs font-bold tracking-wide">
                    {batch.batchCode}
                  </span>
                )}
              </div>

              {batch.description && (
                <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
                  {batch.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 pt-0.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                  {batch.mode === "Online" ? (
                    <Video className="w-3.5 h-3.5 text-indigo-500" />
                  ) : batch.mode === "Hybrid" ? (
                    <Layers className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  {batch.mode}
                </span>

                {(batch.locationName || batch.location) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    {batch.locationName || batch.location}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(batch.startDate)}
                  {batch.endDate ? ` – ${formatDate(batch.endDate)}` : ""}
                </span>

                {!hideStudents && (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Armchair className="w-3.5 h-3.5 text-slate-400" />
                    {batch.hasSeatingAllocation && totalSeats > 0
                      ? `${occupiedSeats} / ${totalSeats} seats (${fillPct}%)`
                      : `Open seating · ${totalCount} ${totalCount === 1 ? "student" : "students"}`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!hideStudents && batch.hasSeatingAllocation && totalSeats > 0 && (
            <div className="w-full md:w-56 shrink-0 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">Capacity</span>
                <span className="font-bold text-slate-800 tabular-nums">
                  {batch.availableSeatsCount != null
                    ? `${batch.availableSeatsCount} left`
                    : `${fillPct}%`}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs: Students, Scheduled Classes, Syllabus & Attendance */}
      <Tabs<"students" | "classes" | "syllabus" | "attendance">
        variant="underline"
        activeTab={activeTab}
        onChange={setActiveTab}
        className="overflow-x-auto whitespace-nowrap"
        tabs={[
          ...(hideStudents
            ? []
            : [
                {
                  id: "students" as const,
                  label: readOnly ? "Students List" : "Students & Assignment",
                  count: totalCount,
                  icon: <Users className="w-4 h-4" />,
                },
              ]),
          {
            id: "classes",
            label: "Scheduled Classes",
            count: totalScheduledCount,
            icon: <CalendarClock className="w-4 h-4" />,
          },
          {
            id: "syllabus",
            label: "Syllabus & Progress",
            count: syllabusItems.length,
            icon: <ListChecks className="w-4 h-4" />,
          },
          {
            id: "attendance",
            label: "Attendance",
            icon: <ClipboardCheck className="w-4 h-4" />,
          },
        ]}
      />

      {!hideStudents && activeTab === "students" ? (
        readOnly ? (
          isLoadingStudents ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-12 flex flex-col items-center justify-center gap-3 shadow-xs">
              <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
              <p className="text-sm font-medium text-slate-500">
                Loading batch students...
              </p>
            </div>
          ) : isStudentsError ? (
            <ErrorState
              title="Failed to load batch students"
              description="Unable to fetch assigned students for this batch."
              onRetry={() => refetchStudents()}
            />
          ) : (
            <MentorBatchRosterSection
              students={assignedStudents as MentorBatchStudentRow[]}
              totalCount={totalCount}
              page={Math.min(page, totalPages)}
              totalPages={totalPages}
              pageSize={PAGE_SIZE}
              search={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              onPageChange={setPage}
            />
          )
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Assign Approved Students */}
            <div className="xl:col-span-4 xl:sticky xl:top-6 rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Assign Students
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Approved course enrolments
                    </p>
                  </div>
                </div>

                {batch.hasSeatingAllocation &&
                  batch.availableSeatsCount != null && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      {batch.availableSeatsCount} left
                    </span>
                  )}
              </div>

              <BatchAssignStudentsPanel batch={batch} variant="card" />
            </div>

            {/* Assigned Students Roster (Unified Card) */}
            <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden min-w-0">
              <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Assigned Students ({totalCount})
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Manage students enrolled in this batch
                    </p>
                  </div>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search roster..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                  {search && (
                    <Tooltip content="Clear search">
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setPage(1);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        aria-label="Clear roster search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              </div>

              {isLoadingStudents ? (
                <div className="p-12 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
                  <p className="text-sm font-medium text-slate-500">
                    Loading assigned students...
                  </p>
                </div>
              ) : isStudentsError ? (
                <div className="p-6">
                  <ErrorState
                    title="Failed to load batch students"
                    description="Unable to fetch assigned students for this batch."
                    onRetry={() => refetchStudents()}
                    className="border-0 shadow-none my-0"
                  />
                </div>
              ) : assignedStudents.length === 0 ? (
                <EmptyState
                  animation={
                    <LottieAnimation
                      animationData={emptyAnimation}
                      width={160}
                      height={160}
                      loop
                    />
                  }
                  title={
                    hasActiveSearch
                      ? "No matching students"
                      : "No students in this batch yet"
                  }
                  description={
                    hasActiveSearch
                      ? "No assigned students match your search query."
                      : "Select approved students from the Assign Students panel to add them to this batch."
                  }
                  actionLabel={hasActiveSearch ? "Clear Search" : undefined}
                  onAction={
                    hasActiveSearch
                      ? () => {
                          setSearch("");
                          setPage(1);
                        }
                      : undefined
                  }
                  className="border-0 shadow-none bg-transparent py-10 sm:py-12"
                />
              ) : (
                <div
                  className={`transition-opacity duration-200 ${
                    isFetchingStudents ? "opacity-75" : "opacity-100"
                  }`}
                >
                  {/* Mobile Card List */}
                  <div className="md:hidden divide-y divide-slate-100">
                    {assignedStudents.map((student) => (
                      <div
                        key={student.id}
                        className="p-4 flex items-center justify-between gap-3"
                      >
                        <Link
                          href={`/admin/students/${student.studentId}`}
                          className="group flex items-center gap-3 min-w-0 flex-1"
                        >
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition-colors">
                            {getInitials(student.studentName)}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <Tooltip content={student.studentName}>
                              <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 truncate transition-colors">
                                {student.studentName}
                              </p>
                            </Tooltip>
                            <Tooltip content={student.studentEmail}>
                              <p className="text-xs text-slate-500 truncate">
                                {student.studentEmail}
                              </p>
                            </Tooltip>
                            <p className="text-[11px] text-slate-400 inline-flex items-center gap-1 pt-0.5">
                              <Calendar className="w-3 h-3" />
                              {formatDate(student.assignedAt)}
                            </p>
                          </div>
                        </Link>

                        <Tooltip content="Remove from batch">
                          <button
                            type="button"
                            disabled={removingStudentId === student.studentId}
                            onClick={() =>
                              handleRemove(
                                student.studentId,
                                student.studentName,
                              )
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
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block">
                    <CommonTable
                      columns={columns}
                      data={assignedStudents}
                      getRowKey={(item) => item.id}
                      headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
                      bodyClassName="divide-y divide-slate-100"
                      rowClassName="hover:bg-slate-50/70 transition-colors"
                    />
                  </div>

                  <div className="px-4 sm:px-5 border-t border-slate-100">
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      totalCount={totalCount}
                      pageSize={PAGE_SIZE}
                      isLoading={isFetchingStudents}
                      onPageChange={setPage}
                      itemLabel="students"
                      variant="numbered"
                      showPageNumbers
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      ) : activeTab === "classes" ? (
        /* Scheduled Classes Tab */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Scheduled Classes ({totalScheduledCount})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Upcoming and past sessions for this batch
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href={
                  readOnly
                    ? `${basePath}/schedule-classes`
                    : `${basePath}/schedule-classes?batchId=${batch.id}`
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
              >
                <span>Open in Schedule Classes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {/* <Button
                variant="primary"
                size="sm"
                onClick={() => setScheduleModalOpen(true)}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Schedule Class
              </Button> */}
            </div>
          </div>

          {isLoadingClasses ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Loading scheduled classes...</span>
            </div>
          ) : scheduledClasses.length === 0 ? (
            <div className="p-10 text-center space-y-2.5">
              <CalendarClock className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                No classes scheduled for this batch yet
              </p>
              <p className="text-xs text-slate-500">
                {readOnly
                  ? "Scheduled sessions assigned to this batch will appear here."
                  : "Schedule a session with a mentor to get started."}
              </p>
              {!readOnly && (
                <div className="pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setScheduleModalOpen(true)}
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Schedule First Class
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {scheduledClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {cls.title}
                      </p>
                      {cls.courseSyllabusTitle && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium max-w-[220px]">
                          <ListChecks className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {cls.courseSyllabusTitle}
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(cls.classDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {cls.startTime} – {cls.endTime}
                      </span>
                      {cls.mentorName && (
                        <span className="truncate">
                          Mentor:{" "}
                          <strong className="font-semibold text-slate-700">
                            {cls.mentorName}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    {cls.status !== "Cancelled" && (
                      <Tooltip content="Mark or edit class attendance">
                        <button
                          type="button"
                          onClick={() => setAttendanceClassId(cls.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Attendance</span>
                        </button>
                      </Tooltip>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold shrink-0">
                      {cls.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === "attendance" ? (
        <BatchAttendancePanel batchId={batch.id} batchName={batch.batchName} />
      ) : (
        /* Syllabus & Progress Tab */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ListChecks className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Course Syllabus & Batch Progress ({completedSyllabusCount}/
                  {syllabusItems.length})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Track topic completion for {batch.batchName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {syllabusItems.length > 0 && (
                <div className="w-36 sm:w-44 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-500">Progress</span>
                    <span className="text-emerald-700 font-bold tabular-nums">
                      {syllabusPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${syllabusPct}%` }}
                    />
                  </div>
                </div>
              )}

              <Link
                href={`${basePath}/courses/${batch.courseId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition shrink-0"
              >
                <span>{readOnly ? "View Course" : "Manage in Course"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {isLoadingSyllabus ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Loading syllabus progress...</span>
            </div>
          ) : syllabusItems.length === 0 ? (
            <div className="p-10 text-center space-y-2.5">
              <ListChecks className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                No syllabus topics added for this course yet
              </p>
              <p className="text-xs text-slate-500">
                {readOnly
                  ? "Syllabus topics will appear here once configured for this course."
                  : "Add syllabus topics in the course page to track progress here."}
              </p>
              {!readOnly && (
                <div className="pt-1">
                  <Link
                    href={`${basePath}/courses/${batch.courseId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition"
                  >
                    <span>Go to Course Syllabus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 sm:p-5 space-y-2.5 bg-slate-50/40">
              {syllabusItems.map((topic, idx) => {
                const progress = topic.batchProgresses?.find(
                  (bp) => bp.batchId === batch.id,
                );
                const isCompleted = Boolean(progress?.isCompleted);
                const isUpdatingThis = completingSyllabusId === topic.id;
                const stepNumber = String(topic.sortOrder || idx + 1).padStart(
                  2,
                  "0",
                );
                const canExpand = Boolean(
                  topic.description ||
                  (isCompleted && progress?.completedByMentorName),
                );
                const isExpanded = expandedSyllabusIds.has(topic.id);

                return (
                  <div
                    key={topic.id}
                    className={`rounded-2xl border bg-white transition-all overflow-hidden ${
                      isExpanded
                        ? "border-indigo-200 shadow-sm"
                        : "border-slate-200/90 shadow-2xs hover:border-slate-300"
                    }`}
                  >
                    <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={!canExpand}
                        onClick={() =>
                          canExpand && toggleSyllabusExpand(topic.id)
                        }
                        aria-expanded={canExpand ? isExpanded : undefined}
                        className={`flex items-center gap-3.5 min-w-0 flex-1 text-left ${
                          canExpand ? "cursor-pointer" : "cursor-default"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 border ${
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

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                              {topic.title}
                            </p>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold shrink-0">
                              <Clock className="w-3 h-3 text-indigo-500" />
                              {topic.durationMinutes} mins
                            </span>
                          </div>

                          {topic.description && !isExpanded && (
                            <p className="text-xs text-slate-500 line-clamp-1 break-words [overflow-wrap:anywhere]">
                              {topic.description}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-12 sm:pl-0">
                        {hideStudents ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 ${
                              isCompleted
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isCompleted ? "Completed" : "Upcoming"}
                            </span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdatingThis}
                            onClick={() =>
                              handleToggleSyllabusCompletion(
                                topic.id,
                                topic.title,
                                !isCompleted,
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 disabled:opacity-60 ${
                              isCompleted
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                            }`}
                          >
                            {isUpdatingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isCompleted ? "Completed" : "Mark Done"}
                            </span>
                          </button>
                        )}

                        {canExpand && (
                          <>
                            <span className="h-5 w-px bg-slate-200 hidden sm:inline-block" />
                            <Tooltip
                              content={
                                isExpanded
                                  ? "Collapse details"
                                  : "Expand details"
                              }
                            >
                              <button
                                type="button"
                                onClick={() => toggleSyllabusExpand(topic.id)}
                                aria-expanded={isExpanded}
                                aria-label={
                                  isExpanded
                                    ? `Collapse ${topic.title}`
                                    : `Expand ${topic.title}`
                                }
                                className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                                  isExpanded
                                    ? "bg-indigo-50 text-indigo-600"
                                    : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            </Tooltip>
                          </>
                        )}
                      </div>
                    </div>

                    {canExpand && isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-5 py-3.5 sm:pl-[4.5rem] space-y-2.5">
                        {topic.description && (
                          <div className="flex items-start gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            <p className="flex-1 min-w-0 text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                              {topic.description}
                            </p>
                          </div>
                        )}

                        {isCompleted && progress?.completedByMentorName && (
                          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <UserCheck className="w-3.5 h-3.5" />
                            Covered by {progress.completedByMentorName}
                            {progress.completedAt
                              ? ` · ${formatDate(progress.completedAt)}`
                              : ""}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!readOnly && editModalOpen && (
        <BatchModal
          key={batch.id}
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          initialData={batch}
          statuses={statuses}
          onCreate={async () => {}}
          onUpdate={handleUpdateBatch}
        />
      )}

      {!readOnly && scheduleModalOpen && (
        <ScheduleClassModal
          key={`schedule-${batch.id}`}
          isOpen={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          defaultCourseId={batch.courseId}
          defaultCourseTitle={batch.courseTitle}
          defaultBatchId={batch.id}
          defaultBatchName={batch.batchName}
          onSubmit={handleScheduleClassSubmit}
        />
      )}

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
