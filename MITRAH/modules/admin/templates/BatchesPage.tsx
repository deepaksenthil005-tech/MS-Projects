"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Columns2, Layers, LayoutGrid, Table2 } from "lucide-react";
import {
  useBatches,
  useBatchStatuses,
  useCreateBatch,
  useDeleteBatch,
  useUpdateBatch,
} from "@/hooks/useBatches";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { useAdminListState } from "@/hooks/useAdminListState";
import { showToast } from "@/utils/toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import ViewModeToggle from "@/modules/admin/components/shared/ViewModeToggle";
import BatchFilters, {
  BatchSortOption,
  BatchStatusFilter,
} from "@/modules/admin/components/batches/BatchFilters";
import BatchTable from "@/modules/admin/components/batches/BatchTable";
import BatchCardGrid from "@/modules/admin/components/batches/BatchCardGrid";
import BatchSplitView from "@/modules/admin/components/batches/BatchSplitView";
import BatchModal from "@/modules/admin/components/batches/BatchModal";
import type {
  BatchResponseDto,
  CreateBatchRequestDto,
  UpdateBatchRequestDto,
} from "@/types/batch";
import { DeliveryModeEnum } from "@/types/mode";

const PAGE_SIZE = 10;

type BatchViewMode = "split" | "grid" | "table";

export interface BatchesPageProps {
  readOnly?: boolean;
  hideStudents?: boolean;
  basePath?: string;
}

