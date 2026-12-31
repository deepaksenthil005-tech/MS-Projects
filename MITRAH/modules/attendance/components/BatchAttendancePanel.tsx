"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Loader2,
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
  DatePicker,
  EmptyState,
  ErrorState,
  Input,
  ProgressBar,
  Tabs,
  Tooltip,
} from "@/components/ui";
import type { CommonTableColumn } from "@/components/ui/CommonTable";
import Pagination from "@/components/ui/Pagination";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../public/animations/empty.json";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useBatchClassAttendanceHistory,
  useBatchStudentAttendanceSummary,
} from "@/hooks/useAttendance";
import { ApiError } from "@/services/api";
import type {
  BatchClassAttendanceSummaryDto,
  StudentBatchAttendanceSummaryDto,
} from "@/types/attendance";
import { ClassAttendanceSheetModal } from "./ClassAttendanceSheetModal";
import { getCalendarPath } from "../utils/routes";
import {
  formatAttendanceDate,
  formatDateTimeShort,
  formatTime12h,
  getAttendancePercentageStyle,
  getCurrentMonthDateRange,
  getCurrentWeekDateRange,
  getDateBadgeParts,
  getInitials,
} from "../utils/statusStyles";

const PAGE_SIZE = 10;

export interface BatchAttendancePanelProps {
  batchId: string;
  batchName?: string;
  tenantId?: number;
  initialDate?: string;
  classId?: string;
  onClearDateParam?: () => void;
  onClearClassParam?: () => void;
  batchFilterSlot?: React.ReactNode;
}

