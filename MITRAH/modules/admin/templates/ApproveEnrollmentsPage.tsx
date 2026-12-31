"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import EnrollStudentModal from "@/modules/admin/components/EnrollStudentModal";
import { type AdminStatus as Status } from "@/constants/admin";
import {
  useEnrolments,
  useEnrolmentById,
  useEnrolmentStatuses,
  useUpdateEnrolment,
  useDeleteEnrolment,
} from "@/hooks/useMyEnrolments";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { EnrolmentDto, ENROLMENT_STATUS_ID } from "@/types/enrolment";
import { showToast } from "@/utils/toast";

import EnrollmentHeader from "@/modules/admin/components/EnrollmentHeader";
import EnrollmentFilters, {
  EnrollmentSortOption,
  EnrollmentStatusFilter,
} from "@/modules/admin/components/EnrollmentFilters";
import EnrollmentList from "@/modules/admin/components/EnrollmentList";
import EnrollmentRejectModal from "@/modules/admin/components/EnrollmentRejectModal";
import EnrollmentDeleteModal from "@/modules/admin/components/EnrollmentDeleteModal";
import AssignToBatchModal from "@/modules/admin/components/AssignToBatchModal";

const PAGE_SIZE = 10;

function normalizeStatus(status: string): Status {
  const lower = status?.toLowerCase() as Status;
  if (
    lower === "pending" ||
    lower === "approved" ||
    lower === "rejected" ||
    lower === "cancelled" ||
    lower === "completed"
  ) {
    return lower;
  }
  return "pending";
}

