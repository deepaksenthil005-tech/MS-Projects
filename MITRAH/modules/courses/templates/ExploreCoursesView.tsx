"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ExploreHeroBanner from "../components/ExploreHeroBanner";
import CatalogHeader from "../components/CatalogHeader";
import CourseGrid from "../components/CourseGrid";
import Pagination from "@/components/ui/Pagination";
import ErrorState from "@/components/ui/ErrorState";
import CourseDetailModal from "../components/CourseDetailModal";
import { useCourses, useCourse } from "@/hooks/useCourses";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useCreateEnrolment } from "@/hooks/useMyEnrolments";
import { ApiError } from "@/services/api";
import { showToast } from "@/utils/toast";
import { useAppSelector } from "@/store/hooks";
import { getUserData } from "@/lib/utils/cookies";
import { CourseDto, SortOption, SORT_OPTION_QUERY, Course } from "../types";
import { DeliveryModeEnum, type DeliveryMode } from "@/types/mode";

/** Server page size for the catalog grid. */
const PAGE_SIZE = 12;
const EMPTY_COURSES: CourseDto[] = [];

export const ExploreCoursesView: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetCourseId = searchParams.get("courseId");

  // Search input is controlled immediately; a debounced copy drives the query
  // so we don't fire a request on every keystroke.
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 400);

  const [page, setPage] = useState(1);
  const [sort, setCurrentSort] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Course detail modal state
  const [activeCourse, setActiveCourse] = useState<CourseDto | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // If a courseId was passed in the query string (e.g. from Dashboard recommended courses),
  // fetch it so the detail dialog can open even if it is not on the first page of results.
  const { data: targetCourseRes } = useCourse(targetCourseId ?? "");

  // Map the UI sort option to the backend sortCol/sortDir and compute the
  // offset the API expects (`start` is 0-based skip count).
  const sortQuery = SORT_OPTION_QUERY[sort] ?? {
    sortCol: "createdAt",
    sortDir: "desc",
  };
  const { sortCol, sortDir } = sortQuery;
  const start = (page - 1) * PAGE_SIZE;

  const params = useMemo(
    () => ({
      start,
      length: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      sortCol,
      sortDir,
    }),
    [start, debouncedSearch, sortCol, sortDir],
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    useCourses(params);

  // Resolve the current user's id for the enrolment payload.
  // Primary: Redux store (populated via setCredentials after login).
  // Fallback: auth_user cookie (always present once logged in).
  const reduxUserId = useAppSelector((state) => state.auth.user?.id);
  const currentUserId = reduxUserId || getUserData()?.userId || undefined;

  // Enrolment creation (POST /Enrolment). On success it invalidates the
  // student's "my enrolments" cache so My Learning reflects the new request.
  const createEnrolment = useCreateEnrolment();

  const result = data?.data;
  const items = useMemo(() => result?.items ?? EMPTY_COURSES, [result]);
  const totalCount: number = result?.totalCount ?? 0;
  const totalPages: number = result?.totalPages ?? 0;

  // Automatically sync modal state with the courseId query parameter.
  useEffect(() => {
    if (!targetCourseId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModalOpen(false);
      setActiveCourse(null);
      return;
    }

    const matchedFromItems = items.find(
      (c) =>
        c.courseId === targetCourseId ||
        (c as unknown as Record<string, unknown>).id === targetCourseId,
    );

    if (matchedFromItems) {
      setActiveCourse(matchedFromItems);
      setModalOpen(true);
    } else if (targetCourseRes?.data) {
      setActiveCourse(targetCourseRes.data);
      setModalOpen(true);
    }
  }, [targetCourseId, items, targetCourseRes]);

  // Reset to the first page whenever the search term or sort order changes, so
  // the user always lands on relevant top results.
  const handleSearchChange = (query: string) => {
    setSearchInput(query);
    setPage(1);
  };

  const handleSortChange = (next: SortOption) => {
    setCurrentSort(next);
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setCurrentSort("newest");
    setPage(1);
  };

  const handlePageChange = (next: number) => {
    setPage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleViewCourse = (course: CourseDto) => {
    setActiveCourse(course);
    setModalOpen(true);
    const id =
      course.courseId || (course as unknown as Record<string, unknown>).id;
    if (id) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set("courseId", String(id));
      router.push(`/courses?${nextParams.toString()}`, { scroll: false });
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setActiveCourse(null);
    if (targetCourseId) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("courseId");
      const qs = nextParams.toString();
      router.replace(qs ? `/courses?${qs}` : "/courses", { scroll: false });
    }
  };

  const handleStartLearning = (course: CourseDto | Course) => {
    const courseRecord = course as unknown as Record<string, unknown> | null | undefined;
    const rawId =
      courseRecord?.courseId ??
      courseRecord?.id ??
      targetCourseId;
    const id = rawId ? String(rawId).trim() : "";
    if (id) {
      setModalOpen(false);
      setActiveCourse(null);
      router.push(`/courses/${id}`);
    }
  };

  const handleEnroll = async (
    course: CourseDto,
    mode: DeliveryMode = DeliveryModeEnum.Online,
  ) => {
    try {
      const res = await createEnrolment.mutateAsync({
        courseId: course.courseId,
        studentId: currentUserId,
        mode,
      });
      showToast.success(
        res.message || "Enrolment request submitted successfully.",
      );
      setModalOpen(false);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to submit enrolment request. Please try again.";
      showToast.error(message);
    }
  };

  const isCatalogLoading = isLoading || (isFetching && items.length === 0);

  return (
    <>
      {/* Main Explore Container */}
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Hero Banner with Search, Orbital Graphic, and Floating Animated Badges */}
        <ExploreHeroBanner
          searchQuery={searchInput}
          onSearchChange={handleSearchChange}
          onSearchSubmit={(query) => handleSearchChange(query)}
          onSelectKeyword={(keyword) => handleSearchChange(keyword)}
          popularKeywords={["UI design", "Python", "Product strategy"]}
          totalCoursesCount={totalCount}
          totalLearnersCount="12k+"
          averageRating="4.9"
          isLoading={isCatalogLoading}
        />

        {/* Section: Browse the catalog & Sorting */}
        <section className="space-y-4">
          <CatalogHeader
            matchedCount={totalCount}
            currentSort={sort}
            onSortChange={handleSortChange}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            isLoading={isCatalogLoading}
          />

          {/* Responsive Course Grid or List (or error state) */}
          {isError ? (
            <ErrorState
              title="Couldn't load courses"
              description={
                error?.message ||
                "Something went wrong while fetching the catalog. Please try again."
              }
              onRetry={() => refetch()}
            />
          ) : (
            <CourseGrid
              courses={items}
              onViewCourse={handleViewCourse}
              onStartLearning={handleStartLearning}
              onResetFilters={handleReset}
              searchQuery={searchInput || debouncedSearch}
              viewMode={viewMode}
              isLoading={isLoading || (isFetching && items.length === 0)}
            />
          )}

          {/* Pagination */}
          {!isError && totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={PAGE_SIZE}
              isLoading={isFetching}
              onPageChange={handlePageChange}
              itemLabel="courses"
            />
          )}
        </section>
      </div>

      {/* Course Detail Modal */}
      <CourseDetailModal
        course={activeCourse}
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onEnroll={handleEnroll}
        onStartLearning={handleStartLearning}
        isEnrolling={createEnrolment.isPending}
      />
    </>
  );
};

export default ExploreCoursesView;
