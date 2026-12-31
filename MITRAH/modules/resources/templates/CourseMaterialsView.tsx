"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight, Folder, FolderOpen } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "../../../../public/animations/No History.json";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import { useMaterialsByCourse } from "@/hooks/useMaterials";
import {
  RESOURCE_SORT_OPTIONS,
  RESOURCE_SORT_QUERY,
} from "@/constants/resources";
import ResourcePageHeader from "../components/ResourcePageHeader";
import ResourceFilterBar from "../components/ResourceFilterBar";
import ResourceCard from "../components/ResourceCard";
import ResourceListRow from "../components/ResourceListRow";
import ResourcePreviewModal from "../components/ResourcePreviewModal";
import type { EnrolledCourseItem } from "../components/CourseFolderCard";
import { toResourceItem } from "../utils";
import type { ResourceItem, ResourceSortOption } from "../types";

/** Server page size for course materials. */
const MATERIALS_PAGE_SIZE = 12;
/** Debounce window (ms) for search inputs. */
const SEARCH_DEBOUNCE_MS = 350;

function ResourceCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-xl bg-slate-200" />
        <div className="h-5 w-20 rounded-md bg-slate-100" />
      </div>
      <div className="space-y-2">
        <div className="h-5 w-3/4 rounded-md bg-slate-200" />
        <div className="h-3.5 w-1/2 rounded bg-slate-100" />
      </div>
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="h-4 w-20 rounded bg-slate-100" />
        <div className="h-8 w-8 rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export interface CourseMaterialsViewProps {
  course: EnrolledCourseItem;
  onBack: () => void;
  initialMaterial?: ResourceItem | null;
  onClearInitialMaterial?: () => void;
}

/**
 * Level 2: Materials inside an opened course folder.
 * Includes course-scoped materials query, search, sorting, pagination,
 * grid/list view toggles, and document preview modal.
 */