export default function ApproveEnrollmentsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlEnrolmentId = searchParams.get("enrolmentId") || "";
  const urlAssignEnrolmentId = searchParams.get("assignEnrolmentId") || "";
  const urlSearch = searchParams.get("search") || "";
  const urlStatus = searchParams.get("status");
  const appliedStatusRef = useRef<string | null>(null);

  // Search, Filter, Sort & Pagination state
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(search, 400);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearch(urlSearch);
  }, [urlSearch]);

  const [filter, setFilter] = useState<EnrollmentStatusFilter>("all");
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [sortOption, setSortOption] =
    useState<EnrollmentSortOption>("requestedAt-desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Modals and action tracking
  const [rejectTarget, setRejectTarget] = useState<EnrolmentDto | null>(null);
  const [cancelTarget, setCancelTarget] = useState<EnrolmentDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnrolmentDto | null>(null);
  const [justApprovedId, setJustApprovedId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  // Parse sort column & direction
  const [sortCol, sortDir] = sortOption.split("-") as [string, "asc" | "desc"];

  // Fetch enrolment statuses from GET /api/v1/Enrolment/enrolment-statuses
  const { data: statusesResponse } = useEnrolmentStatuses();
  const enrolmentStatuses = useMemo(() => {
    return Array.isArray(statusesResponse?.data) ? statusesResponse.data : [];
  }, [statusesResponse]);

  // Sync status filter from URL (e.g. ?status=pending)
  useEffect(() => {
    if (!urlStatus) {
      if (appliedStatusRef.current !== null) {
        setFilter("all");
        appliedStatusRef.current = null;
      }
      return;
    }
    const normalized = urlStatus.trim().toLowerCase();
    if (appliedStatusRef.current === normalized) return;

    const matched = enrolmentStatuses.find((s) =>
      (s.statusName ?? s.name ?? "").toLowerCase().includes(normalized),
    );
    const matchedId = matched?.enrolmentStatusId ?? matched?.id;
    const fallbackByName: Record<string, number> = {
      pending: ENROLMENT_STATUS_ID.Pending,
      approved: ENROLMENT_STATUS_ID.Approved,
      rejected: ENROLMENT_STATUS_ID.Rejected,
      cancelled: ENROLMENT_STATUS_ID.Cancelled,
      completed: ENROLMENT_STATUS_ID.Completed,
    };
    const resolvedId = matchedId ?? fallbackByName[normalized];
    if (resolvedId !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFilter(resolvedId);
      appliedStatusRef.current = normalized;
    }
  }, [urlStatus, enrolmentStatuses]);

  const handleFilterChange = (next: EnrollmentStatusFilter) => {
    setFilter(next);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("enrolmentId");
    if (next === "all") {
      params.delete("status");
      appliedStatusRef.current = null;
    } else {
      const matched = enrolmentStatuses.find(
        (s) => (s.enrolmentStatusId ?? s.id) === next,
      );
      const fallbackNames: Record<number, string> = {
        [ENROLMENT_STATUS_ID.Pending]: "pending",
        [ENROLMENT_STATUS_ID.Approved]: "approved",
        [ENROLMENT_STATUS_ID.Rejected]: "rejected",
        [ENROLMENT_STATUS_ID.Cancelled]: "cancelled",
        [ENROLMENT_STATUS_ID.Completed]: "completed",
      };
      const name = (
        matched?.statusName ??
        matched?.name ??
        fallbackNames[next] ??
        String(next)
      )
        .trim()
        .toLowerCase();
      params.set("status", name);
      appliedStatusRef.current = name;
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Reset to page 1 whenever search, filter, or sort changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [debouncedSearch, filter, modeFilter, locationFilter, sortOption]);

  // Status ID for backend query sending ID for status-based filtration
  const statusId = filter === "all" ? undefined : filter;
  const parsedLocationId =
    locationFilter !== "all" ? Number(locationFilter) : undefined;

  // Primary paginated query (disabled when viewing a specific enrolmentId)
  const {
    data: listData,
    isLoading: isListLoading,
    isFetching: isListFetching,
    isError: isListError,
    refetch: refetchList,
  } = useEnrolments(
    {
      start: (currentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      statusId,
      mode: modeFilter === "all" ? undefined : modeFilter,
      locationId:
        parsedLocationId !== undefined && !Number.isNaN(parsedLocationId)
          ? parsedLocationId
          : undefined,
      sortCol,
      sortDir,
    },
    { enabled: !urlEnrolmentId },
  );

  // Single enrolment query when ?enrolmentId= is provided
  const {
    data: singleData,
    isLoading: isSingleLoading,
    isFetching: isSingleFetching,
    isError: isSingleError,
    refetch: refetchSingle,
  } = useEnrolmentById(urlEnrolmentId);

  const isLoading = urlEnrolmentId ? isSingleLoading : isListLoading;
  const isFetching = urlEnrolmentId ? isSingleFetching : isListFetching;
  const isError = urlEnrolmentId ? isSingleError : isListError;
  const refetch = urlEnrolmentId ? refetchSingle : refetchList;

  const { mutate: updateEnrolment, isPending: isUpdating } =
    useUpdateEnrolment();
  const { mutate: deleteEnrolment, isPending: isDeleting } =
    useDeleteEnrolment();

  const enrollments: EnrolmentDto[] = urlEnrolmentId
    ? singleData?.data
      ? [singleData.data]
      : []
    : (listData?.data?.items ?? []);
  const totalCount = urlEnrolmentId
    ? enrollments.length
    : (listData?.data?.totalCount ?? 0);

  const openAssignBatchModal = (enroll: EnrolmentDto, justApproved = false) => {
    setJustApprovedId(justApproved ? enroll.enrolmentId : null);
    const params = new URLSearchParams(searchParams.toString());
    params.set("assignEnrolmentId", enroll.enrolmentId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const closeAssignBatchModal = () => {
    setJustApprovedId(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("assignEnrolmentId");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() ||
      filter !== "all" ||
      modeFilter !== "all" ||
      locationFilter !== "all" ||
      sortOption !== "requestedAt-desc",
  );

  const handleResetFilters = () => {
    setSearch("");
    setModeFilter("all");
    setLocationFilter("all");
    setSortOption("requestedAt-desc");
    handleFilterChange("all");
    setCurrentPage(1);
  };

  // ---- Approve ----
  function handleApprove(enroll: EnrolmentDto) {
    const status = normalizeStatus(enroll.status);
    if (status === "approved") return;

    setApprovingId(enroll.enrolmentId);
    updateEnrolment(
      {
        id: enroll.enrolmentId,
        payload: { enrolmentStatusId: ENROLMENT_STATUS_ID.Approved },
      },
      {
        onSuccess: () => {
          showToast.success(
            `Enrollment approved for ${enroll.studentName ?? "student"}.`,
          );
          openAssignBatchModal(enroll, true);
        },
        onError: (err) => {
          showToast.error(err.message ?? "Failed to approve enrollment.");
        },
        onSettled: () => setApprovingId(null),
      },
    );
  }

  // ---- Reject (confirm from modal) ----
  function handleRejectConfirm(reason: string) {
    if (!rejectTarget) return;
    const status = normalizeStatus(rejectTarget.status);
    if (status === "rejected") {
      setRejectTarget(null);
      return;
    }
    const target = rejectTarget;
    setRejectTarget(null);
    updateEnrolment(
      {
        id: target.enrolmentId,
        payload: {
          enrolmentStatusId: ENROLMENT_STATUS_ID.Rejected,
          rejectionReason: reason.trim() || null,
        },
      },
      {
        onSuccess: () => {
          showToast.success(
            `Enrollment rejected for ${target.studentName ?? "student"}.`,
          );
        },
        onError: (err) => {
          showToast.error(err.message ?? "Failed to reject enrollment.");
        },
      },
    );
  }

  // ---- Cancel (confirm from modal) ----
  function handleCancelConfirm(reason?: string) {
    if (!cancelTarget) return;
    const status = normalizeStatus(cancelTarget.status);
    if (status === "cancelled") {
      setCancelTarget(null);
      return;
    }
    const target = cancelTarget;
    setCancelTarget(null);
    updateEnrolment(
      {
        id: target.enrolmentId,
        payload: {
          enrolmentStatusId: ENROLMENT_STATUS_ID.Cancelled,
          rejectionReason: reason?.trim() || null,
        },
      },
      {
        onSuccess: () => {
          showToast.success(
            `Enrollment cancelled for ${target.studentName ?? "student"}.`,
          );
        },
        onError: (err) => {
          showToast.error(err.message ?? "Failed to cancel enrollment.");
        },
      },
    );
  }

  // ---- Complete ----
  function handleComplete(enroll: EnrolmentDto) {
    const status = normalizeStatus(enroll.status);
    if (status === "completed") return;

    updateEnrolment(
      {
        id: enroll.enrolmentId,
        payload: { enrolmentStatusId: ENROLMENT_STATUS_ID.Completed },
      },
      {
        onSuccess: () => {
          showToast.success(
            `Course marked as completed for ${enroll.studentName ?? "student"}.`,
          );
        },
        onError: (err) => {
          showToast.error(err.message ?? "Failed to mark course as completed.");
        },
      },
    );
  }

  // ---- Delete (confirm from modal) ----
  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    deleteEnrolment(target.enrolmentId, {
      onSuccess: () => {
        showToast.success(
          `Enrollment deleted for ${target.studentName ?? "student"}.`,
        );
        setDeleteTarget(null);
      },
      onError: (err) => {
        showToast.error(err.message ?? "Failed to delete enrollment.");
      },
    });
  }

  return (
    <>
      {/* Reject modal */}
      {rejectTarget && (
        <EnrollmentRejectModal
          enrolment={rejectTarget}
          onConfirm={handleRejectConfirm}
          onClose={() => setRejectTarget(null)}
          isPending={isUpdating}
        />
      )}

      {/* Cancel modal */}
      {cancelTarget && (
        <EnrollmentDeleteModal
          mode="cancel"
          enrolment={cancelTarget}
          onConfirm={handleCancelConfirm}
          onClose={() => setCancelTarget(null)}
          isPending={isUpdating}
        />
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <EnrollmentDeleteModal
          mode="delete"
          enrolment={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onClose={() => setDeleteTarget(null)}
          isPending={isDeleting}
        />
      )}

      {/* Assign to Batch modal */}
      <AssignToBatchModal
        enrolmentId={urlAssignEnrolmentId || null}
        enrolment={
          urlAssignEnrolmentId
            ? (enrollments.find((e) => e.enrolmentId === urlAssignEnrolmentId) ??
              null)
            : null
        }
        justApproved={
          Boolean(urlAssignEnrolmentId) &&
          justApprovedId === urlAssignEnrolmentId
        }
        onClose={closeAssignBatchModal}
      />

      <div className="flex-1 p-4 sm:p-6 lg:p-6 xl:p-8 space-y-6 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <EnrollmentHeader isFetching={isFetching} onRefresh={() => refetch()} />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsEnrollModalOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
            className="shrink-0 self-start sm:self-auto"
          >
            Enroll Student
          </Button>
        </div>

        {/* Filters, Search & Sort with Dynamic Statuses */}
        <EnrollmentFilters
          filter={filter}
          onFilterChange={handleFilterChange}
          search={search}
          onSearchChange={(next) => {
            if (urlEnrolmentId) router.replace("/admin/enrollments");
            setSearch(next);
          }}
          isSearching={isFetching && !isLoading}
          sortOption={sortOption}
          onSortChange={(next) => {
            if (urlEnrolmentId) router.replace("/admin/enrollments");
            setSortOption(next);
          }}
          statuses={enrolmentStatuses}
          totalCount={totalCount}
          modeFilter={modeFilter}
          onModeFilterChange={(next) => {
            if (urlEnrolmentId) router.replace("/admin/enrollments");
            setModeFilter(next);
          }}
          locationFilter={locationFilter}
          onLocationFilterChange={(next) => {
            if (urlEnrolmentId) router.replace("/admin/enrollments");
            setLocationFilter(next);
          }}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        {urlEnrolmentId && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-4 py-2.5 rounded-xl bg-indigo-50/80 border border-indigo-200/80 text-xs text-indigo-800">
            <span className="min-w-0 break-words">
              {singleData?.data ? (
                <>
                  Showing enrolment for{" "}
                  <strong className="font-semibold text-indigo-900">
                    {singleData.data.courseTitle}
                  </strong>
                  {singleData.data.studentName
                    ? ` - ${singleData.data.studentName}`
                    : ""}
                </>
              ) : (
                "Showing selected enrolment"
              )}
            </span>
            <button
              type="button"
              onClick={() => router.replace("/admin/enrollments")}
              className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:text-red-900 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Show all enrolments</span>
            </button>
          </div>
        )}

        {/* List & Pagination */}
        <EnrollmentList
          enrollments={enrollments}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          onRetry={() => refetch()}
          totalCount={totalCount}
          currentPage={currentPage}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          onApprove={handleApprove}
          onReject={(enroll) => setRejectTarget(enroll)}
          onCancel={(enroll) => setCancelTarget(enroll)}
          onComplete={handleComplete}
          onDelete={(enroll) => setDeleteTarget(enroll)}
          onAssignToBatch={(enroll) => openAssignBatchModal(enroll, false)}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          approvingId={approvingId}
          isUpdating={isUpdating}
          isDeleting={isDeleting}
        />
      </div>

      {isEnrollModalOpen && (
        <EnrollStudentModal
          isOpen={isEnrollModalOpen}
          onClose={() => setIsEnrollModalOpen(false)}
        />
      )}
    </>
  );
}