export default function BatchesPage({
  readOnly = false,
  hideStudents = false,
  basePath = "/admin",
}: BatchesPageProps = {}) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<BatchViewMode>(
    hideStudents ? "grid" : "split",
  );
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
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
  } = useAdminListState<BatchStatusFilter, BatchSortOption>({
    defaultStatus: "all",
    defaultSort: "createdAt-desc",
  });

  const { data: statusesRes } = useBatchStatuses();
  const statuses = useMemo(
    () => (Array.isArray(statusesRes?.data) ? statusesRes.data : []),
    [statusesRes],
  );

  const parsedLocationId =
    locationFilter !== "all" ? Number(locationFilter) : undefined;

  const { isResolvingMentorId, isMentorScopeError, refetchMentorScope } =
    useLoggedInMentorScope();

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useBatches(
    {
      start: (currentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      statusId: statusFilter === "all" ? undefined : statusFilter,
      mode: modeFilter === "all" ? undefined : modeFilter,
      courseId: courseFilter === "all" ? undefined : courseFilter,
      locationId:
        parsedLocationId !== undefined && !Number.isNaN(parsedLocationId)
          ? parsedLocationId
          : undefined,
      sortCol,
      sortDir,
    },
    { retry: !readOnly },
  );

  const effectiveLoading = isResolvingMentorId || isLoading;
  const effectiveError = isMentorScopeError || isError;

  const handleRefresh = () => {
    if (isResolvingMentorId || isMentorScopeError) {
      void refetchMentorScope();
    } else {
      void refetch();
    }
  };

  const createMutation = useCreateBatch();
  const updateMutation = useUpdateBatch();
  const deleteMutation = useDeleteBatch();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<BatchResponseDto | null>(
    null,
  );
  const [deletingBatch, setDeletingBatch] = useState<BatchResponseDto | null>(
    null,
  );
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const batches = useMemo(() => response?.data?.items ?? [], [response]);
  const totalCount = response?.data?.totalCount ?? batches.length;

  const handleOpenCreate = () => {
    setEditingBatch(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (batch: BatchResponseDto) => {
    setEditingBatch(batch);
    setModalOpen(true);
  };

  const handleCreate = async (payload: CreateBatchRequestDto) => {
    await createMutation.mutateAsync({ payload });
    showToast.success("Batch created successfully.");
  };

  const handleUpdate = async (id: string, payload: UpdateBatchRequestDto) => {
    await updateMutation.mutateAsync({ id, payload });
    showToast.success("Batch updated successfully.");
  };

  const handleStatusChange = async (
    batch: BatchResponseDto,
    nextStatusId: number,
  ) => {
    if (batch.batchStatusId === nextStatusId) return;
    setUpdatingStatusId(batch.id);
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
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBatch) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingBatch.id });
      showToast.success(`Batch "${deletingBatch.batchName}" deleted.`);
      setDeletingBatch(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete batch.";
      showToast.error(msg);
    }
  };

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() ||
    statusFilter !== "all" ||
    modeFilter !== "all" ||
    courseFilter !== "all" ||
    locationFilter !== "all",
  );

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setModeFilter("all");
    setCourseFilter("all");
    setLocationFilter("all");
    setCurrentPage(1);
  };

  const listViewProps = {
    batches,
    statuses,
    isLoading: effectiveLoading,
    isFetching: isResolvingMentorId || isFetching,
    isError: effectiveError,
    onRetry: handleRefresh,
    totalCount,
    currentPage,
    pageSize: PAGE_SIZE,
    onPageChange: setCurrentPage,
    onStatusChange: handleStatusChange,
    updatingStatusId,
    onOpenStudents: (batch: BatchResponseDto) =>
      router.push(`${basePath}/batches/${batch.id}`),
    onOpenEdit: handleOpenEdit,
    onOpenDelete: setDeletingBatch,
    onOpenCreate: handleOpenCreate,
    hasActiveFilters,
    onResetFilters: handleResetFilters,
    readOnly,
    hideStudents,
    basePath,
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <AdminPageHeader
        icon={<Layers className="w-6 h-6 stroke-[2.2]" />}
        title="Batches"
        description={
          hideStudents
            ? "View your enrolled course batches and schedules."
            : readOnly
              ? "View your assigned course batches and student rosters."
              : "Create, organize, and manage course batches and student rosters."
        }
        createLabel={readOnly ? undefined : "Create Batch"}
        refreshLabel="Refresh batches"
        isFetching={isResolvingMentorId || isFetching}
        onRefresh={handleRefresh}
        onOpenCreate={readOnly ? undefined : handleOpenCreate}
      />

      <BatchFilters
        search={search}
        onSearchChange={setSearch}
        isSearching={isFetching && !effectiveLoading}
        sortOption={sortOption}
        onSortChange={setSortOption}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        statuses={statuses}
        totalCount={totalCount}
        modeFilter={modeFilter}
        onModeFilterChange={(next) => {
          setModeFilter(next);
          if (next === DeliveryModeEnum.Online) {
            setLocationFilter("all");
          }
          setCurrentPage(1);
        }}
        courseFilter={courseFilter}
        onCourseFilterChange={(next) => {
          setCourseFilter(next);
          setCurrentPage(1);
        }}
        locationFilter={locationFilter}
        readOnly={readOnly}
        onLocationFilterChange={
          readOnly
            ? undefined
            : (next) => {
                setLocationFilter(next);
                setCurrentPage(1);
              }
        }
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            {totalCount} {totalCount === 1 ? "batch" : "batches"}
          </p>
          <ViewModeToggle
            value={viewMode}
            onChange={setViewMode}
            options={[
              hideStudents
                ? {
                    value: "grid",
                    label: "Grid",
                    icon: <LayoutGrid className="w-3.5 h-3.5" />,
                  }
                : {
                    value: "split",
                    label: "Split",
                    icon: <Columns2 className="w-3.5 h-3.5" />,
                  },
              {
                value: "table",
                label: "Table",
                icon: <Table2 className="w-3.5 h-3.5" />,
              },
            ]}
          />
        </div>

        {viewMode === "table" ? (
          <BatchTable {...listViewProps} />
        ) : hideStudents ? (
          <BatchCardGrid {...listViewProps} />
        ) : (
          <BatchSplitView
            {...listViewProps}
            onOpenDetail={listViewProps.onOpenStudents}
          />
        )}
      </div>

      {!readOnly && modalOpen && (
        <BatchModal
          key={editingBatch?.id ?? "new"}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={editingBatch}
          statuses={statuses}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      {!readOnly && (
        <DeleteConfirmModal
          isOpen={Boolean(deletingBatch)}
          onClose={() => setDeletingBatch(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Batch"
          itemName={deletingBatch?.batchName}
          message="Are you sure you want to delete this batch? Students will be unassigned from this cohort."
          confirmText="Delete Batch"
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
