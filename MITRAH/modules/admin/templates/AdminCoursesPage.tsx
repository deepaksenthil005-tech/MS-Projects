"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Course, UploadMaterialPayload } from "@/modules/courses/types";
import UploadMaterialModal from "@/modules/courses/components/UploadMaterialModal";
import CourseMaterialsModal from "@/modules/courses/components/CourseMaterialsModal";
import CourseHeader from "@/modules/admin/components/CourseHeader";
import CourseFilters, {
  SortOption,
  CourseStatusFilter,
} from "@/modules/admin/components/CourseFilters";
import CourseTable from "@/modules/admin/components/CourseTable";
import CourseModal from "@/modules/admin/components/CourseModal";
import { showToast } from "@/utils/toast";
import { getUserData } from "@/lib/utils/cookies";
import {
  useCourses,
  useCourseStatuses,
  useCreateCourse,
  usePublishCourse,
  useArchiveCourse,
  useUpdateCourse,
} from "@/hooks/useCourses";
import { useTenants } from "@/hooks/useTenants";
import { useUploadMaterial } from "@/hooks/useMaterials";
import { courseService } from "@/services/courses";

const PAGE_SIZE = 10;

export default function AdminCoursesPage({
  basePath = "/admin",
}: {
  basePath?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const urlStatus = searchParams.get("status");
  const appliedStatusRef = useRef<string | null>(null);

  // Filters, sorting, search
  const [search, setSearch] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [tenantId, setTenantId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<CourseStatusFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("createdAt-desc");
  const [sortCol, sortDir] = sortOption.split("-") as [string, "asc" | "desc"];

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedCourseForUpload, setSelectedCourseForUpload] = useState<
    string | undefined
  >(undefined);
  const [materialsDrawerCourse, setMaterialsDrawerCourse] =
    useState<Course | null>(null);

  // Status updating tracking
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const isSuperAdmin = getUserData()?.role?.toLowerCase() === "superadmin";

  // Fetch statuses from GET /api/v1/Course/course-statuses
  const { data: statusesResponse } = useCourseStatuses();
  const courseStatuses = useMemo(() => {
    return Array.isArray(statusesResponse?.data) ? statusesResponse.data : [];
  }, [statusesResponse]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Sync search state if URL search query changes
  useEffect(() => {
    if (urlSearch) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch(urlSearch);
      setDebouncedSearch(urlSearch);
    }
  }, [urlSearch]);

  // Fetch tenants for the superadmin tenant filter dropdown
  const tenantsQuery = useTenants(
    {
      start: 0,
      length: 100,
      search: undefined,
      sortCol: "createdDate",
      sortDir: "desc",
    },
    { enabled: isSuperAdmin },
  );
  const tenants = useMemo(
    () => tenantsQuery.data?.data?.items ?? [],
    [tenantsQuery.data?.data?.items],
  );

  const selectedTenantLabel =
    tenantId === "all"
      ? "All Tenants"
      : tenants.find((t) => String(t.id) === tenantId)?.tenantName;

  // Sync status filter from URL (e.g. ?status=published from dashboard Active Courses card)
  useEffect(() => {
    if (!urlStatus) {
      if (appliedStatusRef.current !== null) {
        setStatusFilter("all");
        appliedStatusRef.current = null;
      }
      return;
    }
    const normalized = urlStatus.trim().toLowerCase();
    if (appliedStatusRef.current === normalized) return;

    const matched = courseStatuses.find((s) =>
      (s.statusName ?? s.name ?? "").toLowerCase().includes(normalized),
    );
    const matchedId = matched?.courseStatusId ?? matched?.id;
    if (matchedId !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatusFilter(matchedId);
      appliedStatusRef.current = normalized;
    } else if (normalized === "published") {
      setStatusFilter(2);
      appliedStatusRef.current = normalized;
    }
  }, [urlStatus, courseStatuses]);

  const handleStatusFilterChange = (nextFilter: CourseStatusFilter) => {
    setStatusFilter(nextFilter);
    const params = new URLSearchParams(searchParams.toString());
    if (nextFilter === "all") {
      params.delete("status");
      appliedStatusRef.current = null;
    } else {
      const matched = courseStatuses.find(
        (s) => (s.courseStatusId ?? s.id) === nextFilter,
      );
      const fallbackNames: Record<number, string> = {
        1: "draft",
        2: "published",
        3: "archived",
      };
      const name = (
        matched?.statusName ??
        matched?.name ??
        fallbackNames[nextFilter] ??
        String(nextFilter)
      )
        .trim()
        .toLowerCase();
      params.set("status", name);
      appliedStatusRef.current = name;
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Reset page when filters change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, sortOption, tenantId]);

  // Server-side courses query sending statusId for status-based filtration
  const {
    data: coursesApiResponse,
    isLoading: isCoursesLoading,
    isError: isCoursesError,
    refetch: refetchCourses,
    isFetching: isCoursesFetching,
  } = useCourses({
    start: (currentPage - 1) * PAGE_SIZE,
    length: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    statusId: statusFilter === "all" ? undefined : statusFilter,
    status: statusFilter === "all" ? undefined : String(statusFilter),
    tenantId: tenantId === "all" ? undefined : Number(tenantId),
    sortCol,
    sortDir,
  });

  // Mutations
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const publishCourseMutation = usePublishCourse();
  const archiveCourseMutation = useArchiveCourse();
  const uploadMaterialMutation = useUploadMaterial();

  // Normalized courses
  const courses: Course[] = useMemo(() => {
    if (coursesApiResponse?.data?.items) {
      return coursesApiResponse.data.items.map((item) => ({
        id: item.courseId,
        courseId: item.courseId,
        title: item.title,
        description: item.description || "",
        status: item.status || "",
        courseStatusId: item.courseStatusId,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
        createdByName: item.createdByName || "System Administrator",
        materials: [],
        materialsCount: item.attachmentCount ?? 0,
        attachmentCount: item.attachmentCount ?? 0,
        tenantName: item.tenantName ?? null,
      }));
    }
    return [];
  }, [coursesApiResponse]);

  // Derived total count
  const totalCount = coursesApiResponse?.data?.totalCount ?? 0;

  // Open Create course modal
  const handleOpenCreate = () => {
    setSelectedCourse(null);
    setCourseModalOpen(true);
  };

  // Open Edit course modal
  const handleOpenEdit = async (course: Course) => {
    const courseId = course.courseId || course.id;
    if (!courseId) return;
    try {
      const res = await courseService.getCourseById(courseId);
      const d = res.data;
      setSelectedCourse({
        id: d.courseId,
        courseId: d.courseId,
        title: d.title,
        description: d.description || "",
        mentorId: d.mentorId ?? null,
        mentorName: d.mentorName ?? null,
        status: d.status as "Published" | "Draft" | "Archived",
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      } as Course);
      setCourseModalOpen(true);
    } catch {
      showToast.error("Failed to load course details.");
    }
  };

  // Unified Create / Edit submit handler
  const handleCourseSubmit = async (data: {
    title: string;
    description: string;
    mentorId: number;
    tenantId?: number | null;
  }) => {
    if (selectedCourse?.courseId) {
      await updateCourseMutation.mutateAsync({
        id: selectedCourse.courseId,
        payload: {
          title: data.title,
          description: data.description,
          mentorId: data.mentorId,
        },
      });
      showToast.success("Course updated successfully.");
    } else {
      await createCourseMutation.mutateAsync({
        title: data.title,
        description: data.description,
        mentorId: data.mentorId,
        tenantId: data.tenantId ?? null,
      });
      showToast.success("Course created successfully.");
    }
  };

  // Course status transition (Published / Draft / Archived)
  const handleStatusChange = async (course: Course, newStatus: string) => {
    if (course.status === newStatus) return;
    if (!course.courseId || course.courseId.startsWith("course-")) {
      showToast.success(`Course status set to ${newStatus}`);
      return;
    }

    setUpdatingStatusId(course.courseId);
    try {
      if (newStatus === "Published") {
        await publishCourseMutation.mutateAsync(course.courseId);
        showToast.success(`Course "${course.title}" published!`);
      } else if (newStatus === "Archived") {
        await archiveCourseMutation.mutateAsync(course.courseId);
        showToast.success(`Course "${course.title}" archived!`);
      } else if (newStatus === "Draft") {
        await updateCourseMutation.mutateAsync({
          id: course.courseId,
          payload: {
            title: course.title,
            description: course.description,
            mentorId: course.mentorId ?? 0,
            courseStatusId: 1,
          },
        });
        showToast.success(`Course "${course.title}" changed to Draft.`);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update course status.";
      showToast.error(msg);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Upload modal handlers
  const handleOpenUpload = (courseId?: string) => {
    setSelectedCourseForUpload(courseId || courses[0]?.id);
    setUploadModalOpen(true);
  };

  const handleUploadSubmitApi = async (payload: UploadMaterialPayload) => {
    await uploadMaterialMutation.mutateAsync(payload);
    refetchCourses();
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      {/* ── Page Header ── */}
      <CourseHeader
        isFetching={isCoursesFetching}
        onRefresh={() => refetchCourses()}
        onOpenCreate={handleOpenCreate}
      />

      {/* ── Search, Filters & Sort with Dynamic Statuses ── */}
      <CourseFilters
        search={search}
        onSearchChange={setSearch}
        isSearching={isCoursesFetching && !isCoursesLoading}
        sortOption={sortOption}
        onSortChange={setSortOption}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        statuses={courseStatuses}
        totalCount={totalCount}
        tenantId={tenantId}
        onTenantChange={setTenantId}
        tenants={tenants}
        selectedTenantLabel={selectedTenantLabel}
        isTenantsLoading={tenantsQuery.isFetching}
        isSuperAdmin={isSuperAdmin}
      />

      {/* ── Course Table ── */}
      <CourseTable
        courses={courses}
        isLoading={isCoursesLoading}
        isFetching={isCoursesFetching}
        isError={isCoursesError}
        onRetry={() => refetchCourses()}
        totalCount={totalCount}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
        onStatusChange={handleStatusChange}
        updatingStatusId={updatingStatusId}
        onOpenMaterials={(c) => setMaterialsDrawerCourse(c)}
        onOpenUpload={handleOpenUpload}
        onOpenEdit={handleOpenEdit}
        basePath={basePath}
        isSuperAdmin={isSuperAdmin}
      />

      {/* ── Unified Create & Edit Course Modal ── */}
      <CourseModal
        isOpen={courseModalOpen}
        initialData={selectedCourse}
        onClose={() => setCourseModalOpen(false)}
        onSubmit={handleCourseSubmit}
      />

      {/* ── Course Materials Modal ── */}
      <CourseMaterialsModal
        course={materialsDrawerCourse}
        onClose={() => setMaterialsDrawerCourse(null)}
        onOpenUpload={(cId) => handleOpenUpload(cId)}
      />

      {/* ── Upload Material Modal ── */}
      {uploadModalOpen && (
        <UploadMaterialModal
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          courses={courses}
          defaultCourseId={selectedCourseForUpload}
          onMaterialUploaded={() => {}}
          onSubmitApi={handleUploadSubmitApi}
        />
      )}
    </div>
  );
}
