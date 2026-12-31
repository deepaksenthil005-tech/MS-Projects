"use client";

import React, { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import {
  useClassLocations,
  useCreateClassLocation,
  useDeleteClassLocation,
  useToggleClassLocationStatus,
  useUpdateClassLocation,
} from "@/hooks/useClassLocations";
import { useAdminListState } from "@/hooks/useAdminListState";
import { showToast } from "@/utils/toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import LocationFilters, {
  LocationSortOption,
  LocationStatusFilter,
} from "@/modules/admin/components/locations/LocationFilters";
import LocationDirectory from "@/modules/admin/components/locations/LocationDirectory";
import LocationModal from "@/modules/admin/components/locations/LocationModal";
import type {
  ClassLocation,
  ClassLocationPayload,
} from "@/types/classLocation";

const PAGE_SIZE = 12;

export default function LocationsPage() {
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
  } = useAdminListState<LocationStatusFilter, LocationSortOption>({
    defaultStatus: "all",
    defaultSort: "createdAt-desc",
  });

  const isActiveParam =
    statusFilter === "all" ? undefined : statusFilter === "active";

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useClassLocations({
    start: (currentPage - 1) * PAGE_SIZE,
    length: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    isActive: isActiveParam,
    sortCol,
    sortDir,
  });

  const createMutation = useCreateClassLocation();
  const updateMutation = useUpdateClassLocation();
  const deleteMutation = useDeleteClassLocation();
  const toggleStatusMutation = useToggleClassLocationStatus();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<ClassLocation | null>(
    null,
  );
  const [deletingLocation, setDeletingLocation] =
    useState<ClassLocation | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const locations = useMemo(() => response?.data?.items ?? [], [response]);
  const totalCount = response?.data?.totalCount ?? 0;

  const handleOpenCreate = () => {
    setEditingLocation(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (location: ClassLocation) => {
    setEditingLocation(location);
    setModalOpen(true);
  };

  const handleCreate = async (payload: ClassLocationPayload) => {
    await createMutation.mutateAsync({ payload });
    showToast.success(`Location "${payload.name}" added successfully.`);
  };

  const handleUpdate = async (id: number, payload: ClassLocationPayload) => {
    await updateMutation.mutateAsync({ id, payload });
    showToast.success(`Location "${payload.name}" updated successfully.`);
  };

  const handleToggleStatus = async (
    location: ClassLocation,
    nextIsActive: boolean,
  ) => {
    if (location.isActive === nextIsActive) return;
    const action = nextIsActive ? "enable" : "disable";
    setTogglingId(location.id);
    try {
      await toggleStatusMutation.mutateAsync({ id: location.id, action });
      showToast.success(
        `Location "${location.name}" ${action === "enable" ? "activated" : "deactivated"}.`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to update location status.";
      showToast.error(msg);
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingLocation) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingLocation.id });
      showToast.success(`Location "${deletingLocation.name}" deleted.`);
      setDeletingLocation(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete location.";
      showToast.error(msg);
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <AdminPageHeader
        icon={<MapPin className="w-6 h-6 stroke-[2.2]" />}
        title="Locations"
        description="Manage classrooms, campuses, and venues for offline classes."
        createLabel="Add Location"
        refreshLabel="Refresh locations"
        isFetching={isFetching}
        onRefresh={() => refetch()}
        onOpenCreate={handleOpenCreate}
        extraActions={
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
            {totalCount} {totalCount === 1 ? "Venue" : "Venues"}
          </span>
        }
      />

      <LocationFilters
        search={search}
        onSearchChange={setSearch}
        isSearching={isFetching && !isLoading}
        sortOption={sortOption}
        onSortChange={setSortOption}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        totalCount={totalCount}
      />

      <LocationDirectory
        locations={locations}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        onRetry={() => refetch()}
        totalCount={totalCount}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
        onToggleStatus={handleToggleStatus}
        togglingId={togglingId}
        onOpenEdit={handleOpenEdit}
        onOpenDelete={setDeletingLocation}
        onOpenCreate={handleOpenCreate}
        hasActiveFilters={Boolean(
          debouncedSearch.trim() || statusFilter !== "all",
        )}
        onResetFilters={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      {modalOpen && (
        <LocationModal
          key={editingLocation?.id ?? "new"}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={editingLocation}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingLocation)}
        onClose={() => setDeletingLocation(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Location"
        itemName={deletingLocation?.name}
        message="Are you sure you want to delete this location? Existing scheduled classes will keep their saved label, but this venue will no longer be available for new classes."
        confirmText="Delete Location"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
