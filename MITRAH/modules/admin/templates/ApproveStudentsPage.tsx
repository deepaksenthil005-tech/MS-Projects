"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import {
  useStudents,
  useApprovalStatuses,
  useApproveStudent,
  useRejectStudent,
  useToggleStudentStatus,
} from "@/hooks/useStudents";
import {
  useMentors,
  useInfiniteClassLocations,
  useToggleMentorStatus,
  useDeleteMentor,
} from "@/hooks/useMentors";
import { useTenants } from "@/hooks/useTenants";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getUserData } from "@/lib/utils/cookies";
import { mentorService } from "@/services/mentor";
import { showToast } from "@/utils/toast";
import type { Student } from "@/types/student";
import type { Mentor } from "@/types/mentor";
import type { ClassLocation } from "@/types/classLocation";

import StudentHeader from "@/modules/admin/components/StudentHeader";
import StudentFilters, {
  StudentSortOption,
  MentorSortOption,
  StudentApprovalStatusFilter,
  MentorStatusFilter,
} from "@/modules/admin/components/StudentFilters";
import StudentList from "@/modules/admin/components/StudentList";
import StudentRejectModal from "@/modules/admin/components/StudentRejectModal";
import AddStudentModal from "@/modules/admin/components/AddStudentModal";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";

const PAGE_SIZE = 10;

export interface ApproveStudentsPageProps {
  entityType?: "student" | "mentor";
}