export const CourseMaterialsView: React.FC<CourseMaterialsViewProps> = ({
  course,
  onBack,
  initialMaterial = null,
  onClearInitialMaterial,
}) => {
  // ── Material Search, Sort & Pagination State ──────────────────────────────
  const [materialSearchInput, setMaterialSearchInput] = useState("");
  const [materialSearch, setMaterialSearch] = useState("");
  const [materialsPage, setMaterialsPage] = useState(1);
  const [materialsViewMode, setMaterialsViewMode] = useState<"grid" | "list">(
    "grid",
  );
  const [materialSort, setMaterialSort] =
    useState<ResourceSortOption>("recent");

  // Preview modal state
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [activePreviewResource, setActivePreviewResource] =
    useState<ResourceItem | null>(null);
  const [dismissedInitialId, setDismissedInitialId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const handle = setTimeout(() => {
      setMaterialSearch(materialSearchInput.trim());
      setMaterialsPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [materialSearchInput]);

  const handleMaterialSortChange = (newSort: ResourceSortOption) => {
    setMaterialSort(newSort);
    setMaterialsPage(1);
  };

  const materialSortQuery = RESOURCE_SORT_QUERY[materialSort] ?? {
    sortCol: "createdAt",
    sortDir: "desc",
  };

  // ── Fetch Materials for the Selected Course ───────────────────────────────
  // GET /api/v1/Material/Course/{courseId}?start=…&length=…&search=…&sortCol=…&sortDir=…
  const materialsQuery = useMaterialsByCourse(
    course.courseId,
    {
      start: (materialsPage - 1) * MATERIALS_PAGE_SIZE,
      length: MATERIALS_PAGE_SIZE,
      search: materialSearch || undefined,
      sortCol: materialSortQuery.sortCol,
      sortDir: materialSortQuery.sortDir,
    },
    {
      enabled: Boolean(course.courseId),
      placeholderData: keepPreviousData,
    },
  );

  const materialsPageData = materialsQuery.data?.data;
  const materials = useMemo<ResourceItem[]>(() => {
    return (materialsPageData?.items ?? []).map((dto) => {
      const item = toResourceItem(dto);
      if (!item.courseName && course.courseTitle) {
        item.courseName = course.courseTitle;
      }
      return item;
    });
  }, [materialsPageData, course]);

  const materialsTotalCount = materialsPageData?.totalCount ?? 0;
  const materialsTotalPages = materialsPageData?.totalPages ?? 0;

  useEffect(() => {
    if (materialsTotalPages > 0 && materialsPage > materialsTotalPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMaterialsPage(materialsTotalPages);
    }
  }, [materialsTotalPages, materialsPage]);

  const handleMaterialsPageChange = (page: number) => {
    setMaterialsPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleOpenPreview = (resource: ResourceItem) => {
    setActivePreviewResource(resource);
    setPreviewModalOpen(true);
  };

  const effectivePreviewResource =
    previewModalOpen && activePreviewResource
      ? activePreviewResource
      : initialMaterial && dismissedInitialId !== initialMaterial.id
        ? initialMaterial
        : null;

  const handleClosePreview = () => {
    setPreviewModalOpen(false);
    setActivePreviewResource(null);
    if (initialMaterial && dismissedInitialId !== initialMaterial.id) {
      setDismissedInitialId(initialMaterial.id);
      onClearInitialMaterial?.();
    }
  };

  const isMaterialsLoading =
    materialsQuery.isLoading ||
    (materialsQuery.isFetching && materials.length === 0);
  const hasMaterialSearch = materialSearch.length > 0;

  return (
    <>
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Course Folder Header with Breadcrumbs & Back Button */}
        <ResourcePageHeader
          title={course.courseTitle}
          description="Browse learning materials, guides, and project templates for this course."
          totalResources={materialsTotalCount}
          countLabel="Materials"
          badgeIcon={
            <FolderOpen className="w-4 h-4 text-indigo-600 fill-indigo-200/50" />
          }
          breadcrumbs={
            <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shrink-0"
              >
                <Folder className="w-3.5 h-3.5 text-indigo-500" />
                <span>Resources</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <Tooltip content={course.courseTitle}>
                <span className="font-bold text-slate-900 truncate">
                  {course.courseTitle}
                </span>
              </Tooltip>
            </nav>
          }
          backButton={
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs group shrink-0"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Courses</span>
            </button>
          }
        />

        {/* Toolbar: Material Search + Sort + Grid/List View Toggle */}
        <ResourceFilterBar<ResourceSortOption>
          searchQuery={materialSearchInput}
          onSearchChange={setMaterialSearchInput}
          placeholder="Search materials in this course..."
          viewMode={materialsViewMode}
          onViewModeChange={setMaterialsViewMode}
          showViewToggle={true}
          showSort={true}
          sortValue={materialSort}
          onSortChange={handleMaterialSortChange}
          sortOptions={RESOURCE_SORT_OPTIONS}
        />

        {/* Materials Grid / List */}
        <section className="space-y-4 pt-1">
          {materialsQuery.isError ? (
            <ErrorState
              title="Couldn't load materials"
              description={
                materialsQuery.error?.message ??
                "Something went wrong while fetching materials for this course."
              }
              onRetry={() => materialsQuery.refetch()}
            />
          ) : isMaterialsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ResourceCardSkeleton key={i} />
              ))}
            </div>
          ) : materials.length === 0 ? (
            hasMaterialSearch ? (
              <EmptyState
                animation={
                  <LottieAnimation
                    animationData={searchAnimation}
                    width={240}
                    height={240}
                  />
                }
                title={`No materials found for "${materialSearchInput}"`}
                description="We couldn't find any materials matching your search. Check for typos or try searching with another keyword."
                actionLabel="Clear search"
                onAction={() => setMaterialSearchInput("")}
              />
            ) : (
              <EmptyState
                animation={
                  <LottieAnimation
                    animationData={searchAnimation}
                    width={240}
                    height={240}
                  />
                }
                title="No materials found"
                description="No learning materials have been uploaded for this course yet."
                actionLabel="Back to Courses"
                onAction={onBack}
              />
            )
          ) : materialsViewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {materials.map((resource, idx) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  index={idx}
                  onPreview={handleOpenPreview}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {materials.map((resource) => (
                <ResourceListRow
                  key={resource.id}
                  resource={resource}
                  onPreview={handleOpenPreview}
                />
              ))}
            </div>
          )}

          {/* Materials Pagination */}
          {materialsTotalCount > 0 && (
            <Pagination
              page={materialsPage}
              totalPages={materialsTotalPages}
              totalCount={materialsTotalCount}
              pageSize={MATERIALS_PAGE_SIZE}
              isLoading={materialsQuery.isFetching}
              onPageChange={handleMaterialsPageChange}
              itemLabel="materials"
              alwaysShow={true}
            />
          )}
        </section>
      </div>

      {/* Resource Document Preview Modal */}
      <ResourcePreviewModal
        isOpen={Boolean(effectivePreviewResource)}
        onClose={handleClosePreview}
        resource={effectivePreviewResource}
      />
    </>
  );
};

export default CourseMaterialsView;
