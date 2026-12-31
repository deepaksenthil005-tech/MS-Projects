"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Layers,
  Loader2,
  MessageSquare,
  RotateCcw,
  Save,
  Search,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CommonTable,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  ProgressBar,
  Tooltip,
} from "@/components/ui";
import type { CommonTableColumn } from "@/components/ui/CommonTable";
import {
  useAttendanceStatuses,
  useClassAttendanceSheet,
  useMarkClassAttendance,
} from "@/hooks/useAttendance";
import { ApiError } from "@/services/api";
import { showToast } from "@/utils/toast";
import type {
  ClassStudentAttendanceItemDto,
  StudentAttendanceEntryDto,
} from "@/types/attendance";
import {
  formatAttendanceDate,
  formatDateTimeShort,
  formatTime12h,
  getAttendanceStatusStyle,
  getInitials,
} from "../utils/statusStyles";

const STATUS_DISPLAY_ORDER: Record<string, number> = {
  present: 1,
  late: 2,
  absent: 3,
  excused: 4,
};

interface StudentDraftEdit {
  attendanceStatusId?: number;
  remarks: string;
}

interface ResolvedAttendanceRow extends ClassStudentAttendanceItemDto {
  currentStatusId?: number;
  currentRemarks: string;
  currentStatusName: string | null;
  isDirty: boolean;
}

export interface ClassAttendanceSheetModalProps {
  scheduledClassId: string | null;
  onClose: () => void;
  tenantId?: number;
}

export const ClassAttendanceSheetModal: React.FC<
  ClassAttendanceSheetModalProps