export const BatchAttendancePanel: React.FC<BatchAttendancePanelProps> = ({
  batchId,
  tenantId,
  initialDate,
  classId,
  onClearDateParam,
  onClearClassParam,
  batchFilterSlot,
}) => {
  const pathname = usePathname();
  const validInitialDate =
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : "";
  const currentWeek = useMemo(() => getCurrentWeekDateRange(), []);
  const currentMonth = useMemo(() => getCurrentMonthDateRange(), []);
  const [subTab, setSubTab] = useState<"classes" | "students">("classes");
  const [fromDate, setFromDate] = useState(
    () => validInitialDate || getCurrentWeekDateRange().fromDate,
  );
  const [toDate, setToDate] = useState(
    () => validInitialDate || getCurrentWeekDateRange().toDate,
  );
  const [classPage, setClassPage] = useState(1);

  const [studentSearch, setStudentSearch] = useState("");
  const debouncedStudentSearch = useDebouncedValue(studentSearch, 350);
  const [studentPage, setStudentPage] = useState(1);

  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [prevBatchId, setPrevBatchId] = useState(batchId);

  if (prevBatchId !== batchId) {
    setPrevBatchId(batchId);
    setClassPage(1);
    setStudentPage(1);
    setStudentSearch("");
    setActiveClassId(null);
  }

  const isInvalidDateRange = Boolean(fromDate && toDate && toDate < fromDate);
  const activePreset =
    fromDate === currentWeek.fromDate && toDate === currentWeek.toDate
      ? "week"
      : fromDate === currentMonth.fromDate && toDate === currentMonth.toDate
        ? "month"
        : !fromDate && !toDate
          ? "all"
          : "custom";

  const applyDateRange = (nextFrom: string, nextTo: string) => {
    setFromDate(nextFrom);
    setToDate(nextTo);
    setClassPage(1);
    onClearDateParam?.();
    onClearClassParam?.();
  };

  const {
    data: classHistoryRes,
    isLoading: isLoadingClasses,
    isFetching: isFetchingClasses,
    isError: isClassesError,
    error: classesError,
    refetch: refetchClasses,
  } = useBatchClassAttendanceHistory(
    batchId,
    {
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      start: classId ? 0 : (classPage - 1) * PAGE_SIZE,
      length: classId ? 50 : PAGE_SIZE,
      tenantId,
    },
    { enabled: Boolean(batchId) && !isInvalidDateRange },
  );

  const {
    data: studentSummaryRes,
    isLoading: isLoadingStudents,
    isFetching: isFetchingStudents,
    isError: isStudentsError,
    error: studentsError,
    refetch: refetchStudents,
  } = useBatchStudentAttendanceSummary(
    batchId,
    {
      search: debouncedStudentSearch.trim() || undefined,
      start: (studentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      tenantId,
    },
    { enabled: Boolean(batchId) },
  );

  const classRows = useMemo(
    () => classHistoryRes?.data?.items ?? [],
    [classHistoryRes],
  );
  const visibleClassRows = useMemo(
    () =>
      classId
        ? classRows.filter((row) => row.scheduledClassId === classId)
        : classRows,
    [classId, classRows],
  );
  const activeClassTitle = classId
    ? (visibleClassRows[0]?.title ?? "Selected session")
    : undefined;
  const totalClassCount = classId
    ? visibleClassRows.length
    : (classHistoryRes?.data?.totalCount ?? classRows.length);
  const totalClassPages = Math.max(1, Math.ceil(totalClassCount / PAGE_SIZE));

  const studentRows = useMemo(
    () => studentSummaryRes?.data?.items ?? [],
    [studentSummaryRes],
  );
  const totalStudentCount =
    studentSummaryRes?.data?.totalCount ?? studentRows.length;
  const totalStudentPages = Math.max(
    1,
    Math.ceil(totalStudentCount / PAGE_SIZE),
  );

  const classColumns: CommonTableColumn<BatchClassAttendanceSummaryDto>[] = [
    {
      key: "title",
      header: "Scheduled Session",
      className: "py-3 px-4",
      render: (row) => {
        const parts = getDateBadgeParts(row.classDate);
        return (
          <div className="flex items-center gap-3 min-w-[220px]">
            <div className="w-11 h-12 rounded-xl bg-indigo-50/90 border border-indigo-100 flex flex-col items-center justify-center shrink-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 leading-none">
                {parts.month}
              </span>
              <span className="text-base font-extrabold text-slate-900 leading-tight tabular-nums">
                {parts.day}
              </span>
            </div>
            <div className="min-w-0 space-y-0.5">
              <Tooltip content={row.title}>
                <p className="font-bold text-slate-900 text-sm leading-snug truncate max-w-[240px]">
                  {row.title}
                </p>
              </Tooltip>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {parts.weekday ? `${parts.weekday} · ` : ""}
                  {formatTime12h(row.startTime)} – {formatTime12h(row.endTime)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                  {row.mentorName || "Mentor"}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "classStatus",
      header: "Session Status",
      className: "py-3 px-4 whitespace-nowrap",
      render: (row) => (
        <Badge
          variant={
            row.classStatus.toLowerCase() === "completed"
              ? "success"
              : row.classStatus.toLowerCase() === "live"
                ? "warning"
                : "primary"
          }
          size="sm"
        >
          {row.classStatus}
        </Badge>
      ),
    },
    {
      key: "markedCount",
      header: "Completion",
      className: "py-3 px-4 whitespace-nowrap",
      render: (row) => {
        const pct =
          row.totalBatchStudents > 0
            ? Math.min(
                100,
                Math.round((row.markedCount / row.totalBatchStudents) * 100),
              )
            : 0;
        return (
          <div className="w-32 space-y-1">
            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span className="text-slate-800">
                {row.markedCount}/{row.totalBatchStudents}
              </span>
              <span
                className={
                  row.markedCount > 0 ? "text-indigo-600" : "text-slate-400"
                }
              >
                {pct}%
              </span>
            </div>
            <ProgressBar
              value={pct}
              height="h-1.5"
              gradient={
                pct === 100
                  ? "from-emerald-500 to-teal-500"
                  : "from-indigo-600 to-violet-500"
              }
            />
            {row.lastMarkedAt ? (
              <p className="text-[10px] text-slate-400 leading-none">
                Updated {formatDateTimeShort(row.lastMarkedAt)}
              </p>
            ) : (
              <p className="text-[10px] text-amber-600 font-medium leading-none">
                Not marked yet
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "breakdown",
      header: "Attendance Breakdown",
      className: "py-3 px-4 whitespace-nowrap",
      render: (row) =>
        row.markedCount === 0 ? (
          <Badge variant="neutral" size="sm">
            Pending Marking
          </Badge>
        ) : (
          <div className="flex items-center gap-1.5 tabular-nums">
            <Tooltip content={`Present: ${row.presentCount}`}>
              <Badge variant="success" size="sm">
                P {row.presentCount}
              </Badge>
            </Tooltip>
            <Tooltip content={`Late: ${row.lateCount}`}>
              <Badge variant="warning" size="sm">
                L {row.lateCount}
              </Badge>
            </Tooltip>
            <Tooltip content={`Absent: ${row.absentCount}`}>
              <Badge variant="danger" size="sm">
                A {row.absentCount}
              </Badge>
            </Tooltip>
            <Tooltip content={`Excused: ${row.excusedCount}`}>
              <Badge variant="primary" size="sm">
                E {row.excusedCount}
              </Badge>
            </Tooltip>
          </div>
        ),
    },
    {
      key: "actions",
      header: "Action",
      className: "py-3 px-4 text-right whitespace-nowrap",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Tooltip content="View this class on calendar">
            <Link
              href={getCalendarPath(pathname, {
                date: row.classDate,
                classId: row.scheduledClassId,
              })}
              aria-label={`View ${row.title} on calendar`}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/70 transition-all"
            >
              <CalendarDays className="w-3.5 h-3.5" />
            </Link>
          </Tooltip>
          <Tooltip
            content={
              row.markedCount > 0
                ? "View or update attendance sheet"
                : "Mark attendance for this session"
            }
          >
            <Button
              variant={row.markedCount > 0 ? "outline" : "primary"}
              size="sm"
              onClick={() => setActiveClassId(row.scheduledClassId)}
              leftIcon={<ClipboardCheck className="w-3.5 h-3.5" />}
            >
              {row.markedCount > 0 ? "Edit Sheet" : "Take Attendance"}
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ];

  const studentColumns: CommonTableColumn<StudentBatchAttendanceSummaryDto>[] =
    [
      {
        key: "studentName",
        header: "Student",
        className: "py-3 px-4",
        render: (row) => (
          <div className="flex items-center gap-2.5 min-w-[190px]">
            <Avatar
              size="md"
              initials={getInitials(row.studentName)}
              bgColor="bg-indigo-50 border border-indigo-100"
              textColor="text-indigo-700"
            />
            <div className="min-w-0">
              <Tooltip content={row.studentName}>
                <p className="font-bold text-slate-900 text-sm truncate max-w-[200px]">
                  {row.studentName}
                </p>
              </Tooltip>
              <Tooltip content={row.studentEmail}>
                <p className="text-xs text-slate-500 truncate max-w-[200px]">
                  {row.studentEmail}
                </p>
              </Tooltip>
            </div>
          </div>
        ),
      },
      {
        key: "totalClassesMarked",
        header: "Marked",
        className:
          "py-3 px-4 text-center font-bold text-slate-700 tabular-nums whitespace-nowrap",
        render: (row) => row.totalClassesMarked,
      },
      {
        key: "presentCount",
        header: "Present",
        className: "py-3 px-4 text-center whitespace-nowrap",
        render: (row) => (
          <Badge variant="success" size="sm" className="min-w-8 tabular-nums">
            {row.presentCount}
          </Badge>
        ),
      },
      {
        key: "lateCount",
        header: "Late",
        className: "py-3 px-4 text-center whitespace-nowrap",
        render: (row) => (
          <Badge variant="warning" size="sm" className="min-w-8 tabular-nums">
            {row.lateCount}
          </Badge>
        ),
      },
      {
        key: "absentCount",
        header: "Absent",
        className: "py-3 px-4 text-center whitespace-nowrap",
        render: (row) => (
          <Badge variant="danger" size="sm" className="min-w-8 tabular-nums">
            {row.absentCount}
          </Badge>
        ),
      },
      {
        key: "excusedCount",
        header: "Excused",
        className: "py-3 px-4 text-center whitespace-nowrap",
        render: (row) => (
          <Badge variant="primary" size="sm" className="min-w-8 tabular-nums">
            {row.excusedCount}
          </Badge>
        ),
      },
      {
        key: "attendancePercentage",
        header: "Attendance %",
        className: "py-3 px-4 whitespace-nowrap",
        render: (row) => {
          const pct = Math.min(100, Math.max(0, row.attendancePercentage));
          const style = getAttendancePercentageStyle(pct);
          return (
            <Tooltip
              content={`${row.presentCount + row.lateCount} Present/Late out of ${row.totalClassesMarked} marked classes`}
            >
              <div className="w-32 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                  <span className={style.text}>{pct.toFixed(1)}%</span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {pct >= 85 ? "Good" : pct >= 70 ? "Fair" : "Low"}
                  </span>
                </div>
                <ProgressBar
                  value={pct}
                  height="h-1.5"
                  gradient={style.barGradient}
                />
              </div>
            </Tooltip>
          );
        },
      },
    ];

  return (
    <Card className="!border-slate-200/90 overflow-hidden">
      {/* Top Tabs + Quick Range Bar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs<"classes" | "students">
          variant="pills"
          size="sm"
          activeTab={subTab}
          onChange={setSubTab}
          className="self-start"
          tabs={[
            {
              id: "classes",
              label: "Session History",
              count: totalClassCount,
              icon: <CalendarClock className="w-3.5 h-3.5" />,
            },
            {
              id: "students",
              label: "Student Summary",
              count: totalStudentCount,
              icon: <Users className="w-3.5 h-3.5" />,
            },
          ]}
        />

        {subTab === "classes" ? (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {classId && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 border border-violet-200 text-xs font-bold text-violet-700 max-w-[220px]">
                <span className="truncate">Class: {activeClassTitle}</span>
                {onClearClassParam && (
                  <Tooltip content="Show all sessions in date range">
                    <button
                      type="button"
                      onClick={onClearClassParam}
                      aria-label="Clear specific class filter"
                      className="p-0.5 rounded hover:bg-violet-100 text-violet-600 hover:text-violet-900 transition cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Tooltip>
                )}
              </span>
            )}
            {fromDate && toDate && fromDate === toDate && (
              <Badge variant="primary" size="md">
                Date: {formatAttendanceDate(fromDate)}
              </Badge>
            )}
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200/80 gap-1 shadow-2xs">
              {(
                [
                  {
                    id: "week",
                    label: "This Week",
                    onClick: () =>
                      applyDateRange(currentWeek.fromDate, currentWeek.toDate),
                  },
                  {
                    id: "month",
                    label: "This Month",
                    onClick: () =>
                      applyDateRange(currentMonth.fromDate, currentMonth.toDate),
                  },
                  {
                    id: "all",
                    label: "All Dates",
                    onClick: () => applyDateRange("", ""),
                  },
                ] as const
              ).map((preset) => {
                const active = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={preset.onClick}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <Badge variant="neutral" size="md" className="self-start sm:self-auto">
            {totalStudentCount}{" "}
            {totalStudentCount === 1 ? "active student" : "active students"}
          </Badge>
        )}
      </div>

      {/* Unified Filter Bar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-white flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-end flex-wrap gap-3 flex-1">
          {batchFilterSlot && (
            <div className="w-full sm:w-64">{batchFilterSlot}</div>
          )}

          {subTab === "classes" ? (
            <>
              <div className="w-full sm:w-[215px]">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  From Date
                </label>
                <DatePicker
                  size="md"
                  placeholder="From date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(val) => {
                    setFromDate(val);
                    setClassPage(1);
                    onClearDateParam?.();
                  }}
                  clearable
                />
              </div>

              <div className="w-full sm:w-[215px]">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  To Date
                </label>
                <DatePicker
                  size="md"
                  placeholder="To date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(val) => {
                    setToDate(val);
                    setClassPage(1);
                    onClearDateParam?.();
                  }}
                  clearable
                />
              </div>
            </>
          ) : (
            <div className="w-full sm:w-72">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Search Student
              </label>
              <Input
                type="text"
                inputSize="md"
                value={studentSearch}
                onChange={(e) => {
                  setStudentSearch(e.target.value);
                  setStudentPage(1);
                }}
                placeholder="Search by name or email..."
                leftIcon={<Search className="w-4 h-4" />}
                rightIcon={
                  studentSearch ? (
                    <Tooltip content="Clear search">
                      <button
                        type="button"
                        onClick={() => {
                          setStudentSearch("");
                          setStudentPage(1);
                        }}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer"
                        aria-label="Clear student search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  ) : undefined
                }
              />
            </div>
          )}
        </div>

        {subTab === "classes" && (fromDate || toDate) && (
          <Tooltip content="Clear date filter to show all sessions">
            <Button
              variant="outline"
              size="md"
              onClick={() => applyDateRange("", "")}
              leftIcon={<X className="w-4 h-4" />}
              className="bg-white self-start sm:self-auto shrink-0"
            >
              Clear Dates
            </Button>
          </Tooltip>
        )}
      </div>

      {subTab === "classes" ? (
        <div className="p-3.5 sm:p-4 space-y-3">
          {isInvalidDateRange ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              To date cannot be earlier than from date.
            </div>
          ) : isLoadingClasses ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <p className="text-xs sm:text-sm font-medium">
                Loading class attendance history...
              </p>
            </div>
          ) : isClassesError ? (
            <ErrorState
              title="Failed to load attendance history"
              description={
                classesError instanceof ApiError
                  ? classesError.message
                  : "Unable to load scheduled classes for this batch."
              }
              onRetry={() => refetchClasses()}
            />
          ) : visibleClassRows.length === 0 ? (
            <EmptyState
              animation={
                <LottieAnimation
                  animationData={emptyAnimation}
                  className="w-24 h-24"
                />
              }
              title={
                classId
                  ? "Filtered class not found in this range"
                  : activePreset === "week"
                    ? "No classes scheduled this week"
                    : "No scheduled classes found"
              }
              description={
                classId
                  ? "Clear the class or date filter to view all scheduled sessions for this batch."
                  : activePreset === "week"
                    ? "Switch to This Month or All Dates to view attendance for other sessions."
                    : "Active non-cancelled sessions for this batch in this date range will appear here."
              }
              actionLabel={
                classId || fromDate || toDate ? "Show All Sessions" : undefined
              }
              onAction={
                classId || fromDate || toDate
                  ? () => applyDateRange("", "")
                  : undefined
              }
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block rounded-xl border border-slate-200/80 overflow-hidden">
                <CommonTable
                  columns={classColumns}
                  data={visibleClassRows}
                  getRowKey={(r) => r.scheduledClassId}
                  headClassName="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  bodyClassName="divide-y divide-slate-100 bg-white"
                  rowClassName="hover:bg-slate-50/70 transition-colors"
                />
              </div>

              {/* Mobile / Tablet Card List */}
              <div className="lg:hidden space-y-2.5">
                {visibleClassRows.map((row) => {
                  const parts = getDateBadgeParts(row.classDate);
                  const pct =
                    row.totalBatchStudents > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (row.markedCount / row.totalBatchStudents) * 100,
                          ),
                        )
                      : 0;
                  return (
                    <Card
                      key={row.scheduledClassId}
                      className="!border-slate-200/90 p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-12 rounded-xl bg-indigo-50/90 border border-indigo-100 flex flex-col items-center justify-center shrink-0">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 leading-none">
                              {parts.month}
                            </span>
                            <span className="text-base font-extrabold text-slate-900 leading-tight tabular-nums">
                              {parts.day}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">
                              {row.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {parts.weekday ? `${parts.weekday} · ` : ""}
                              {formatTime12h(row.startTime)} –{" "}
                              {formatTime12h(row.endTime)}
                            </p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <UserCheck className="w-3 h-3 text-slate-400" />
                              {row.mentorName || "Mentor"}
                            </p>
                          </div>
                        </div>

                        <Badge variant="primary" size="sm" className="shrink-0">
                          {row.classStatus}
                        </Badge>
                      </div>

                      <div className="space-y-1.5 bg-slate-50/80 rounded-xl p-2.5 border border-slate-100">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-medium inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
                            Marked:{" "}
                            <strong className="text-slate-900 tabular-nums">
                              {row.markedCount}/{row.totalBatchStudents}
                            </strong>
                          </span>
                          <span className="font-bold text-indigo-600 tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <ProgressBar value={pct} height="h-1.5" />
                      </div>

                      {row.markedCount > 0 ? (
                        <div className="grid grid-cols-4 gap-1.5 text-center text-[11px] font-bold tabular-nums">
                          <div className="rounded-lg bg-emerald-50 py-1 text-emerald-700 border border-emerald-100">
                            P {row.presentCount}
                          </div>
                          <div className="rounded-lg bg-amber-50 py-1 text-amber-700 border border-amber-100">
                            L {row.lateCount}
                          </div>
                          <div className="rounded-lg bg-rose-50 py-1 text-rose-700 border border-rose-100">
                            A {row.absentCount}
                          </div>
                          <div className="rounded-lg bg-sky-50 py-1 text-sky-700 border border-sky-100">
                            E {row.excusedCount}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] font-semibold text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5 text-center border border-slate-100">
                          Attendance not marked yet
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Button
                          variant={row.markedCount > 0 ? "outline" : "primary"}
                          size="sm"
                          fullWidth
                          onClick={() => setActiveClassId(row.scheduledClassId)}
                          leftIcon={<ClipboardCheck className="w-3.5 h-3.5" />}
                          className="flex-1"
                        >
                          {row.markedCount > 0
                            ? "Edit Attendance Sheet"
                            : "Take Attendance"}
                        </Button>
                        <Tooltip content="View this class on calendar">
                          <Link
                            href={getCalendarPath(pathname, {
                              date: row.classDate,
                              classId: row.scheduledClassId,
                            })}
                            aria-label={`View ${row.title} on calendar`}
                            className="inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/70 transition-all shrink-0"
                          >
                            <CalendarDays className="w-4 h-4" />
                          </Link>
                        </Tooltip>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {!classId && totalClassPages > 1 && (
                <Pagination
                  page={classPage}
                  totalPages={totalClassPages}
                  totalCount={totalClassCount}
                  pageSize={PAGE_SIZE}
                  isLoading={isFetchingClasses}
                  onPageChange={setClassPage}
                  itemLabel="classes"
                  variant="numbered"
                  showPageNumbers
                />
              )}
            </>
          )}
        </div>
      ) : (
        <div className="p-3.5 sm:p-4 space-y-3">
          {isLoadingStudents ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <p className="text-xs sm:text-sm font-medium">
                Loading student attendance summary...
              </p>
            </div>
          ) : isStudentsError ? (
            <ErrorState
              title="Failed to load student summary"
              description={
                studentsError instanceof ApiError
                  ? studentsError.message
                  : "Unable to load student attendance summary."
              }
              onRetry={() => refetchStudents()}
            />
          ) : studentRows.length === 0 ? (
            <EmptyState
              animation={
                <LottieAnimation
                  animationData={emptyAnimation}
                  className="w-24 h-24"
                />
              }
              title="No students found"
              description={
                debouncedStudentSearch
                  ? "No active students matched your search."
                  : "No active students are assigned to this batch yet."
              }
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block rounded-xl border border-slate-200/80 overflow-hidden">
                <CommonTable
                  columns={studentColumns}
                  data={studentRows}
                  getRowKey={(r) => r.studentId}
                  headClassName="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  bodyClassName="divide-y divide-slate-100 bg-white"
                  rowClassName="hover:bg-slate-50/70 transition-colors"
                />
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2.5">
                {studentRows.map((row) => {
                  const pct = Math.min(
                    100,
                    Math.max(0, row.attendancePercentage),
                  );
                  const style = getAttendancePercentageStyle(pct);
                  return (
                    <Card
                      key={row.studentId}
                      className="!border-slate-200/90 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            size="sm"
                            initials={getInitials(row.studentName)}
                            bgColor="bg-indigo-50 border border-indigo-100"
                            textColor="text-indigo-700"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">
                              {row.studentName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {row.studentEmail}
                            </p>
                          </div>
                        </div>

                        <Badge
                          variant={style.badgeVariant}
                          size="sm"
                          className="tabular-nums shrink-0"
                        >
                          {pct.toFixed(1)}%
                        </Badge>
                      </div>

                      <ProgressBar
                        value={pct}
                        height="h-1.5"
                        gradient={style.barGradient}
                      />

                      <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-bold tabular-nums">
                        <div className="rounded-lg bg-slate-50 py-1 text-slate-700">
                          <div className="text-[10px] text-slate-400">Marked</div>
                          {row.totalClassesMarked}
                        </div>
                        <div className="rounded-lg bg-emerald-50 py-1 text-emerald-700">
                          <div className="text-[10px] text-emerald-600">P</div>
                          {row.presentCount}
                        </div>
                        <div className="rounded-lg bg-amber-50 py-1 text-amber-700">
                          <div className="text-[10px] text-amber-600">L</div>
                          {row.lateCount}
                        </div>
                        <div className="rounded-lg bg-rose-50 py-1 text-rose-700">
                          <div className="text-[10px] text-rose-600">A</div>
                          {row.absentCount}
                        </div>
                        <div className="rounded-lg bg-sky-50 py-1 text-sky-700">
                          <div className="text-[10px] text-sky-600">E</div>
                          {row.excusedCount}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {totalStudentPages > 1 && (
                <Pagination
                  page={studentPage}
                  totalPages={totalStudentPages}
                  totalCount={totalStudentCount}
                  pageSize={PAGE_SIZE}
                  isLoading={isFetchingStudents}
                  onPageChange={setStudentPage}
                  itemLabel="students"
                  variant="numbered"
                  showPageNumbers
                />
              )}
            </>
          )}
        </div>
      )}

      {activeClassId && (
        <ClassAttendanceSheetModal
          key={activeClassId}
          scheduledClassId={activeClassId}
          tenantId={tenantId}
          onClose={() => setActiveClassId(null)}
        />
      )}
    </Card>
  );
};

export default BatchAttendancePanel;
