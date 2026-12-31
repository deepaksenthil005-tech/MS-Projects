"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "../../../../public/animations/No History.json";
import Pagination from "@/components/ui/Pagination";
import { useMyEnrolments } from "@/hooks/useMyEnrolments";
import { useMaterialById } from "@/hooks/useMaterials";
import { ENROLMENT_STATUS_ID } from "@/types/enrolment";
import ResourcePageHeader from "../components/ResourcePageHeader";
import ResourceFilterBar from "../components/ResourceFilterBar";
import CourseFolderCard, {
  EnrolledCourseItem,
  FolderGraphic,
} from "../components/CourseFolderCard";
import {
  COURSE_FOLDER_SORT_OPTIONS,
  COURSE_FOLDER_SORT_QUERY,
} from "@/constants/resources";
import { toResourceItem } from "../utils";
import type { CourseFolderSortOption } from "../types";
import CourseMaterialsView from "./CourseMaterialsView";

/** Server page size for course folders (2 rows of 3 in grid view). */
const FOLDERS_PAGE_SIZE = 6;
/** Debounce window (ms) for search inputs. */
const SEARCH_DEBOUNCE_MS = 350;

export function CourseFolderSkeleton({
  viewMode = "grid",
}: {
  viewMode?: "grid" | "list";
}) {
  if (viewMode === "list") {
    return (
      <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs animate-pulse">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 100 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-7 text-slate-300"
            >
              <path
                d="M6 16C6 11.5817 9.58172 8 14 8H35.1716C37.2933 8 39.3283 8.84285 40.8284 10.3431L44.6569 14.1716C46.1569 15.6717 48.192 16.5146 50.3137 16.5146H86C90.4183 16.5146 94 20.0963 94 24.5146V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V16Z"
                fill="#CBD5E1"
              />
              <path
                d="M6 28C6 23.5817 9.58172 20 14 20H86C90.4183 20 94 23.5817 94 28V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V28Z"
                fill="#94A3B8"
              />
            </svg>
          </div>
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="h-4 w-1/3 bg-slate-200 rounded" />
            <div className="h-3 w-1/4 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-8 w-24 rounded-xl bg-slate-100 shrink-0" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl animate-pulse select-none">
      {/* Folder Silhouette Skeleton */}
      <div className="mb-3 flex items-center justify-center">
        <svg
          viewBox="0 0 100 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-28 h-24 sm:w-32 sm:h-28 md:w-36 md:h-30"
        >
          {/* Back tab & body */}
          <path
            d="M6 16C6 11.5817 9.58172 8 14 8H35.1716C37.2933 8 39.3283 8.84285 40.8284 10.3431L44.6569 14.1716C46.1569 15.6717 48.192 16.5146 50.3137 16.5146H86C90.4183 16.5146 94 20.0963 94 24.5146V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V16Z"
            fill="#E2E8F0"
          />
          {/* Peeking paper */}
          <rect x="20" y="14" width="60" height="32" rx="3" fill="#F8FAFC" />
          {/* Front flap */}
          <path
            d="M6 28C6 23.5817 9.58172 20 14 20H86C90.4183 20 94 23.5817 94 28V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V28Z"
            fill="#CBD5E1"
          />
        </svg>
      </div>

      {/* Course Title Skeleton Lines (Centered below folder) */}
      <div className="space-y-1.5 w-full flex flex-col items-center">
        <div className="h-4 w-3/4 max-w-[170px] bg-slate-200 rounded-md" />
        <div className="h-3.5 w-1/2 max-w-[110px] bg-slate-200/70 rounded-md" />
      </div>

      {/* Badge & Date Skeleton */}
      <div className="flex items-center justify-center gap-1.5 mt-2.5">
        <div className="h-4.5 w-16 bg-slate-100 rounded-full" />
        <div className="h-3 w-14 bg-slate-100 rounded" />
      </div>
    </div>
  );
}

/**
 * Level 1: Course Folders View.
 * Displays enrolled courses as interactive folders with server-side pagination,
 * debounced search, and sorting.
 */
export const ResourcesView: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const courseIdParam = searchParams.get("courseId");
  const materialIdParam = searchParams.get("materialId")?.trim() || "";

  const materialQuery = useMaterialById(materialIdParam, {
    enabled: Boolean(materialIdParam),
    retry: false,
  });
  const deepLinkedMaterialDto = materialQuery.data?.data ?? null;
  const effectiveCourseId =
    courseIdParam || deepLinkedMaterialDto?.courseId || null;

  // ── Course Search, Sort & Pagination State (Root Level) ────────────────────
  const [courseSearchInput, setCourseSearchInput] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [foldersPage, setFoldersPage] = useState(1);
  const [folderViewMode, setFolderViewMode] = useState<"grid" | "list">("grid");
  const [folderSort, setFolderSort] =
    useState<CourseFolderSortOption>("recent");

  useEffect(() => {
    const handle = setTimeout(() => {
      setCourseSearch(courseSearchInput.trim());
      setFoldersPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [courseSearchInput]);

  const handleFolderSortChange = (newSort: CourseFolderSortOption) => {
    setFolderSort(newSort);
    setFoldersPage(1);
  };

  const folderSortQuery = COURSE_FOLDER_SORT_QUERY[folderSort] ?? {
    sortCol: "createdAt",
    sortDir: "desc",
  };

  // ── 1. Fetch Approved Enrolments for Current Student (Server-side paginated & searched) ──
  // GET /api/v1/Enrolment/me?statusId=2&start=…&length=…&search=…&sortCol=…&sortDir=…
  const enrolmentsQuery = useMyEnrolments(
    {
      statusId: ENROLMENT_STATUS_ID.Approved,
      start: (foldersPage - 1) * FOLDERS_PAGE_SIZE,
      length: FOLDERS_PAGE_SIZE,
      search: courseSearch || undefined,
      sortCol: folderSortQuery.sortCol,
      sortDir: folderSortQuery.sortDir,
    },
    { placeholderData: keepPreviousData },
  );

  const enrolmentsPageData = enrolmentsQuery.data?.data;
  const totalFoldersCount = enrolmentsPageData?.totalCount ?? 0;
  const totalFolderPages = enrolmentsPageData?.totalPages ?? 0;

  useEffect(() => {
    if (totalFolderPages > 0 && foldersPage > totalFolderPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFoldersPage(totalFolderPages);
    }
  }, [totalFolderPages, foldersPage]);

  // Extract unique approved courses as folders from server page
  const enrolledCourses = useMemo<EnrolledCourseItem[]>(() => {
    const items = enrolmentsPageData?.items ?? [];
    const seen = new Set<string>();
    const courses: EnrolledCourseItem[] = [];

    for (const item of items) {
      if (item.courseId && !seen.has(item.courseId)) {
        seen.add(item.courseId);
        courses.push({
          courseId: item.courseId,
          courseTitle: item.courseTitle || "Course Materials",
          enrolmentId: item.enrolmentId,
          approvedAt: item.approvedAt,
          requestedAt: item.requestedAt,
          createdAt: item.createdAt,
        });
      }
    }

    return courses;
  }, [enrolmentsPageData]);

  // Active selected course
  const activeCourse = useMemo<EnrolledCourseItem | null>(() => {
    if (!effectiveCourseId) return null;
    const found = enrolledCourses.find((c) => c.courseId === effectiveCourseId);
    if (found) return found;
    return {
      courseId: effectiveCourseId,
      courseTitle: deepLinkedMaterialDto?.courseTitle || "Course Materials",
    };
  }, [effectiveCourseId, enrolledCourses, deepLinkedMaterialDto?.courseTitle]);

  const initialMaterialResource = useMemo(() => {
    if (!materialIdParam || !deepLinkedMaterialDto) return null;
    const item = toResourceItem(deepLinkedMaterialDto);
    if (!item.courseName && activeCourse?.courseTitle) {
      item.courseName = activeCourse.courseTitle;
    }
    return item;
  }, [materialIdParam, deepLinkedMaterialDto, activeCourse]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleOpenCourseFolder = (course: EnrolledCourseItem) => {
    router.push(`${pathname}?courseId=${course.courseId}`, { scroll: false });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBackToCourses = () => {
    router.push(pathname, { scroll: false });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleClearInitialMaterial = () => {
    if (!materialIdParam) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("materialId");
    if (effectiveCourseId && !params.get("courseId")) {
      params.set("courseId", effectiveCourseId);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleFoldersPageChange = (page: number) => {
    setFoldersPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (activeCourse) {
    return (
      <CourseMaterialsView
        course={activeCourse}
        onBack={handleBackToCourses}
        initialMaterial={initialMaterialResource}
        onClearInitialMaterial={handleClearInitialMaterial}
      />
    );
  }
  const isFoldersLoading =
    (Boolean(materialIdParam) && materialQuery.isLoading) ||
    enrolmentsQuery.isLoading ||
    (enrolmentsQuery.isFetching && enrolledCourses.length === 0);

  const hasCourseSearch = courseSearch.length > 0;

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <ResourcePageHeader
        title="Learning Resources"
        description="Browse cheat sheets, project templates, datasets, and guides organized by your enrolled course folders."
        totalResources={totalFoldersCount}
        countLabel="Course Folders"
        badgeIcon={<FolderGraphic className="w-4 h-3.5" />}
      />

      {/* Search & Sort Toolbar */}
      <ResourceFilterBar<CourseFolderSortOption>
        searchQuery={courseSearchInput}
        onSearchChange={setCourseSearchInput}
        placeholder="Search course folders..."
        viewMode={folderViewMode}
        onViewModeChange={setFolderViewMode}
        showViewToggle={true}
        showSort={true}
        sortValue={folderSort}
        onSortChange={handleFolderSortChange}
        sortOptions={COURSE_FOLDER_SORT_OPTIONS}
      />

      {/* Course Folders Grid / List */}
      <section className="space-y-4 pt-1">
        {enrolmentsQuery.isError ? (
          <ErrorState
            title="Couldn't load course folders"
            description={
              enrolmentsQuery.error?.message ??
              "Something went wrong while fetching your enrolled courses."
            }
            onRetry={() => enrolmentsQuery.refetch()}
          />
        ) : isFoldersLoading ? (
          folderViewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: FOLDERS_PAGE_SIZE }).map((_, i) => (
                <CourseFolderSkeleton key={i} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from({ length: FOLDERS_PAGE_SIZE }).map((_, i) => (
                <CourseFolderSkeleton key={i} viewMode="list" />
              ))}
            </div>
          )
        ) : totalFoldersCount === 0 && !hasCourseSearch ? (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={searchAnimation}
                width={240}
                height={240}
              />
            }
            title="No enrolled courses"
            description="You do not have any approved course enrolments yet. Once your course enrolment is approved, its learning resources and materials will appear here as a folder."
            actionLabel="Explore Courses"
            onAction={() => router.push("/courses")}
          />
        ) : enrolledCourses.length === 0 && hasCourseSearch ? (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={searchAnimation}
                width={240}
                height={240}
              />
            }
            title="No courses match your search"
            description={`No course folder matched "${courseSearchInput}". Check for typos or try another course name.`}
            actionLabel="Clear search"
            onAction={() => setCourseSearchInput("")}
          />
        ) : folderViewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {enrolledCourses.map((course, idx) => (
              <CourseFolderCard
                key={course.courseId}
                course={course}
                index={idx}
                onOpen={handleOpenCourseFolder}
                viewMode="grid"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {enrolledCourses.map((course, idx) => (
              <CourseFolderCard
                key={course.courseId}
                course={course}
                index={idx}
                onOpen={handleOpenCourseFolder}
                viewMode="list"
              />
            ))}
          </div>
        )}

        {/* Folders Server-side Pagination */}
        {totalFoldersCount > 0 && (
          <Pagination
            page={foldersPage}
            totalPages={totalFolderPages}
            totalCount={totalFoldersCount}
            pageSize={FOLDERS_PAGE_SIZE}
            isLoading={enrolmentsQuery.isFetching}
            onPageChange={handleFoldersPageChange}
            itemLabel="folders"
            alwaysShow={true}
          />
        )}
      </section>
    </div>
  );
};

export default ResourcesView;
