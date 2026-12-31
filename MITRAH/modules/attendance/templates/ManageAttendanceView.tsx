"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ClipboardCheck, Layers, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, Dropdown, EmptyState, ErrorState, Tooltip } from "@/components/ui";
import type { DropdownOption } from "@/components/ui/Dropdown";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../public/animations/empty.json";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import { useBatch, useBatches, useInfiniteBatches } from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { attendanceKeys } from "@/hooks/useAttendance";
import { BatchAttendancePanel } from "../components/BatchAttendancePanel";
import { getCalendarPath } from "../utils/routes";

function formatBatchOption(batch?: {
  id?: string;
  name?: string;
  batchName?: string;
  courseTitle?: string;
}): { id: string; label: string } | null {
  if (!batch?.id) return null;
  const label =
    batch.name ??
    (batch.courseTitle
      ? `${batch.batchName ?? ""} (${batch.courseTitle})`
      : batch.batchName);
  return label ? { id: batch.id, label } : null;
}

export interface ManageAttendanceViewProps {
  title?: string;
  description?: string;
}

export const ManageAttendanceView: React.FC<ManageAttendanceViewProps> = ({
  title = "Attendance",
  description = "Track session attendance sheets and student attendance rates by batch.",
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlBatchId = searchParams.get("batchId")?.trim() || "";
  const rawDateParam = searchParams.get("date")?.trim() || "";
  const urlDateParam = /^\d{4}-\d{2}-\d{2}$/.test(rawDateParam)
    ? rawDateParam
    : undefined;
  const urlClassId = searchParams.get("classId")?.trim() || undefined;

  const queryClient = useQueryClient();
  const [selectedBatchCache, setSelectedBatchCache] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [batchSearch, setBatchSearch] = useState("");
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);

  const updateBatchParam = (nextBatchId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextBatchId) {
      params.set("batchId", nextBatchId);
    } else {
      params.delete("batchId");
    }
    params.delete("date");
    params.delete("classId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearDateParam = () => {
    if (!urlDateParam) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("date");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearClassParam = () => {
    if (!urlClassId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("classId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const {
    data: batchesPages,
    isLoading: isLoadingBatches,
    isFetching: isFetchingBatches,
    isError: isBatchesError,
    refetch: refetchBatches,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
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

  const batches = useMemo(() => {
    const rawItems =
      batchesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const seen = new Set<string>();
    const normalized: { id: string; label: string }[] = [];
    for (const b of rawItems) {
      const formatted = formatBatchOption(
        b as typeof b & { name?: string },
      );
      if (formatted && !seen.has(formatted.id)) {
        seen.add(formatted.id);
        normalized.push(formatted);
      }
    }
    return normalized;
  }, [batchesPages]);

  const { data: defaultBatchRes, isLoading: isLoadingDefaultBatch } =
    useBatches(
      {
        start: 0,
        length: 1,
        isActive: true,
        sortCol: "batchName",
        sortDir: "asc",
        isDropdown: true,
      },
      { enabled: !urlBatchId },
    );

  const defaultBatch = useMemo(() => {
    const first = defaultBatchRes?.data?.items?.[0];
    return formatBatchOption(
      first as (typeof first & { name?: string }) | undefined,
    );
  }, [defaultBatchRes]);

  const effectiveBatchId =
    urlBatchId ||
    selectedBatchCache?.id ||
    defaultBatch?.id ||
    (!debouncedBatchSearch ? batches[0]?.id : "") ||
    "";
  const isSelectedInList = batches.some((b) => b.id === effectiveBatchId);

  const { data: batchDetailRes } = useBatch(effectiveBatchId, undefined, {
    enabled:
      Boolean(urlBatchId) &&
      !isSelectedInList &&
      selectedBatchCache?.id !== effectiveBatchId,
    retry: false,
  });

  const activeBatchLabel =
    batches.find((b) => b.id === effectiveBatchId)?.label ??
    (selectedBatchCache?.id === effectiveBatchId
      ? selectedBatchCache.label
      : undefined) ??
    (defaultBatch?.id === effectiveBatchId ? defaultBatch.label : undefined) ??
    formatBatchOption(batchDetailRes?.data)?.label ??
    batchDetailRes?.data?.batchName;

  const batchOptions = useMemo<DropdownOption<string>[]>(
    () =>
      batches.map((batch) => ({
        value: batch.id,
        label: batch.label,
      })),
    [batches],
  );

  const handleRefresh = async () => {
    await Promise.all([
      refetchBatches(),
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    ]);
  };

  const batchDropdownControl = (
    <div>
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
        Select Batch
      </label>
      <Dropdown<string>
        size="md"
        options={batchOptions}
        value={effectiveBatchId}
        selectedLabel={activeBatchLabel}
        onChange={(val) => {
          const found = batches.find((b) => b.id === val) ?? null;
          setSelectedBatchCache(found);
          updateBatchParam(val);
        }}
        placeholder="Select a batch..."
        leftIcon={<Layers className="w-4 h-4 text-indigo-500" />}
        fullWidth
        align="left"
        searchable
        searchValue={batchSearch}
        onSearchChange={setBatchSearch}
        searchPlaceholder="Search batches..."
        isOptionsLoading={isLoadingBatches}
        hasMore={Boolean(hasNextPage)}
        isLoadingMore={isFetchingNextPage}
        onLoadMore={() => fetchNextPage()}
        emptyMessage="No active batches found"
      />
    </div>
  );

  const isInitialLoad =
    (isLoadingBatches || isLoadingDefaultBatch) &&
    !effectiveBatchId &&
    !debouncedBatchSearch;

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-4 overflow-y-auto">
      <AdminPageHeader
        icon={<ClipboardCheck className="w-6 h-6 stroke-[2.2]" />}
        title={title}
        description={description}
        refreshLabel="Refresh attendance data"
        isFetching={isFetchingBatches}
        onRefresh={handleRefresh}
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

      {isInitialLoad ? (
        <Card className="!border-slate-200/90 p-10 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading batches...
          </p>
        </Card>
      ) : isBatchesError && !effectiveBatchId ? (
        <ErrorState
          title="Unable to load batches"
          description="Could not fetch batches for attendance management."
          onRetry={() => refetchBatches()}
        />
      ) : !effectiveBatchId ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              className="w-24 h-24"
            />
          }
          title="No active batches available"
          description="Once an active batch with scheduled classes is created, you can manage its attendance here."
        />
      ) : (
        <BatchAttendancePanel
          batchId={effectiveBatchId}
          batchName={activeBatchLabel}
          initialDate={urlDateParam}
          classId={urlClassId}
          onClearDateParam={clearDateParam}
          onClearClassParam={clearClassParam}
          batchFilterSlot={batchDropdownControl}
        />
      )}
    </div>
  );
};

export default ManageAttendanceView;