export default function ApproveStudentsPage({
  entityType = "student",
}: ApproveStudentsPageProps) {
  const isMentor = entityType === "mentor";
  const isSuperAdmin = getUserData()?.role?.toLowerCase() === "superadmin";
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);

  const [filter, setFilter] = useState<StudentApprovalStatusFilter>("all");
  const [mentorStatusFilter, setMentorStatusFilter] =
    useState<MentorStatusFilter>("all");
  const [locationId, setLocationId] = useState<string>("all");
  const [tenantId, setTenantId] = useState<string>("all");
  const [tenantSearch, setTenantSearch] = useState("");
  const [sortOption, setSortOption] = useState<
    StudentSortOption & MentorSortOption
  >("createdAt-desc" as StudentSortOption & MentorSortOption);
  const [page, setPage] = useState(1);

  // Add student modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Reject dialog state
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null);
  const [deletingMentor, setDeletingMentor] = useState<Mentor | null>(null);
  const [rejectingStudent, setRejectingStudent] = useState<Student | null>(
    null,
  );

  // Toggling student id for active/disabled status
  const [togglingStudentId, setTogglingStudentId] = useState<string | null>(
    null,
  );

  // Parse sort column & direction
  const [sortCol, sortDir] = sortOption.split("-") as [string, "asc" | "desc"];

  // Fetch approval statuses from GET /api/v1/Student/approval-statuses
  const { data: statusesResponse } = useApprovalStatuses({
    enabled: !isMentor,
  });
  const approvalStatuses = useMemo(
    () => (Array.isArray(statusesResponse?.data) ? statusesResponse.data : []),
    [statusesResponse],
  );

  const [locationSearch, setLocationSearch] = useState("");
  const debouncedLocationSearch = useDebouncedValue(locationSearch, 300);
  const [pickedLocation, setPickedLocation] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const {
    data: locationsPages,
    isLoading: isLocationsLoading,
    fetchNextPage: fetchNextLocationsPage,
    hasNextPage: hasMoreLocations,
    isFetchingNextPage: isLoadingMoreLocations,
  } = useInfiniteClassLocations(
    {
      isActive: true,
      search: debouncedLocationSearch.trim() || undefined,
      isDropdown: true,
    },
    10,
    { enabled: true },
  );

  const locations = useMemo(() => {
    const unique = new Map<number, ClassLocation>();
    for (const page of locationsPages?.pages ?? []) {
      for (const loc of page?.data?.items ?? []) {
        if (!unique.has(loc.id)) {
          unique.set(loc.id, loc);
        }
      }
    }
    return Array.from(unique.values());
  }, [locationsPages]);

  // Fetch tenants for the superadmin tenant filter dropdown
  const tenantsQuery = useTenants(
    {
      start: 0,
      length: 100,
      search: tenantSearch.trim() || undefined,
      sortCol: "createdDate",
      sortDir: "desc",
    },
    { enabled: isSuperAdmin },
  );
  const tenants = useMemo(
    () => tenantsQuery.data?.data?.items ?? [],
    [tenantsQuery.data?.data?.items],
  );

  const selectedLocationLabel =
    locationId === "all"
      ? "All Locations"
      : (locations.find((loc) => String(loc.id) === locationId)?.name ??
        (pickedLocation && pickedLocation.id === locationId
          ? pickedLocation.name
          : undefined));

  const handleLocationFilterChange = (nextLocationId: string) => {
    if (nextLocationId === "all") {
      setPickedLocation(null);
    } else {
      const match = locations.find((loc) => String(loc.id) === nextLocationId);
      setPickedLocation(
        match ? { id: String(match.id), name: match.name } : null,
      );
    }
    setLocationSearch("");
    setLocationId(nextLocationId);
  };

  const selectedTenantLabel =
    tenantId === "all"
      ? "All Tenants"
      : tenants.find((t) => String(t.id) === tenantId)?.tenantName;

  const handleTenantFilterChange = (nextTenantId: string) => {
    setTenantSearch("");
    setTenantId(nextTenantId);
  };

  // Reset page to 1 whenever search, filter, or sort changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [
    debouncedSearch,
    filter,
    mentorStatusFilter,
    locationId,
    tenantId,
    sortOption,
  ]);

  // Query students from backend API with statusId and locationId filtration
  const studentQuery = useStudents(
    {
      statusId: filter === "all" ? undefined : filter,
      locationId: locationId === "all" ? undefined : Number(locationId),
      search: debouncedSearch.trim() || undefined,
      sortCol,
      sortDir,
      tenantId: tenantId === "all" ? undefined : Number(tenantId),
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
    },
    { enabled: !isMentor, placeholderData: keepPreviousData },
  );

  const mentorQuery = useMentors(
    {
      isActive:
        mentorStatusFilter === "all"
          ? undefined
          : mentorStatusFilter === "active",
      locationId: locationId === "all" ? undefined : Number(locationId),
      tenantId: tenantId === "all" ? undefined : Number(tenantId),
      search: debouncedSearch.trim() || undefined,
      sortCol,
      sortDir,
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
    },
    { enabled: isMentor, placeholderData: keepPreviousData },
  );

  const activeResponse = isMentor ? mentorQuery.data : studentQuery.data;
  const isLoading = isMentor ? mentorQuery.isLoading : studentQuery.isLoading;
  const isError = isMentor ? mentorQuery.isError : studentQuery.isError;
  const error = isMentor ? mentorQuery.error : studentQuery.error;
  const isFetching = isMentor
    ? mentorQuery.isFetching
    : studentQuery.isFetching;
  const refetch = isMentor ? mentorQuery.refetch : studentQuery.refetch;

  const students: Student[] = !isMentor
    ? (studentQuery.data?.data?.items ?? [])
    : [];
  const mentors: Mentor[] = isMentor
    ? (mentorQuery.data?.data?.items ?? [])
    : [];

  const totalCount =
    activeResponse?.data?.totalCount ??
    (activeResponse?.data as unknown as { recordsTotal?: number })
      ?.recordsTotal ??
    (activeResponse?.data as unknown as { total?: number })?.total ??
    (isMentor ? mentors.length : students.length);

  const totalPages =
    activeResponse?.data?.totalPages ??
    Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  // Auto-clamp page only after a valid response has loaded and page exceeds totalPages
  useEffect(() => {
    if (activeResponse?.data && totalPages > 0 && page > totalPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage(totalPages);
    }
  }, [totalPages, page, activeResponse?.data]);

  // Mutations
  const approveMutation = useApproveStudent({
    onSuccess: () => {
      showToast.success("Student approved successfully!");
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to approve student");
    },
  });

  const rejectMutation = useRejectStudent({
    onSuccess: () => {
      showToast.success("Student registration rejected");
      setRejectingStudent(null);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to reject student");
    },
  });

  const toggleStudentMutation = useToggleStudentStatus({
    onSuccess: (res, vars) => {
      setTogglingStudentId(null);
      const actionLabel = vars.action === "enable" ? "enabled" : "disabled";
      showToast.success(
        res.message || `Student account ${actionLabel} successfully.`,
      );
    },
    onError: (err) => {
      setTogglingStudentId(null);
      showToast.error(err.message || "Failed to update student account status");
    },
  });

  const toggleMentorMutation = useToggleMentorStatus({
    onSuccess: (res, vars) => {
      setTogglingStudentId(null);
      const actionLabel = vars.action === "enable" ? "enabled" : "disabled";
      showToast.success(res.message || `Mentor ${actionLabel} successfully.`);
    },
    onError: (err) => {
      setTogglingStudentId(null);
      showToast.error(err.message || "Failed to update mentor status");
    },
  });

  const deleteMentorMutation = useDeleteMentor({
    onSuccess: (res) => {
      showToast.success(res.message || "Mentor deleted successfully.");
      setDeletingMentor(null);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to delete mentor");
    },
  });

  const handleApprove = (studentId: string, currentStatus?: string) => {
    const normalized = currentStatus?.toLowerCase() || "pending";
    if (normalized === "approved" || normalized === "rejected") return;
    approveMutation.mutate(studentId);
  };

  const handleConfirmReject = (reason: string) => {
    if (!rejectingStudent) return;
    const statusKey =
      rejectingStudent.approvalStatus?.toLowerCase() || "pending";
    if (statusKey === "approved" || statusKey === "rejected") {
      setRejectingStudent(null);
      return;
    }
    rejectMutation.mutate({
      id: rejectingStudent.userId,
      payload: { reason: reason.trim() || undefined },
    });
  };

  const handleToggleStatus = (id: string, action: "enable" | "disable") => {
    if (isMentor) {
      setTogglingStudentId(id);
      toggleMentorMutation.mutate({ id: Number(id), action });
      return;
    }

    const student = students.find((s) => s.userId === id);
    const statusKey = student?.approvalStatus?.toLowerCase();
    if (student && statusKey !== "approved" && statusKey !== "disabled") {
      showToast.error(
        "Only approved or disabled students can be enabled or disabled.",
      );
      return;
    }
    setTogglingStudentId(id);
    toggleStudentMutation.mutate({ id, action });
  };

  return (
    <>
      {/* Add Student Modal */}
      <AddStudentModal
        entityType={entityType}
        mentor={editingMentor}
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingMentor(null);
        }}
        onSuccess={() => refetch()}
      />

      {isMentor && (
        <DeleteConfirmModal
          isOpen={Boolean(deletingMentor)}
          onClose={() => setDeletingMentor(null)}
          onConfirm={() => {
            if (deletingMentor) deleteMentorMutation.mutate(deletingMentor.id);
          }}
          title="Delete Mentor"
          itemName={deletingMentor?.fullName}
          isLoading={deleteMentorMutation.isPending}
        />
      )}

      {/* Rejection Modal */}
      {!isMentor && rejectingStudent && (
        <StudentRejectModal
          student={rejectingStudent}
          onClose={() => setRejectingStudent(null)}
          onConfirm={handleConfirmReject}
          isPending={rejectMutation.isPending}
        />
      )}

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        {/* Header */}
        <StudentHeader
          entityType={entityType}
          isFetching={isFetching}
          onRefresh={() => refetch()}
          onOpenAddStudent={() => {
            setEditingMentor(null);
            setIsAddModalOpen(true);
          }}
        />

        {/* Filters & Search with Dynamic Statuses */}
        <StudentFilters
          entityType={entityType}
          filter={filter}
          onFilterChange={setFilter}
          mentorStatusFilter={mentorStatusFilter}
          onMentorStatusChange={setMentorStatusFilter}
          locationId={locationId}
          onLocationChange={handleLocationFilterChange}
          locations={locations}
          selectedLocationLabel={selectedLocationLabel}
          locationSearch={locationSearch}
          onLocationSearchChange={setLocationSearch}
          isLocationsLoading={isLocationsLoading}
          hasMoreLocations={Boolean(hasMoreLocations)}
          isLoadingMoreLocations={isLoadingMoreLocations}
          onLoadMoreLocations={() => fetchNextLocationsPage()}
          search={search}
          onSearchChange={setSearch}
          isSearching={isFetching && !isLoading}
          sortOption={sortOption}
          onSortChange={setSortOption}
          statuses={approvalStatuses}
          totalCount={totalCount}
          tenantId={tenantId}
          onTenantChange={handleTenantFilterChange}
          isSuperAdmin={isSuperAdmin}
          tenants={tenants}
          selectedTenantLabel={selectedTenantLabel}
          tenantSearch={tenantSearch}
          onTenantSearchChange={setTenantSearch}
          isTenantsLoading={tenantsQuery.isFetching}
        />

        {/* Student List & Pagination */}
        <Suspense fallback={<div className="p-6">Loading students...</div>}>
          <StudentList
            entityType={entityType}
            students={students}
            mentors={mentors}
            isLoading={isLoading}
            isFetching={isFetching}
            isError={isError}
            errorMessage={error?.message}
            onRetry={() => refetch()}
            totalCount={totalCount}
            currentPage={page}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            onApprove={handleApprove}
            onReject={(s) => setRejectingStudent(s)}
            approvingStudentId={
              approveMutation.isPending
                ? (approveMutation.variables as string)
                : null
            }
            isRejecting={rejectMutation.isPending}
            onToggleStatus={handleToggleStatus}
            togglingStudentId={togglingStudentId}
            onEditMentor={(mentor) => {
              void mentorService
                .getMentorById(mentor.id)
                .then((res) => setEditingMentor(res.data))
                .catch(() => setEditingMentor(mentor))
                .finally(() => setIsAddModalOpen(true));
            }}
            onDeleteMentor={setDeletingMentor}
          />
        </Suspense>
      </div>
    </>
  );
}
