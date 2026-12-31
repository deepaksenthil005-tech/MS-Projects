"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  FolderOpen,
  ListChecks,
  Users,
} from "lucide-react";
import {
  useCourse,
  usePublishCourse,
  useArchiveCourse,
  useUpdateCourse,
} from "@/hooks/useCourses";
import { useMaterialsByCourse, useUploadMaterial } from "@/hooks/useMaterials";
import { useCourseSyllabus } from "@/hooks/useCourseSyllabus";
import { useEnrolments } from "@/hooks/useMyEnrolments";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { showToast } from "@/utils/toast";
import { resolveFileName, resolveMaterialPreviewUrl } from "@/utils/file";
import ErrorState from "@/components/ui/ErrorState";
import { FilePreviewModal } from "@/components/common/files";
import { Course, UploadMaterialPayload } from "@/modules/courses/types";
import { MaterialResponseDto } from "@/types/material";
import type { CourseResponseDto } from "@/types/course";
import Tabs from "@/components/ui/Tabs";
import CourseModal from "@/modules/admin/components/CourseModal";
import UploadMaterialModal from "@/modules/courses/components/UploadMaterialModal";
import EnrollStudentModal from "@/modules/admin/components/EnrollStudentModal";
import CourseDetailHero from "@/modules/admin/components/courseDetail/CourseDetailHero";
import CourseMaterialsTab from "@/modules/admin/components/courseDetail/CourseMaterialsTab";
import CourseStudentsTab, {
  EnrolledStudent,
} from "@/modules/admin/components/courseDetail/CourseStudentsTab";
import CourseOverviewTab from "@/modules/admin/components/courseDetail/CourseOverviewTab";
import CourseSyllabusTab, {
  type AdminSyllabusStatusFilter,
} from "@/modules/admin/components/courseDetail/CourseSyllabusTab";

export interface CourseDetailPageProps {
  courseId: string;
  backHref?: string;
  courseData?: CourseResponseDto;
  isMentorView?: boolean;
}

type TabId = "materials" | "syllabus" | "students" | "overview";

const PAGE_SIZE = 8;

export const CourseDetailSkeleton: React.FC = () => (
  <div className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 animate-pulse">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-slate-200" />
      <div className="space-y-1.5">
        <div className="w-36 h-3 rounded bg-slate-200" />
        <div className="w-32 h-6 rounded bg-slate-200" />
      </div>
    </div>
    <div className="h-32 rounded-2xl bg-slate-200" />
    <div className="flex items-center gap-6 border-b border-slate-200 pb-3">
      <div className="w-32 h-5 rounded bg-slate-200" />
      <div className="w-36 h-5 rounded bg-slate-200" />
      <div className="w-28 h-5 rounded bg-slate-200" />
    </div>
    <div className="h-72 rounded-2xl bg-slate-100" />
  </div>
);