> = ({ scheduledClassId, onClose, tenantId }) => {
  const [search, setSearch] = useState("");
  const [edits, setEdits] = useState<Record<string, StudentDraftEdit>>({});
  const [expandedRemarksIds, setExpandedRemarksIds] = useState<Set<string>>(
    new Set(),
  );

  const isOpen = Boolean(scheduledClassId);

  const { data: statusesRes, isLoading: isLoadingStatuses } =
    useAttendanceStatuses({ enabled: isOpen });
  const statuses = useMemo(() => {
    const raw = Array.isArray(statusesRes?.data) ? statusesRes.data : [];
    return [...raw].sort((a, b) => {
      const orderA =
        STATUS_DISPLAY_ORDER[a.name.trim().toLowerCase()] ?? 99;
      const orderB =
        STATUS_DISPLAY_ORDER[b.name.trim().toLowerCase()] ?? 99;
      return orderA !== orderB ? orderA - orderB : a.id - b.id;
    });
  }, [statusesRes]);

  const {
    data: sheetRes,
    isLoading: isLoadingSheet,
    isError: isSheetError,
    error: sheetError,
    refetch: refetchSheet,
  } = useClassAttendanceSheet(
    scheduledClassId ?? "",
    tenantId !== undefined ? { tenantId } : undefined,
    { enabled: isOpen, refetchOnMount: "always" },
  );

  const markMutation = useMarkClassAttendance();
  const sheet = sheetRes?.data ?? null;
  const isCancelled =
    (sheet?.classStatus ?? "").trim().toLowerCase() === "cancelled";

  const statusNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of statuses) {
      map.set(s.id, s.name);
    }
    return map;
  }, [statuses]);

  const presentStatus = useMemo(
    () =>
      statuses.find((s) => s.name.trim().toLowerCase() === "present") ?? null,
    [statuses],
  );

  const absentStatus = useMemo(
    () =>
      statuses.find((s) => s.name.trim().toLowerCase() === "absent") ?? null,
    [statuses],
  );

  const resolvedRows = useMemo<ResolvedAttendanceRow[]>(() => {
    const students = sheet?.students ?? [];
    return students.map((student) => {
      const override = edits[student.studentId];
      const serverStatusId = student.attendanceStatusId ?? undefined;
      const serverRemarks = student.remarks ?? "";
      const currentStatusId =
        override !== undefined ? override.attendanceStatusId : serverStatusId;
      const currentRemarks =
        override !== undefined ? override.remarks : serverRemarks;
      const currentStatusName =
        (currentStatusId !== undefined
          ? statusNameById.get(currentStatusId)
          : undefined) ??
        student.statusName ??
        null;

      const isDirty =
        override !== undefined &&
        (currentStatusId !== serverStatusId ||
          currentRemarks.trim() !== serverRemarks.trim());

      return {
        ...student,
        currentStatusId,
        currentRemarks,
        currentStatusName,
        isDirty,
      };
    });
  }, [sheet?.students, edits, statusNameById]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return resolvedRows;
    return resolvedRows.filter(
      (row) =>
        row.studentName.toLowerCase().includes(term) ||
        row.studentEmail.toLowerCase().includes(term),
    );
  }, [resolvedRows, search]);

  const liveCounts = useMemo(() => {
    let marked = 0;
    let present = 0;
    let late = 0;
    let absent = 0;
    let excused = 0;

    for (const row of resolvedRows) {
      if (row.currentStatusId === undefined) continue;
      marked += 1;
      const name = (row.currentStatusName ?? "").trim().toLowerCase();
      if (name === "present") present += 1;
      else if (name === "late") late += 1;
      else if (name === "absent") absent += 1;
      else if (name === "excused") excused += 1;
    }

    const total = sheet?.totalStudents ?? resolvedRows.length;
    const progressPct =
      total > 0 ? Math.min(100, Math.round((marked / total) * 100)) : 0;

    return { total, marked, present, late, absent, excused, progressPct };
  }, [resolvedRows, sheet?.totalStudents]);

  const dirtyEntries = useMemo<StudentAttendanceEntryDto[]>(() => {
    return resolvedRows
      .filter((row) => row.isDirty && row.currentStatusId !== undefined)
      .map((row) => ({
        studentId: row.studentId,
        attendanceStatusId: row.currentStatusId!,
        remarks: row.currentRemarks.trim() || null,
      }));
  }, [resolvedRows]);

  const hasRemarksError = useMemo(
    () => resolvedRows.some((row) => row.currentRemarks.trim().length > 500),
    [resolvedRows],
  );

  const handleSelectStatus = (studentId: string, statusId: number) => {
    if (isCancelled) return;
    const baseStudent = sheet?.students.find((s) => s.studentId === studentId);
    setEdits((prev) => ({
      ...prev,
      [studentId]: {
        attendanceStatusId: statusId,
        remarks: prev[studentId]?.remarks ?? baseStudent?.remarks ?? "",
      },
    }));
  };

  const handleRemarksChange = (studentId: string, value: string) => {
    if (isCancelled) return;
    const baseStudent = sheet?.students.find((s) => s.studentId === studentId);
    setEdits((prev) => ({
      ...prev,
      [studentId]: {
        attendanceStatusId:
          prev[studentId]?.attendanceStatusId ??
          baseStudent?.attendanceStatusId ??
          undefined,
        remarks: value,
      },
    }));
  };

  const toggleRemarksInput = (studentId: string) => {
    setExpandedRemarksIds((prev) => {
      const next = new Set(prev);
      if (next.has(studentId)) next.delete(studentId);
      else next.add(studentId);
      return next;
    });
  };

  const handleMarkAllPresent = () => {
    if (isCancelled || !presentStatus) return;
    const targets = filteredRows.length > 0 ? filteredRows : resolvedRows;
    setEdits((prev) => {
      const next = { ...prev };
      for (const row of targets) {
        next[row.studentId] = {
          attendanceStatusId: presentStatus.id,
          remarks: prev[row.studentId]?.remarks ?? row.remarks ?? "",
        };
      }
      return next;
    });
  };

  const handleMarkUnmarkedAbsent = () => {
    if (isCancelled || !absentStatus) return;
    const targets = filteredRows.length > 0 ? filteredRows : resolvedRows;
    setEdits((prev) => {
      const next = { ...prev };
      for (const row of targets) {
        const currentId =
          prev[row.studentId]?.attendanceStatusId ??
          row.attendanceStatusId ??
          undefined;
        if (currentId === undefined) {
          next[row.studentId] = {
            attendanceStatusId: absentStatus.id,
            remarks: prev[row.studentId]?.remarks ?? row.remarks ?? "",
          };
        }
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!scheduledClassId || dirtyEntries.length === 0) return;
    if (hasRemarksError) {
      showToast.error("Remarks cannot exceed 500 characters.");
      return;
    }

    try {
      await markMutation.mutateAsync({
        scheduledClassId,
        payload: { entries: dirtyEntries },
        tenantId,
      });
      showToast.success(
        `Attendance saved for ${dirtyEntries.length} ${
          dirtyEntries.length === 1 ? "student" : "students"
        }.`,
      );
      setEdits({});
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to save attendance. Please try again.";
      showToast.error(message);
    }
  };

  const handleClose = () => {
    setSearch("");
    setEdits({});
    setExpandedRemarksIds(new Set());
    onClose();
  };

  const statusColumns: CommonTableColumn<ResolvedAttendanceRow>[] =
    statuses.map((status) => {
      const style = getAttendanceStatusStyle(status.name);
      return {
        key: `status-${status.id}`,
        header: (
          <div className="inline-flex items-center justify-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${style.dot}`} />
            <span>{status.name}</span>
          </div>
        ),
        className: "py-2.5 px-2 text-center align-middle whitespace-nowrap",
        render: (row) => {
          const isChecked = row.currentStatusId === status.id;
          return (
            <Tooltip content={`Mark ${row.studentName} as ${status.name}`}>
              <button
                type="button"
                role="radio"
                aria-checked={isChecked}
                aria-label={`Mark ${row.studentName} as ${status.name}`}
                disabled={isCancelled}
                onClick={() => handleSelectStatus(row.studentId, status.id)}
                className="group inline-flex items-center justify-center p-2 rounded-xl hover:bg-slate-100/80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    isChecked
                      ? style.checkboxChecked
                      : style.checkboxUnchecked
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
              </button>
            </Tooltip>
          );
        },
      };
    });

  const columns: CommonTableColumn<ResolvedAttendanceRow>[] = [
    {
      key: "studentName",
      header: "Student",
      className: "py-2.5 px-4 align-middle",
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Avatar
            size="md"
            initials={getInitials(row.studentName)}
            bgColor="bg-indigo-50 border border-indigo-100"
            textColor="text-indigo-700"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Tooltip content={row.studentName}>
                <p className="font-bold text-slate-900 text-sm truncate max-w-[200px]">
                  {row.studentName}
                </p>
              </Tooltip>
              {row.isDirty && (
                <Tooltip content="Unsaved change">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                </Tooltip>
              )}
            </div>
            <Tooltip content={row.studentEmail}>
              <p className="text-xs text-slate-500 truncate max-w-[220px]">
                {row.studentEmail}
              </p>
            </Tooltip>
            {row.markedAt && (
              <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                {formatDateTimeShort(row.markedAt)}
                {row.markedByMentorName ? ` · ${row.markedByMentorName}` : ""}
              </p>
            )}
          </div>
        </div>
      ),
    },
    ...statusColumns,
    {
      key: "remarks",
      header: "Remarks",
      className: "py-2.5 px-4 align-middle w-[230px]",
      render: (row) => (
        <Input
          type="text"
          inputSize="sm"
          value={row.currentRemarks}
          disabled={isCancelled}
          maxLength={510}
          onChange={(e) => handleRemarksChange(row.studentId, e.target.value)}
          placeholder="Add note..."
          leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
          error={
            row.currentRemarks.trim().length > 500
              ? "Max 500 characters"
              : undefined
          }
        />
      ),
    },
  ];

  const isLoading = isLoadingSheet || isLoadingStatuses;
  const unmarkedCount = Math.max(0, liveCounts.total - liveCounts.marked);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="4xl"
      className="!rounded-2xl sm:!rounded-3xl !max-h-[92dvh] sm:!max-h-[88vh]"
      title={
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4 h-4" />
          </span>
          <span className="truncate">
            {sheet ? sheet.classTitle : "Class Attendance Sheet"}
          </span>
        </span>
      }
      subtitle={
        sheet
          ? `${sheet.courseTitle} · ${sheet.batchName}`
          : "Mark or update student attendance for this session"
      }
      bodyClassName="flex-1 flex flex-col overflow-hidden"
    >
      {isLoading ? (
        <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading attendance roster...</p>
        </div>
      ) : isSheetError || !sheet ? (
        <div className="p-6">
          <ErrorState
            title="Unable to load attendance sheet"
            description={
              sheetError instanceof ApiError
                ? sheetError.message
                : "Could not retrieve the student roster for this scheduled class."
            }
            onRetry={() => refetchSheet()}
          />
        </div>
      ) : (
        <>
          {/* Compact session info, inline summary & controls */}
          <div className="px-4 sm:px-6 py-3 border-b border-slate-100 bg-slate-50/70 space-y-2.5 shrink-0">
            {/* Session metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  {formatAttendanceDate(sheet.classDate)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {formatTime12h(sheet.startTime)} –{" "}
                  {formatTime12h(sheet.endTime)}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 font-medium">
                  <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  {sheet.batchName}
                </span>
                {sheet.mentorName && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {sheet.mentorName}
                  </span>
                )}
              </div>

              <Badge
                variant={isCancelled ? "danger" : "primary"}
                size="sm"
                className="shrink-0"
              >
                {sheet.classStatus}
              </Badge>
            </div>

            {isCancelled && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-rose-700">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  This session is Cancelled. Attendance cannot be modified.
                </span>
              </div>
            )}

            {/* Compact inline progress + status counters */}
            <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-extrabold text-slate-800 tabular-nums whitespace-nowrap">
                  {liveCounts.marked}/{liveCounts.total} Marked
                </span>
                <div className="flex-1 sm:w-28 min-w-[72px]">
                  <ProgressBar value={liveCounts.progressPct} height="h-1.5" />
                </div>
                <span className="text-xs font-bold text-indigo-600 tabular-nums">
                  {liveCounts.progressPct}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold tabular-nums">
                <Tooltip content="Marked Present">
                  <Badge variant="success" size="sm" className="gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Present {liveCounts.present}
                  </Badge>
                </Tooltip>
                <Tooltip content="Marked Late">
                  <Badge variant="warning" size="sm" className="gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Late {liveCounts.late}
                  </Badge>
                </Tooltip>
                <Tooltip content="Marked Absent">
                  <Badge variant="danger" size="sm" className="gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Absent {liveCounts.absent}
                  </Badge>
                </Tooltip>
                <Tooltip content="Marked Excused">
                  <Badge variant="primary" size="sm" className="gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                    Excused {liveCounts.excused}
                  </Badge>
                </Tooltip>
              </div>
            </div>

            {sheet.markedCount > sheet.totalStudents && (
              <p className="text-[11px] font-medium text-amber-700 bg-amber-50/80 border border-amber-200 rounded-lg px-2.5 py-1">
                Note: Server recorded {sheet.markedCount} historical entries
                including students no longer active in this batch roster.
              </p>
            )}

            {/* Search & quick-fill actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex-1 sm:max-w-xs">
                <Input
                  type="text"
                  inputSize="sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student..."
                  leftIcon={<Search className="w-4 h-4" />}
                  rightIcon={
                    search ? (
                      <Tooltip content="Clear search">
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="text-slate-400 hover:text-slate-600 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                    ) : undefined
                  }
                />
              </div>

              {!isCancelled && resolvedRows.length > 0 && (
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                  {presentStatus && (
                    <Tooltip content="Set all visible students to Present">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllPresent}
                        leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
                        className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 justify-center"
                      >
                        Mark All Present
                      </Button>
                    </Tooltip>
                  )}
                  {absentStatus && (
                    <Tooltip
                      content={
                        unmarkedCount === 0
                          ? "All students already have a status"
                          : `Mark ${unmarkedCount} unmarked student(s) as Absent`
                      }
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={unmarkedCount === 0}
                        onClick={handleMarkUnmarkedAbsent}
                        className="bg-white justify-center"
                      >
                        Fill Unmarked Absent
                      </Button>
                    </Tooltip>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Student roster body */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5">
            {resolvedRows.length === 0 ? (
              <EmptyState
                icon={<Users className="w-7 h-7" />}
                title="No active students in this batch"
                description={`Assign students to ${sheet.batchName} before marking attendance.`}
              />
            ) : filteredRows.length === 0 ? (
              <EmptyState
                icon={<Search className="w-7 h-7" />}
                title="No matching students"
                description="No active students matched your search filter."
                actionLabel="Clear Search"
                onAction={() => setSearch("")}
              />
            ) : (
              <>
                {/* Desktop table view */}
                <div className="hidden md:block rounded-2xl border border-slate-200/90 overflow-hidden">
                  <CommonTable
                    columns={columns}
                    data={filteredRows}
                    getRowKey={(r) => r.studentId}
                    headClassName="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                    bodyClassName="divide-y divide-slate-100 bg-white"
                    rowClassName={(row) =>
                      row.isDirty
                        ? "bg-indigo-50/30 transition-colors"
                        : "hover:bg-slate-50/60 transition-colors"
                    }
                  />
                </div>

                {/* Mobile card view */}
                <div className="md:hidden space-y-2.5">
                  {filteredRows.map((row) => {
                    const hasRemark = row.currentRemarks.trim().length > 0;
                    const isRemarksOpen =
                      expandedRemarksIds.has(row.studentId) || hasRemark;

                    const statusStyle = getAttendanceStatusStyle(
                      row.currentStatusName,
                    );

                    return (
                      <Card
                        key={row.studentId}
                        className={`p-3 space-y-2.5 transition-colors ${
                          row.isDirty
                            ? "!border-indigo-300 !bg-indigo-50/30"
                            : "!border-slate-200/90"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <Avatar
                              size="sm"
                              initials={getInitials(row.studentName)}
                              bgColor="bg-indigo-50 border border-indigo-100"
                              textColor="text-indigo-700"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-bold text-slate-900 text-sm truncate">
                                  {row.studentName}
                                </p>
                                {row.isDirty && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-500 truncate">
                                {row.studentEmail}
                              </p>
                            </div>
                          </div>

                          <Badge
                            variant={
                              row.currentStatusName
                                ? statusStyle.badgeVariant
                                : "neutral"
                            }
                            size="sm"
                            className="shrink-0"
                          >
                            {row.currentStatusName || "Unmarked"}
                          </Badge>
                        </div>

                        <div
                          className="grid grid-cols-2 gap-2"
                          role="radiogroup"
                          aria-label={`Attendance status for ${row.studentName}`}
                        >
                          {statuses.map((status) => {
                            const isChecked =
                              row.currentStatusId === status.id;
                            const style = getAttendanceStatusStyle(status.name);
                            return (
                              <button
                                key={status.id}
                                type="button"
                                role="radio"
                                aria-checked={isChecked}
                                disabled={isCancelled}
                                onClick={() =>
                                  handleSelectStatus(row.studentId, status.id)
                                }
                                className={`group min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                                  isChecked
                                    ? style.checkboxRowTint
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                                    isChecked
                                      ? style.checkboxChecked
                                      : style.checkboxUnchecked
                                  }`}
                                >
                                  {isChecked && (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  )}
                                </span>
                                <span>{status.name}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleRemarksInput(row.studentId)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>
                              {isRemarksOpen ? "Hide remark" : "Add remark"}
                            </span>
                          </button>

                          {row.markedAt && (
                            <span className="text-[10px] text-slate-400">
                              {formatDateTimeShort(row.markedAt)}
                            </span>
                          )}
                        </div>

                        {isRemarksOpen && (
                          <Input
                            type="text"
                            inputSize="sm"
                            value={row.currentRemarks}
                            disabled={isCancelled}
                            maxLength={510}
                            onChange={(e) =>
                              handleRemarksChange(row.studentId, e.target.value)
                            }
                            placeholder="Optional remark (max 500 chars)..."
                            leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                            error={
                              row.currentRemarks.trim().length > 500
                                ? "Max 500 characters"
                                : undefined
                            }
                          />
                        )}
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Sticky footer */}
          <div className="px-4 sm:px-6 py-3 border-t border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              {dirtyEntries.length > 0 ? (
                <Badge variant="primary" size="md" className="gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {dirtyEntries.length} pending{" "}
                    {dirtyEntries.length === 1 ? "change" : "changes"}
                  </span>
                </Badge>
              ) : (
                <span>Select statuses above to mark or update attendance.</span>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
              {dirtyEntries.length > 0 && (
                <Tooltip content="Discard unsaved changes">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEdits({})}
                    disabled={markMutation.isPending}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Reset
                  </Button>
                </Tooltip>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleClose}
                disabled={markMutation.isPending}
                className="flex-1 sm:flex-initial"
              >
                Close
              </Button>
              {!isCancelled && (
                <Tooltip
                  content={
                    dirtyEntries.length === 0
                      ? "Make a change to save attendance"
                      : `Save ${dirtyEntries.length} attendance ${dirtyEntries.length === 1 ? "change" : "changes"}`
                  }
                >
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                    disabled={
                      dirtyEntries.length === 0 ||
                      markMutation.isPending ||
                      hasRemarksError
                    }
                    isLoading={markMutation.isPending}
                    leftIcon={<Save className="w-3.5 h-3.5" />}
                    className="flex-1 sm:flex-initial"
                  >
                    Save Attendance
                  </Button>
                </Tooltip>
              )}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
};

export default ClassAttendanceSheetModal;
