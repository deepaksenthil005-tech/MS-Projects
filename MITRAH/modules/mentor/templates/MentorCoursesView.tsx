"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCourses, useCourseStatuses } from "@/hooks/useCourses";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import ErrorState from "@/components/ui/ErrorState";
import Pagination from "@/components/ui/Pagination";
import CourseHeader from "@/modules/admin/components/CourseHeader";
import CourseGrid from "@/modules/courses/components/CourseGrid";
import CourseMaterialsModal from "@/modules/courses/components/CourseMaterialsModal";
import CourseFilters, {
  type CourseStatusFilter,
  type SortOption,
} from "@/modules/admin/components/CourseFilters";
import type { Course } from "@/modules/courses/types";
import type { CourseResponseDto, CoursesPagedResult } from "@/types/course";

const PAGE_SIZE = 9;

export default function MentorCoursesView() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CourseStatusFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("createdAt-desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [materialsCourse, setMaterialsCourse] = useState<Course | null>(null);
  const [refreshSpin, setRefreshSpin] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 400);
  const [sortCol, sortDir] = sortOption.split("-") as [string, "asc" | "desc"];
  const { data: statusesResponse } = useCourseStatuses();
  const statuses = Array.isArray(statusesResponse?.data)
    ? statusesResponse.data
    : [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [debouncedSearch, statusFilter, sortOption]);

  const {
    data: coursesRes,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useCourses(
    {
      start: (page - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      statusId: statusFilter === "all" ? undefined : statusFilter,
      status: statusFilter === "all" ? undefined : String(statusFilter),
      sortCol,
      sortDir,
    },
    {
      enabled: true,
      refetchOnMount: "always",
      retry: false,
    },
  );

  const responseData = coursesRes?.data as
    | CoursesPagedResult
    | CourseResponseDto[]
    | undefined;
  const responseItems = Array.isArray(responseData)
    ? responseData
    : (responseData?.items ?? []);

  const apiCourses: Course[] = useMemo(
    () =>
      responseItems.map((item) => ({
        id: item.courseId,
        courseId: item.courseId,
        title: item.title,
        description: item.description ?? "",
        courseStatusId: item.courseStatusId,
        status: item.status,
        createdBy: item.createdBy,
        createdByName: item.createdByName ?? undefined,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
        attachmentCount: item.attachmentCount ?? 0,
        materialsCount: item.attachmentCount ?? 0,
        isEnrolled: item.isEnrolled,
        enrollmentStatus: item.enrollmentStatus ?? undefined,
      })),
    [responseItems],
  );

  const loadingState = isLoading || (isFetching && apiCourses.length === 0);
  const totalCount = Array.isArray(responseData)
    ? responseData.length
    : (responseData?.totalCount ?? apiCourses.length);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const displayCourses = apiCourses;

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortOption("createdAt-desc");
    setPage(1);
  };

  const handleRefresh = async () => {
    setRefreshSpin(true);
    try {
      await refetch();
    } finally {
      setRefreshSpin(false);
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <CourseHeader
        readOnly
        isFetching={refreshSpin || loadingState || isFetching}
        onRefresh={handleRefresh}
      />
      <CourseFilters
        readOnly
        showStatusFilters={false}
        search={search}
        onSearchChange={setSearch}
        isSearching={isFetching && !isLoading}
        sortOption={sortOption}
        onSortChange={setSortOption}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        statuses={statuses}
        totalCount={totalCount}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      {isError ? (
        <ErrorState
          title="Couldn't load courses"
          description={error?.message || "Please try again."}
          onRetry={handleRefresh}
        />
      ) : loadingState && displayCourses.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading courses...</p>
        </div>
      ) : (
        <CourseGrid
          courses={displayCourses}
          onViewCourse={(course) =>
            router.push(`/mentor/courses/${course.courseId || course.id}`)
          }
          onViewMaterials={setMaterialsCourse}
          onResetFilters={handleResetFilters}
          searchQuery={search || debouncedSearch}
          viewMode={viewMode}
          isLoading={false}
        />
      )}
      {!isError && totalPages > 1 && (
        <Pagination
          page={safePage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          isLoading={isFetching}
          onPageChange={setPage}
          itemLabel="courses"
        />
      )}
      {materialsCourse && (
        <CourseMaterialsModal
          readOnly
          course={materialsCourse}
          onClose={() => setMaterialsCourse(null)}
        />
      )}
    </div>
  );
}
