"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Filter,
  Layers,
  Loader2,
  MessageSquare,
  UserCheck,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CommonTable,
  DatePicker,
  Dropdown,
  EmptyState,
  ErrorState,
  Tabs,
  Tooltip,
} from "@/components/ui";
import type { CommonTableColumn } from "@/components/ui/CommonTable";
import type { DropdownOption } from "@/components/ui/Dropdown";
import Pagination from "@/components/ui/Pagination";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../public/animations/empty.json";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import { useMyAttendance } from "@/hooks/useAttendance";
import { useBatch, useInfiniteBatches } from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ApiError } from "@/services/api";
import type { StudentAttendanceRecordDto } from "@/types/attendance";
import { getCalendarPath } from "../utils/routes";
import {
  formatAttendanceDate,
  formatTime12h,
  getAttendanceStatusStyle,
  getCurrentMonthDateRange,
  getCurrentWeekDateRange,
  getDateBadgeParts,
  getStatusAccentBorder,
} from "../utils/statusStyles";

const PAGE_SIZE = 10;
type StatusFilterValue = "all" | "present" | "late" | "absent" | "excused";

export const StudentAttendanceView: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlBatchId = searchParams.get("batchId")?.trim() || "";
  const rawDateParam = searchParams.get("date")?.trim() || "";
  const urlDateParam = /^\d{4}-\d{2}-\d{2}$/.test(rawDateParam)
    ? rawDateParam
    : "";
  const urlClassId = searchParams.get("classId")?.trim() || "";
  const batchId = urlBatchId || "all";

  const currentWeek = useMemo(() => getCurrentWeekDateRange(), []);
  const currentMonth = useMemo(() => getCurrentMonthDateRange(), []);
  const [selectedBatchCache, setSelectedBatchCache] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [batchSearch, setBatchSearch] = useState("");
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);
  const [fromDate, setFromDate] = useState(
    () => urlDateParam || getCurrentWeekDateRange().fromDate,
  );
  const [toDate, setToDate] = useState(
    () => urlDateParam || getCurrentWeekDateRange().toDate,
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [page, setPage] = useState(1);

  const updateBatchParam = (nextBatchId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextBatchId && nextBatchId !== "all") {
      params.set("batchId", nextBatchId);
    } else {
      params.delete("batchId");
    }
    params.delete("date");
    params.delete("classId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearUrlParams = (keys: ("batchId" | "date" | "classId")[]) => {
    const params = new URLSearchParams(searchParams.toString());
    let changed = false;
    for (const key of keys) {
      if (params.has(key)) {
        params.delete(key);
        changed = true;
      }
    }
    if (!changed) return;
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const applyDateRange = (nextFrom: string, nextTo: string) => {
    setFromDate(nextFrom);
    setToDate(nextTo);
    setPage(1);
    clearUrlParams(["date", "classId"]);
  };

  const isInvalidDateRange = Boolean(fromDate && toDate && toDate < fromDate);
  const activePreset =
    fromDate === currentWeek.fromDate && toDate === currentWeek.toDate
      ? "week"
      : fromDate === currentMonth.fromDate && toDate === currentMonth.toDate
        ? "month"
        : !fromDate && !toDate
          ? "all"
          : "custom";

  const {
    data: batchesPages,
    isLoading: isLoadingBatches,
    fetchNextPage: fetchNextBatches,
    hasNextPage: hasMoreBatches,
    isFetchingNextPage: isFetchingMoreBatches,
  } = useInfiniteBatches(
    {
      search: debouncedBatchSearch.trim() || undefined,
      isActive: true,
      sortCol: "batchName",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
  );

  const batchOptions = useMemo<DropdownOption<string>[]>(() => {
    const items = batchesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const seen = new Set<string>();
    const options: DropdownOption<string>[] = [
      { value: "all", label: "All Assigned Batches" },
    ];
    for (const b of items) {
      const item = b as typeof b & { name?: string };
      const label =
        item.name ??
        (item.courseTitle
          ? `${item.batchName} (${item.courseTitle})`
          : item.batchName);
      if (item.id && label && !seen.has(item.id)) {
        seen.add(item.id);
        options.push({ value: item.id, label });
      }
    }
    return options;
  }, [batchesPages]);

  const isSelectedInList =
    batchId === "all" || batchOptions.some((opt) => opt.value === batchId);

  const { data: selectedBatchDetailRes } = useBatch(batchId, undefined, {
    enabled: batchId !== "all" && !isSelectedInList && !debouncedBatchSearch,
    retry: false,
  });

  const selectedBatchLabel =
    batchOptions.find((opt) => opt.value === batchId)?.label ??
    (selectedBatchCache?.id === batchId
      ? selectedBatchCache.label
      : undefined) ??
    selectedBatchDetailRes?.data?.batchName;

  const {
    data: attendanceRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useMyAttendance(
    {
      batchId: batchId !== "all" ? batchId : undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      start: urlClassId ? 0 : (page - 1) * PAGE_SIZE,
      length: urlClassId ? 50 : PAGE_SIZE,
    },
    { enabled: !isInvalidDateRange, refetchOnMount: "always" },
  );

  const records = useMemo(
    () => attendanceRes?.data?.items ?? [],
    [attendanceRes],
  );
  const classScopedRecords = useMemo(
    () =>
      urlClassId
        ? records.filter((r) => r.scheduledClassId === urlClassId)
        : records,
    [records, urlClassId],
  );
  const activeClassTitle = urlClassId
    ? (classScopedRecords[0]?.classTitle ?? "Selected session")
    : undefined;
  const totalCount = urlClassId
    ? classScopedRecords.length
    : (attendanceRes?.data?.totalCount ?? records.length);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const filteredRecords = useMemo(() => {
    if (statusFilter === "all") return classScopedRecords;
    return classScopedRecords.filter(
      (r) => (r.statusName ?? "").trim().toLowerCase() === statusFilter,
    );
  }, [classScopedRecords, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: classScopedRecords.length,
      present: 0,
      late: 0,
      absent: 0,
      excused: 0,
    };
    for (const r of classScopedRecords) {
      const key = (r.statusName ?? "").trim().toLowerCase();
      if (key === "present") counts.present += 1;
      else if (key === "late") counts.late += 1;
      else if (key === "absent") counts.absent += 1;
      else if (key === "excused") counts.excused += 1;
    }
    return counts;
  }, [classScopedRecords]);

  const columns: CommonTableColumn<StudentAttendanceRecordDto>[] = [
    {
      key: "classTitle",
      header: "Session",
      className: "py-3 px-4",
      render: (row) => {
        const parts = getDateBadgeParts(row.classDate);
        return (
          <div className="flex items-center gap-3 min-w-[230px]">
            <div className="w-11 h-12 rounded-xl bg-indigo-50/90 border border-indigo-100 flex flex-col items-center justify-center shrink-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 leading-none">
                {parts.month}
              </span>
              <span className="text-base font-extrabold text-slate-900 leading-tight tabular-nums">
                {parts.day}
              </span>
            </div>
            <div className="min-w-0 space-y-1">
              <Tooltip content={row.classTitle}>
                <p className="font-bold text-slate-900 text-sm truncate max-w-[240px]">
                  {row.classTitle}
                </p>
              </Tooltip>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="neutral" size="sm" className="gap-1 normal-case">
                  <BookOpen className="w-3 h-3 text-indigo-500" />
                  {row.courseTitle}
                </Badge>
                <Badge variant="primary" size="sm" className="gap-1 normal-case">
                  <Layers className="w-3 h-3" />
                  {row.batchName}
                </Badge>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "classDate",
      header: "Schedule & Mentor",
      className: "py-3 px-4 whitespace-nowrap",
      render: (row) => {
        const parts = getDateBadgeParts(row.classDate);
        return (
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              {parts.weekday ? `${parts.weekday} · ` : ""}
              {formatTime12h(row.startTime)} – {formatTime12h(row.endTime)}
            </p>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <UserCheck className="w-3 h-3 text-slate-400" />
              {row.markedByMentorName || "Academy Staff"}
            </p>
          </div>
        );
      },
    },
    {
      key: "statusName",
      header: "Status",
      className: "py-3 px-4 whitespace-nowrap",
      render: (row) => {
        const style = getAttendanceStatusStyle(row.statusName);
        return (
          <Badge variant={style.badgeVariant} size="md" className="gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            {row.statusName}
          </Badge>
        );
      },
    },
    {
      key: "remarks",
      header: "Remarks",
      className: "py-3 px-4 text-xs text-slate-600 max-w-[280px]",
      render: (row) =>
        row.remarks?.trim() ? (
          <Tooltip content={row.remarks} maxLength={500}>
            <span className="line-clamp-2">{row.remarks}</span>
          </Tooltip>
        ) : (
          <span className="text-slate-400 italic">—</span>
        ),
    },
    {
      key: "calendarAction",
      header: "Calendar",
      className: "py-3 px-4 text-right whitespace-nowrap",
      render: (row) => (
        <Tooltip content="View this class on calendar">
          <Link
            href={getCalendarPath(pathname, {
              date: row.classDate,
              classId: row.scheduledClassId,
            })}
            aria-label={`View ${row.classTitle} on calendar`}
            className="inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/70 transition-all"
          >
            <CalendarDays className="w-4 h-4" />
          </Link>
        </Tooltip>
      ),
    },
  ];

  const hasFilters =
    batchId !== "all" ||
    Boolean(urlClassId) ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    statusFilter !== "all";

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-4 overflow-y-auto">
      <AdminPageHeader
        icon={<ClipboardCheck className="w-6 h-6 stroke-[2.2]" />}
        title="My Attendance"
        description="Track your attendance across scheduled sessions and assigned batches."
        refreshLabel="Refresh attendance history"
        isFetching={isFetching}
        onRefresh={() => refetch()}
        extraActions={
          <Tooltip content="Open class calendar">
            <Link
              href={getCalendarPath(pathname)}
              className="inline-flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-700 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all"
            >
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <span>Calendar</span>
            </Link>
          </Tooltip>
        }
      />

      {/* Unified Filter Card */}
      <Card className="!border-slate-200/90 overflow-hidden">
        {/* Top Date Presets & Active Context Chips */}
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <Tabs<"week" | "month" | "all" | "custom">
            variant="pills"
            size="sm"
            activeTab={activePreset}
            onChange={(tab) => {
              if (tab === "week") {
                applyDateRange(currentWeek.fromDate, currentWeek.toDate);
              } else if (tab === "month") {
                applyDateRange(currentMonth.fromDate, currentMonth.toDate);
              } else if (tab === "all") {
                applyDateRange("", "");
              }
            }}
            className="self-start"
            tabs={[
              { id: "week", label: "This Week" },
              { id: "month", label: "This Month" },
              { id: "all", label: "All Time" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {urlClassId && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 border border-violet-200 text-xs font-bold text-violet-700 max-w-[220px]">
                <span className="truncate">Class: {activeClassTitle}</span>
                <Tooltip content="Show all sessions">
                  <button
                    type="button"
                    onClick={() => clearUrlParams(["classId"])}
                    aria-label="Clear specific class filter"
                    className="p-0.5 rounded hover:bg-violet-100 text-violet-600 hover:text-violet-900 transition cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Tooltip>
              </span>
            )}
            {fromDate && toDate && fromDate === toDate && (
              <Badge variant="primary" size="md">
                Date: {formatAttendanceDate(fromDate)}
              </Badge>
            )}
            {(hasFilters || fromDate || toDate) && (
              <Tooltip content="Reset all filters">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatusFilter("all");
                    setFromDate("");
                    setToDate("");
                    setPage(1);
                    clearUrlParams(["batchId", "date", "classId"]);
                  }}
                  leftIcon={<X className="w-3.5 h-3.5" />}
                  className="bg-white"
                >
                  Clear Filters
                </Button>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Batch, Status & Date Controls */}
        <div className="px-4 py-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Select Batch
            </label>
            <Dropdown<string>
              size="md"
              options={batchOptions}
              value={batchId}
              selectedLabel={selectedBatchLabel}
              onChange={(val) => {
                const matched = batchOptions.find((opt) => opt.value === val);
                setSelectedBatchCache(
                  matched ? { id: matched.value, label: matched.label } : null,
                );
                updateBatchParam(val);
                setPage(1);
              }}
              fullWidth
              align="left"
              leftIcon={<Layers className="w-4 h-4 text-indigo-500" />}
              searchable
              searchValue={batchSearch}
              onSearchChange={setBatchSearch}
              searchPlaceholder="Search batches..."
              isOptionsLoading={isLoadingBatches}
              hasMore={Boolean(hasMoreBatches)}
              isLoadingMore={isFetchingMoreBatches}
              onLoadMore={() => fetchNextBatches()}
              emptyMessage="No assigned batches found"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Status
            </label>
            <Dropdown<StatusFilterValue>
              size="md"
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              fullWidth
              align="left"
              leftIcon={<Filter className="w-4 h-4 text-indigo-500" />}
              options={[
                {
                  value: "all",
                  label: "All Statuses",
                  badge: statusCounts.all,
                  icon: <span className="w-2 h-2 rounded-full bg-slate-400" />,
                },
                {
                  value: "present",
                  label: "Present",
                  badge: statusCounts.present,
                  icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
                },
                {
                  value: "late",
                  label: "Late",
                  badge: statusCounts.late,
                  icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
                },
                {
                  value: "absent",
                  label: "Absent",
                  badge: statusCounts.absent,
                  icon: <span className="w-2 h-2 rounded-full bg-rose-500" />,
                },
                {
                  value: "excused",
                  label: "Excused",
                  badge: statusCounts.excused,
                  icon: <span className="w-2 h-2 rounded-full bg-sky-500" />,
                },
              ]}
            />
          </div>

          <div>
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
                setPage(1);
                clearUrlParams(["date"]);
              }}
              clearable
            />
          </div>

          <div>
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
                setPage(1);
                clearUrlParams(["date"]);
              }}
              clearable
            />
          </div>
        </div>
      </Card>

      {/* Records List */}
      {isInvalidDateRange ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
          To date cannot be earlier than from date.
        </div>
      ) : isLoading ? (
        <Card className="!border-slate-200/90 p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading your attendance history...
          </p>
        </Card>
      ) : isError ? (
        <ErrorState
          title="Unable to load attendance history"
          description={
            error instanceof ApiError
              ? error.message
              : "Could not retrieve your attendance records."
          }
          onRetry={() => refetch()}
        />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              className="w-28 h-28"
            />
          }
          title={
            activePreset === "week" && records.length === 0
              ? "No attendance marked this week"
              : "No attendance records found"
          }
          description={
            statusFilter !== "all" && records.length > 0
              ? `No ${statusFilter} records found on this page.`
              : hasFilters
                ? "Try switching to This Month or All Time to see past attendance records."
                : "Once your mentor marks attendance for your scheduled classes, records will appear here."
          }
          actionLabel={
            statusFilter !== "all" && records.length > 0
              ? "Show All Statuses"
              : hasFilters
                ? "View All History"
                : undefined
          }
          onAction={
            statusFilter !== "all" && records.length > 0
              ? () => setStatusFilter("all")
              : hasFilters
                ? () => {
                    setStatusFilter("all");
                    setFromDate("");
                    setToDate("");
                    setPage(1);
                    clearUrlParams(["batchId", "date", "classId"]);
                  }
                : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {/* Desktop table */}
          <Card className="hidden md:block !border-slate-200/90 overflow-hidden">
            <CommonTable
              columns={columns}
              data={filteredRecords}
              getRowKey={(r) => r.attendanceId}
              headClassName="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500"
              bodyClassName="divide-y divide-slate-100 bg-white"
              rowClassName="hover:bg-slate-50/70 transition-colors"
            />
          </Card>

          {/* Mobile card list */}
          <div className="md:hidden space-y-2.5">
            {filteredRecords.map((row) => {
              const parts = getDateBadgeParts(row.classDate);
              const style = getAttendanceStatusStyle(row.statusName);
              const accent = getStatusAccentBorder(row.statusName);
              return (
                <Card
                  key={row.attendanceId}
                  className={`!border-slate-200/90 p-3.5 space-y-2.5 ${accent}`}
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
                          {row.classTitle}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {row.courseTitle} · {row.batchName}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={style.badgeVariant}
                      size="sm"
                      className="gap-1.5 shrink-0"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                      />
                      {row.statusName}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        {parts.weekday ? `${parts.weekday} · ` : ""}
                        {formatTime12h(row.startTime)} –{" "}
                        {formatTime12h(row.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        {row.markedByMentorName || "Academy Staff"}
                      </span>
                    </div>
                    <Tooltip content="View this class on calendar">
                      <Link
                        href={getCalendarPath(pathname, {
                          date: row.classDate,
                          classId: row.scheduledClassId,
                        })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/70 transition-all shrink-0"
                      >
                        <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Calendar</span>
                      </Link>
                    </Tooltip>
                  </div>

                  {row.remarks?.trim() && (
                    <div className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="leading-relaxed break-words">
                        {row.remarks}
                      </p>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          {!urlClassId && totalPages > 1 && (
            <Card className="!border-slate-200/90 px-4 py-3">
              <Pagination
                page={page}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={PAGE_SIZE}
                isLoading={isFetching}
                onPageChange={setPage}
                itemLabel="records"
                variant="numbered"
                showPageNumbers
              />
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentAttendanceView;