export const CourseDetailPage: React.FC<CourseDetailPageProps> = ({
  courseId,
  backHref = "/admin/courses",
  courseData,
  isMentorView = false,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>("materials");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFocusField, setEditFocusField] = useState<
    "title" | "description" | undefined
  >(undefined);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [previewingMaterial, setPreviewingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [syllabusPage, setSyllabusPage] = useState(1);
  const [studentPage, setStudentPage] = useState(1);
  const [materialSearch, setMaterialSearch] = useState("");
  const [syllabusSearch, setSyllabusSearch] = useState("");
  const [syllabusBatchFilter, setSyllabusBatchFilter] = useState("all");
  const [syllabusStatusFilter, setSyllabusStatusFilter] =
    useState<AdminSyllabusStatusFilter>("all");
  const [studentSearch, setStudentSearch] = useState("");
  const debouncedMaterialSearch = useDebouncedValue(materialSearch, 350);
  const debouncedSyllabusSearch = useDebouncedValue(syllabusSearch, 350);
  const debouncedStudentSearch = useDebouncedValue(studentSearch, 350);

  // Reset pagination when search changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [debouncedMaterialSearch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSyllabusPage(1);
  }, [debouncedSyllabusSearch, syllabusBatchFilter, syllabusStatusFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStudentPage(1);
  }, [debouncedStudentSearch]);

  // ── Fetch Course ──
  const {
    data: courseRes,
    isLoading: isCourseLoading,
    isError: isCourseError,
    refetch: refetchCourse,
  } = useCourse(courseId, { enabled: !courseData });
  const course = courseData ?? courseRes?.data;

  // ── Fetch Materials ──
  const {
    data: materialsResponse,
    isLoading: isMaterialsLoading,
    isFetching: isMaterialsFetching,
    isError: isMaterialsError,
    refetch: refetchMaterials,
  } = useMaterialsByCourse(
    courseId,
    {
      start: (currentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedMaterialSearch.trim() || undefined,
    },
    { enabled: Boolean(courseId) },
  );

  const materialsData = useMemo(() => {
    const raw = materialsResponse?.data;
    if (raw && "items" in raw) {
      return {
        items: (raw.items ?? []) as MaterialResponseDto[],
        totalCount: raw.totalCount ?? 0,
        totalPages: raw.totalPages ?? 1,
      };
    }
    const arr = Array.isArray(raw) ? (raw as MaterialResponseDto[]) : [];
    return {
      items: arr,
      totalCount: arr.length,
      totalPages: 1,
    };
  }, [materialsResponse]);

  // ── Fetch Syllabus ──
  const {
    data: syllabusRes,
    isLoading: isSyllabusLoading,
    isFetching: isSyllabusFetching,
    isError: isSyllabusError,
    refetch: refetchSyllabus,
  } = useCourseSyllabus(
    {
      courseId,
      batchId: syllabusBatchFilter === "all" ? undefined : syllabusBatchFilter,
      isCompleted:
        syllabusStatusFilter === "all"
          ? undefined
          : syllabusStatusFilter === "completed",
      start: (syllabusPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedSyllabusSearch.trim() || undefined,
      sortCol: "sortOrder",
      sortDir: "asc",
    },
    { enabled: Boolean(courseId) },
  );

  const syllabusData = useMemo(() => {
    const raw = syllabusRes?.data;
    return {
      items: raw?.items ?? [],
      totalCount: raw?.totalCount ?? 0,
      totalPages: raw?.totalPages ?? 1,
    };
  }, [syllabusRes]);

  // ── Fetch Enrolled Students ──
  const {
    data: enrolmentsRes,
    isLoading: isEnrolmentsLoading,
    isFetching: isEnrolmentsFetching,
  } = useEnrolments(
    {
      courseId,
      start: (studentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      search: debouncedStudentSearch.trim() || undefined,
    },
    { enabled: Boolean(courseId) && !isMentorView },
  );

  const enrolmentsData = useMemo(() => {
    const raw = enrolmentsRes?.data;
    const items = (raw?.items ?? []) as EnrolledStudent[];
    return {
      items,
      totalCount: raw?.totalCount ?? 0,
      totalPages: raw?.totalPages ?? 1,
    };
  }, [enrolmentsRes]);

  // ── Mutations ──
  const updateCourseMutation = useUpdateCourse();
  const publishCourseMutation = usePublishCourse();
  const archiveCourseMutation = useArchiveCourse();
  const uploadMaterialMutation = useUploadMaterial();

  // ── Handlers ──
  const handleStatusChange = async (newStatus: string) => {
    if (!course || newStatus === course.status || isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      if (newStatus === "Published") {
        await publishCourseMutation.mutateAsync(course.courseId);
        showToast.success(`Course "${course.title}" published successfully.`);
      } else if (newStatus === "Archived") {
        await archiveCourseMutation.mutateAsync(course.courseId);
        showToast.success(`Course "${course.title}" archived successfully.`);
      } else {
        await updateCourseMutation.mutateAsync({
          id: course.courseId,
          payload: {
            title: course.title,
            description: course.description,
            mentorId: course.mentorId ?? 0,
            courseStatusId: 1,
          },
        });
        showToast.success(`Course "${course.title}" reverted to Draft.`);
      }
    } catch (err: unknown) {
      showToast.error(
        err instanceof Error ? err.message : "Failed to change course status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleEditSubmit = async (data: {
    title: string;
    description: string;
    mentorId?: number;
  }) => {
    if (!course) return;
    await updateCourseMutation.mutateAsync({
      id: course.courseId,
      payload: {
        title: data.title,
        description: data.description,
        mentorId: data.mentorId ?? 0,
      },
    });
    showToast.success("Course details updated successfully.");
    setIsEditModalOpen(false);
  };

  const handleUploadSubmitApi = async (payload: UploadMaterialPayload) => {
    await uploadMaterialMutation.mutateAsync(payload);
  };

  // ── Tab definitions ──
  const tabs = [
    {
      id: "materials" as TabId,
      label: "Study Materials",
      icon: <FolderOpen className="w-4 h-4" />,
      count: materialsData.totalCount || course?.attachmentCount || 0,
    },
    {
      id: "syllabus" as TabId,
      label: "Syllabus",
      icon: <ListChecks className="w-4 h-4" />,
      count: syllabusData.totalCount,
    },
    ...(!isMentorView
      ? [
          {
            id: "students" as TabId,
            label: "Enrolled Students",
            icon: <Users className="w-4 h-4" />,
            count: enrolmentsData.totalCount,
          },
        ]
      : []),
    {
      id: "overview" as TabId,
      label: "Overview",
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  // ── Loading State ──
  if (!courseData && isCourseLoading) {
    return <CourseDetailSkeleton />;
  }

  // ── Error / Not Found ──
  if ((!courseData && isCourseError) || !course) {
    return (
      <div className="flex-1 p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Courses
        </Link>
        <div className="bg-white rounded-3xl border border-rose-200 p-12 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Course not found</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            The course you are looking for does not exist or an error occurred
            while loading.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => refetchCourse()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
            >
              Try Again
            </button>
            <Link
              href={backHref}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              Back to Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      {/* ── Breadcrumb & Title ── */}
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href={backHref}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-2xs transition shrink-0"
          aria-label="Back to Courses"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Link
              href={backHref}
              className="hover:text-indigo-600 transition shrink-0"
            >
              Courses
            </Link>
            <span>/</span>
            <span className="text-slate-600 truncate max-w-[240px] sm:max-w-md">
              {course.title}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Course Detail
          </h1>
        </div>
      </div>

      {/* ── Bold Hero Cover ── */}
      <CourseDetailHero
        course={course}
        readOnly={isMentorView}
        materialsCount={materialsData.totalCount || course.attachmentCount || 0}
        studentsCount={!isMentorView ? enrolmentsData.totalCount : undefined}
        isUpdatingStatus={isUpdatingStatus}
        onStatusChange={handleStatusChange}
        onEdit={
          !isMentorView
            ? () => {
                setEditFocusField("title");
                setIsEditModalOpen(true);
              }
            : undefined
        }
        onUpload={!isMentorView ? () => setIsUploadModalOpen(true) : undefined}
      />

      {/* ── Flat Tabbed Workspace ── */}
      <div>
        <div className="overflow-x-auto">
          <Tabs<TabId>
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="underline"
            size="sm"
          />
        </div>

        <div className="animate-[fadeIn_0.2s_ease-out]">
          {activeTab === "materials" &&
            (isMaterialsError ? (
              <ErrorState
                title="Couldn't load study materials"
                description="Study materials could not be loaded for this course. Please try again."
                onRetry={() => refetchMaterials()}
              />
            ) : (
              <CourseMaterialsTab
                items={materialsData.items}
                totalCount={materialsData.totalCount}
                totalPages={materialsData.totalPages}
                currentPage={currentPage}
                pageSize={PAGE_SIZE}
                isLoading={isMaterialsLoading}
                isFetching={isMaterialsFetching}
                searchQuery={materialSearch}
                onSearchChange={setMaterialSearch}
                onPageChange={setCurrentPage}
                onUpload={
                  !isMentorView ? () => setIsUploadModalOpen(true) : undefined
                }
                onRefetch={refetchMaterials}
                readOnly={isMentorView}
              />
            ))}

          {activeTab === "syllabus" && (
            <CourseSyllabusTab
              courseId={courseId}
              items={syllabusData.items}
              totalCount={syllabusData.totalCount}
              totalPages={syllabusData.totalPages}
              currentPage={syllabusPage}
              pageSize={PAGE_SIZE}
              isLoading={isSyllabusLoading}
              isFetching={isSyllabusFetching}
              isError={isSyllabusError}
              readOnly={isMentorView}
              searchQuery={syllabusSearch}
              onSearchChange={setSyllabusSearch}
              batchFilter={syllabusBatchFilter}
              onBatchFilterChange={setSyllabusBatchFilter}
              statusFilter={syllabusStatusFilter}
              onStatusFilterChange={setSyllabusStatusFilter}
              onPageChange={setSyllabusPage}
              onRefetch={refetchSyllabus}
            />
          )}

          {!isMentorView && activeTab === "students" && (
            <CourseStudentsTab
              students={enrolmentsData.items}
              totalCount={enrolmentsData.totalCount}
              totalPages={enrolmentsData.totalPages}
              currentPage={studentPage}
              pageSize={PAGE_SIZE}
              isLoading={isEnrolmentsLoading}
              isFetching={isEnrolmentsFetching}
              searchQuery={studentSearch}
              onSearchChange={setStudentSearch}
              onPageChange={setStudentPage}
              onEnrollStudent={() => setIsEnrollModalOpen(true)}
            />
          )}

          {activeTab === "overview" && (
            <CourseOverviewTab
              course={course}
              onEdit={
                !isMentorView
                  ? () => {
                      setEditFocusField("description");
                      setIsEditModalOpen(true);
                    }
                  : undefined
              }
            />
          )}
        </div>
      </div>

      {/* ── Edit Course Modal ── */}
      {!isMentorView && isEditModalOpen && (
        <CourseModal
          isOpen={isEditModalOpen}
          focusField={editFocusField}
          initialData={
            course
              ? ({
                  id: course.courseId,
                  courseId: course.courseId,
                  title: course.title,
                  description: course.description || "",
                  mentorId: course.mentorId ?? null,
                  mentorName: course.mentorName ?? null,
                  status: course.status as "Published" | "Draft" | "Archived",
                  materialsCount: materialsData.totalCount,
                  createdAt: course.createdAt,
                  updatedAt: course.updatedAt,
                } as Course)
              : null
          }
          onClose={() => {
            setIsEditModalOpen(false);
            setEditFocusField(undefined);
          }}
          onSubmit={handleEditSubmit}
        />
      )}

      {/* ── Upload Material Modal ── */}
      {!isMentorView && isUploadModalOpen && (
        <UploadMaterialModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          courses={course ? [course as unknown as Course] : []}
          defaultCourseId={courseId}
          onMaterialUploaded={() => {}}
          onSubmitApi={handleUploadSubmitApi}
        />
      )}

      {isMentorView && (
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
      )}

      {!isMentorView && isEnrollModalOpen && (
        <EnrollStudentModal
          isOpen={isEnrollModalOpen}
          onClose={() => setIsEnrollModalOpen(false)}
          defaultCourseId={courseId}
          defaultCourseTitle={course.title}
        />
      )}
    </div>
  );
};

export default CourseDetailPage;
