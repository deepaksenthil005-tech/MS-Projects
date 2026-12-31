"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FolderOpen,
  Info,
  ListChecks,
  RotateCcw,
  Search,
} from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import { useCourse } from "@/hooks/useCourses";
import { useMaterialsByCourse } from "@/hooks/useMaterials";
import { useCourseSyllabus } from "@/hooks/useCourseSyllabus";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { resolveFileName, resolveMaterialPreviewUrl } from "@/utils/file";
import { FilePreviewModal } from "@/components/common/files";
import Tooltip from "@/components/ui/Tooltip";
import type { CourseResponseDto } from "@/types/course";
import { MaterialResponseDto } from "@/types/material";
import { CourseHeroBanner } from "../components/learning/CourseHeroBanner";
import { CourseMaterialsTab } from "../components/learning/CourseMaterialsTab";
import { CourseOverviewTab } from "../components/learning/CourseOverviewTab";
import {
  CourseSyllabusTab,
  type AdminSyllabusStatusFilter,
} from "@/modules/admin/components/courseDetail/CourseSyllabusTab";

const GRADIENTS = [
  "from-[#4f46e5] via-[#5d54f5] to-[#7466f8]",
  "from-[#0f766e] via-[#0d9488] to-[#14b8a6]",
  "from-[#1e224f] via-[#2a2f6b] to-[#3c4287]",
  "from-[#047857] via-[#059669] to-[#10b981]",
  "from-[#9f1239] via-[#be123c] to-[#e11d48]",
  "from-[#b45309] via-[#d97706] to-[#f59e0b]",
];

function hashIndex(key: string, mod: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return mod > 0 ? hash % mod : 0;
}

function getMonogram(title: string): string {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  const date = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3]),
      )
    : new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export interface CourseLearningViewProps {
  courseId: string;
  backHref?: string;
  courseData?: CourseResponseDto;
  fetchCourse?: boolean;
  isMentorView?: boolean;
}

type TabType = "overview" | "syllabus" | "materials";

const MATERIALS_PAGE_SIZE = 8;
const SYLLABUS_PAGE_SIZE = 10;
const EMPTY_MATERIALS: MaterialResponseDto[] = [];

function CourseLearningSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="relative rounded-2xl bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 p-5 sm:p-6 overflow-hidden min-h-[150px] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 rounded-full bg-white/60" />
            <div className="h-5 w-16 rounded-full bg-white/40" />
          </div>
          <div className="h-7 w-2/3 rounded-lg bg-white/70" />
          <div className="h-4 w-5/6 rounded-md bg-white/50" />
          <div className="flex items-center gap-4 pt-1">
            <div className="h-4 w-28 rounded bg-white/50" />
            <div className="h-4 w-20 rounded bg-white/50" />
            <div className="h-4 w-24 rounded bg-white/50" />
          </div>
        </div>
        <div className="hidden md:flex w-24 h-24 rounded-2xl bg-white/40 items-center justify-center shrink-0" />
      </div>

      {/* Tab Switcher & Search Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 rounded-xl">
          <div className="h-8 w-32 rounded-lg bg-white" />
          <div className="h-8 w-32 rounded-lg bg-slate-200" />
        </div>
        <div className="h-9 w-64 rounded-xl bg-slate-200" />
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 flex-1">
              <div className="w-11 h-11 rounded-xl bg-slate-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-8 w-20 rounded-xl bg-slate-200 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export const CourseLearningView: React.FC<CourseLearningViewProps> = ({
  courseId,
  backHref = "/courses",
  courseData,
  fetchCourse = true,
  isMentorView = false,
}) => {
  const router = useRouter();

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Materials filter & pagination
  const [materialsSearch, setMaterialsSearch] = useState("");
  const [materialsPage, setMaterialsPage] = useState(1);
  const [previewingMaterial, setPreviewingMaterial] =
    useState<MaterialResponseDto | null>(null);

  // Syllabus filter & pagination
  const [syllabusSearch, setSyllabusSearch] = useState("");
  const debouncedSyllabusSearch = useDebouncedValue(syllabusSearch, 350);
  const [syllabusBatchFilter, setSyllabusBatchFilter] = useState<string>("all");
  const [syllabusStatusFilter, setSyllabusStatusFilter] =
    useState<AdminSyllabusStatusFilter>("all");
  const [syllabusPage, setSyllabusPage] = useState(1);

  // 1. Fetch Course details from API
  const courseQuery = useCourse(courseId, { enabled: fetchCourse });
  const isCourseLoading = fetchCourse && courseQuery.isLoading;
  const isCourseError = fetchCourse && courseQuery.isError;
  const courseError = fetchCourse ? courseQuery.error : null;
  const refetchCourse = courseQuery.refetch;

  const apiCourse = courseData ?? courseQuery.data?.data;
  const courseTitle = apiCourse?.title || "Course Details";
  const courseDescription =
    apiCourse?.description ||
    "Explore course learning materials and resources.";
  const instructor =
    apiCourse?.mentorName ||
    apiCourse?.createdByName ||
    "Mitrah Career Labs Administrator";
  const status = apiCourse?.status || "Published";
  const enrollmentStatus = isMentorView
    ? apiCourse?.status || ""
    : apiCourse?.enrollmentStatus || "Approved";
  const isEnrolled = isMentorView
    ? false
    : Boolean(apiCourse?.isEnrolled ?? true);

  const createdDate = formatDate(apiCourse?.createdAt);
  const updatedDate = formatDate(apiCourse?.updatedAt);
  const publishedDate = formatDate(apiCourse?.publishedAt);
  const batchName = !isMentorView ? apiCourse?.batchName?.trim() || null : null;
  const batchStartDate = !isMentorView
    ? formatDate(apiCourse?.batchStartDate)
    : null;

  // 2. Fetch Course Materials
  const {
    data: materialsRes,
    isLoading: isMaterialsLoading,
    isFetching: isMaterialsFetching,
    refetch: refetchMaterials,
  } = useMaterialsByCourse(
    courseId,
    {
      start: (materialsPage - 1) * MATERIALS_PAGE_SIZE,
      length: MATERIALS_PAGE_SIZE,
      search: materialsSearch.trim() || undefined,
    },
    { enabled: !isMentorView },
  );

  const materialsData = materialsRes?.data;
  const materialsList = useMemo(
    () => materialsData?.items ?? EMPTY_MATERIALS,
    [materialsData],
  );
  const totalMaterials =
    materialsData?.totalCount ?? apiCourse?.attachmentCount ?? 0;
  const totalMaterialPages = materialsData?.totalPages ?? 1;

  // 3. Fetch Course Syllabus
  const {
    data: syllabusRes,
    isLoading: isSyllabusLoading,
    isFetching: isSyllabusFetching,
    isError: isSyllabusError,
    refetch: refetchSyllabus,
  } = useCourseSyllabus(
    {
      courseId,
      batchId: syllabusBatchFilter !== "all" ? syllabusBatchFilter : undefined,
      start: (syllabusPage - 1) * SYLLABUS_PAGE_SIZE,
      length: SYLLABUS_PAGE_SIZE,
      search: debouncedSyllabusSearch.trim() || undefined,
      isCompleted:
        syllabusStatusFilter === "all"
          ? undefined
          : syllabusStatusFilter === "completed",
      sortCol: "sortOrder",
      sortDir: "asc",
    },
    { enabled: Boolean(courseId) },
  );

  const syllabusItems = syllabusRes?.data?.items ?? [];
  const totalSyllabus = syllabusRes?.data?.totalCount ?? 0;
  const totalSyllabusPages = syllabusRes?.data?.totalPages ?? 1;

  // Filter materials locally if search is active
  const filteredMaterials = useMemo(() => {
    if (!materialsSearch.trim()) return materialsList;
    const q = materialsSearch.toLowerCase();
    return materialsList.filter((m) => m.title.toLowerCase().includes(q));
  }, [materialsList, materialsSearch]);

  const gradient = GRADIENTS[hashIndex(courseId, GRADIENTS.length)];
  const monogram = getMonogram(courseTitle);

  return (
    <>
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 transition font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Courses</span>
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-bold truncate max-w-xs sm:max-w-md">
              {courseTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-2xs active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Loading state */}
        {isCourseLoading ? (
          <CourseLearningSkeleton />
        ) : isCourseError ? (
          <ErrorState
            title="Unable to load course"
            description={
              courseError?.message ||
              "Failed to load course information. Please try again."
            }
            onRetry={() => refetchCourse()}
          />
        ) : (
          <>
            {/* ── Course Hero Banner Component ── */}
            <CourseHeroBanner
              title={courseTitle}
              description={courseDescription}
              instructor={instructor}
              status={status}
              enrollmentStatus={enrollmentStatus}
              isEnrolled={isEnrolled}
              totalMaterials={totalMaterials}
              publishedDate={publishedDate}
              createdDate={createdDate}
              batchName={batchName}
              batchStartDate={batchStartDate}
              gradient={gradient}
              monogram={monogram}
            />

            {/* ── Tabs & Search Toolbar ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              {/* Segmented Tab Controls */}
              <div className="inline-flex items-center p-1 bg-slate-200/60 rounded-xl self-start flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeTab === "overview"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Info className="w-4 h-4" />
                  <span>Course Overview</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("syllabus")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeTab === "syllabus"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  <span>Syllabus</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      activeTab === "syllabus"
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-slate-300 text-slate-700"
                    }`}
                  >
                    {totalSyllabus}
                  </span>
                </button>

                {!isMentorView && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("materials")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeTab === "materials"
                        ? "bg-white text-indigo-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>Course Materials</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                        activeTab === "materials"
                          ? "bg-indigo-50 text-indigo-600"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {totalMaterials}
                    </span>
                  </button>
                )}
              </div>

              {/* Refresh action when on Syllabus tab */}
              {activeTab === "syllabus" && (
                <Tooltip content="Refresh syllabus">
                  <button
                    type="button"
                    onClick={() => refetchSyllabus()}
                    disabled={isSyllabusFetching}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 transition shadow-2xs cursor-pointer shrink-0 self-end sm:self-auto"
                    aria-label="Refresh syllabus"
                  >
                    <RotateCcw
                      className={`w-4 h-4 ${isSyllabusFetching ? "animate-spin" : ""}`}
                    />
                  </button>
                </Tooltip>
              )}

              {/* Inline Search when on Course Materials tab */}
              {!isMentorView && activeTab === "materials" && (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={materialsSearch}
                      onChange={(e) => {
                        setMaterialsSearch(e.target.value);
                        setMaterialsPage(1);
                      }}
                      placeholder="Search materials by title…"
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 shadow-2xs transition"
                    />
                  </div>

                  <Tooltip content="Refresh materials">
                    <button
                      type="button"
                      onClick={() => refetchMaterials()}
                      disabled={isMaterialsFetching}
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 transition shadow-2xs cursor-pointer shrink-0"
                      aria-label="Refresh materials"
                    >
                      <RotateCcw
                        className={`w-4 h-4 ${isMaterialsFetching ? "animate-spin" : ""}`}
                      />
                    </button>
                  </Tooltip>
                </div>
              )}
            </div>

            {/* ── Tab Content: Overview Component ── */}
            {activeTab === "overview" && (
              <CourseOverviewTab
                description={courseDescription}
                instructor={instructor}
                enrollmentStatus={enrollmentStatus}
                totalMaterials={totalMaterials}
                publishedDate={publishedDate}
                createdDate={createdDate}
                updatedDate={updatedDate}
              />
            )}

            {/* ── Tab Content: Syllabus Component ── */}
            {activeTab === "syllabus" && (
              <CourseSyllabusTab
                courseId={courseId}
                items={syllabusItems}
                totalCount={totalSyllabus}
                totalPages={totalSyllabusPages}
                currentPage={syllabusPage}
                pageSize={SYLLABUS_PAGE_SIZE}
                isLoading={isSyllabusLoading}
                isFetching={isSyllabusFetching}
                isError={isSyllabusError}
                readOnly
                canMarkCompletion={isMentorView}
                isStudentView={!isMentorView}
                searchQuery={syllabusSearch}
                onSearchChange={(val) => {
                  setSyllabusSearch(val);
                  setSyllabusPage(1);
                }}
                batchFilter={syllabusBatchFilter}
                onBatchFilterChange={(val) => {
                  setSyllabusBatchFilter(val);
                  setSyllabusPage(1);
                }}
                statusFilter={syllabusStatusFilter}
                onStatusFilterChange={(next) => {
                  setSyllabusStatusFilter(next);
                  setSyllabusPage(1);
                }}
                onPageChange={setSyllabusPage}
                onRefetch={() => refetchSyllabus()}
              />
            )}

            {/* ── Tab Content: Materials Component ── */}
            {!isMentorView && activeTab === "materials" && (
              <CourseMaterialsTab
                materials={filteredMaterials}
                totalMaterials={totalMaterials}
                isLoading={isMaterialsLoading}
                isFetching={isMaterialsFetching}
                search={materialsSearch}
                onSearchChange={(val) => {
                  setMaterialsSearch(val);
                  setMaterialsPage(1);
                }}
                page={materialsPage}
                totalPages={totalMaterialPages}
                pageSize={MATERIALS_PAGE_SIZE}
                onPageChange={(page) => setMaterialsPage(page)}
                onPreview={(material) => setPreviewingMaterial(material)}
                instructor={instructor}
              />
            )}

            {/* ── Tab Content: Overview Component ── */}
          </>
        )}
      </div>

      {/* ── File Preview Modal (Download disabled) ── */}
      <FilePreviewModal
        isOpen={Boolean(previewingMaterial)}
        onClose={() => setPreviewingMaterial(null)}
        showDownload={false}
        file={
          previewingMaterial
            ? {
                id: previewingMaterial.materialId,
                title: previewingMaterial.title,
                fileName: resolveFileName(
                  previewingMaterial.title,
                  previewingMaterial.contentType,
                ),
                contentType: previewingMaterial.contentType,
                fileSize: previewingMaterial.fileSizeBytes,
                url: resolveMaterialPreviewUrl(previewingMaterial),
                uploadedAt: previewingMaterial.createdAt,
              }
            : null
        }
      />
    </>
  );
};

export default CourseLearningView;
