"use client";

import React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Course } from "@/modules/courses/types";
import Tooltip from "@/components/ui/Tooltip";
import CommonTable from "@/components/ui/CommonTable";
import Pagination from "@/components/ui/Pagination";
import LottieAnimation from "@/components/common/LottieAnimation";
import { toPascalCase } from "@/utils/formatters";
import emptyAnimation from "./../../../../public/animations/empty.json";
import {
  COURSE_STATUS_OPTIONS,
  CourseStatusControl,
  CourseTableActions,
} from "./CourseTableControls";
import {
  COURSE_GRADIENT_CLASSES,
  CourseGridView,
  CourseMobileCards,
  RichCourse,
} from "./CourseAltViews";

export { COURSE_STATUS_OPTIONS };

export interface CourseTableProps {
  courses: Course[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onStatusChange?: (course: Course, newStatus: string) => void;
  updatingStatusId?: string | null;
  onOpenMaterials: (course: Course) => void;
  onOpenUpload?: (courseId?: string) => void;
  onOpenEdit?: (course: Course) => void;
  basePath?: string;
  readOnly?: boolean;
  viewMode?: "list" | "grid";
  isSuperAdmin?: boolean;
}

export const CourseTable: React.FC<CourseTableProps> = ({
  courses,
  isLoading,
  isFetching,
  isError,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onStatusChange,
  updatingStatusId = null,
  onOpenMaterials,
  onOpenUpload,
  onOpenEdit,
  basePath = "/admin",
  readOnly = false,
  viewMode = "list",
  isSuperAdmin = false,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const renderStatus = (course: Course) => (
    <CourseStatusControl
      course={course}
      isUpdating={updatingStatusId === course.courseId}
      onStatusChange={onStatusChange}
    />
  );

  const renderActions = (course: Course, isMobile = false) => (
    <CourseTableActions
      course={course}
      basePath={basePath}
      isMobile={isMobile}
      onOpenMaterials={onOpenMaterials}
      onOpenUpload={onOpenUpload}
      onOpenEdit={onOpenEdit}
    />
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading courses ...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="p-8 sm:p-12 text-center text-slate-400">
          {isError ? (
            <div className="flex flex-col items-center justify-center gap-2">
              <p className="text-rose-600 font-semibold text-xs sm:text-sm">
                Failed to load courses.
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition cursor-pointer"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <LottieAnimation animationData={emptyAnimation} />
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-2">
                No courses match your filter criteria.
              </p>
            </div>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <CourseGridView
          courses={courses}
          basePath={basePath}
          isFetching={isFetching}
          renderStatus={renderStatus}
          renderActions={renderActions}
          isSuperAdmin={isSuperAdmin}
        />
      ) : (
        <>
          <CourseMobileCards
            courses={courses}
            basePath={basePath}
            isFetching={isFetching}
            renderStatus={renderStatus}
            renderActions={renderActions}
            isSuperAdmin={isSuperAdmin}
          />

          {/* Desktop Table View (lg+) */}
          <div className="hidden lg:block">
            <CommonTable
              headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
              bodyClassName={`divide-y divide-slate-100 transition-opacity duration-200 ${isFetching ? "opacity-75" : "opacity-100"}`}
              rowClassName="hover:bg-slate-50/70 transition-colors"
              data={courses}
              getRowKey={(course) => course.id}
              columns={[
                {
                  key: "title",
                  header: "Title & Description",
                  className: "py-4 px-5",
                  render: (course) => {
                    const rich = course as RichCourse;
                    const gradient =
                      COURSE_GRADIENT_CLASSES[rich.themeGradient || "indigo"] ||
                      COURSE_GRADIENT_CLASSES.indigo;
                    return (
                      <div className="flex items-start gap-3 max-w-xl">
                        {readOnly && (
                          <div
                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center font-mono text-xs font-extrabold shrink-0 shadow-xs`}
                          >
                            {rich.thumbnailGraphic || "</>"}
                          </div>
                        )}
                        <div className="space-y-1 min-w-0 flex-1">
                          {(rich.isWorking || rich.courseCode) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {rich.isWorking && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Working
                                </span>
                              )}
                              {rich.courseCode && (
                                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold border border-indigo-100">
                                  {rich.courseCode}
                                </span>
                              )}
                            </div>
                          )}
                          <Tooltip content={course.title}>
                            <Link
                              href={`${basePath}/courses/${course.id}`}
                              className="font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm sm:text-base leading-snug truncate block"
                            >
                              {course.title}
                            </Link>
                          </Tooltip>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed truncate">
                            {course.description || "No description provided"}
                          </p>
                        </div>
                      </div>
                    );
                  },
                },
                {
                  key: "status",
                  header: "Status",
                  className: "py-4 px-4 w-36 whitespace-nowrap",
                  render: (course) => renderStatus(course),
                },
                ...(isSuperAdmin
                  ? [
                      {
                        key: "tenant",
                        header: "Tenant",
                        className:
                          "py-4 px-4 w-40 max-w-[160px] whitespace-nowrap",
                        render: (course: Course) => (
                          <Tooltip
                            content={toPascalCase(
                              (course as RichCourse).tenantName,
                            )}
                          >
                            <span className="text-xs text-slate-500 truncate">
                              {toPascalCase(
                                (course as RichCourse).tenantName,
                              ) || "—"}
                            </span>
                          </Tooltip>
                        ),
                      },
                    ]
                  : []),
                {
                  key: "created",
                  header: readOnly ? "Structure & Enrollment" : "Created",
                  className:
                    "py-4 px-4 w-48 text-xs text-slate-500 whitespace-nowrap",
                  render: (course) => {
                    const rich = course as RichCourse;
                    if (readOnly) {
                      return (
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-700">
                            {rich.duration || "—"} • {rich.modulesCount ?? 0}{" "}
                            modules
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {rich.enrolledCount ??
                              rich.enrolledStudentsCount ??
                              0}{" "}
                            enrolled students
                          </p>
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-0.5">
                        <p className="font-medium text-slate-700">
                          {course.createdAt
                            ? new Date(course.createdAt).toLocaleDateString()
                            : "Recently"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {course.createdByName || "Admin"}
                        </p>
                      </div>
                    );
                  },
                },
                {
                  key: "actions",
                  header: "Actions",
                  className: "py-4 px-5 w-56 whitespace-nowrap",
                  render: (course) => (
                    <div className="flex items-center justify-end">
                      {renderActions(course, false)}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </>
      )}

      {!isLoading && totalCount > 0 && (
        <div className="px-4 sm:px-5 border-t border-slate-100">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            itemLabel="courses"
            variant="numbered"
            showPageNumbers
            alwaysShow
          />
        </div>
      )}
    </div>
  );
};

export default CourseTable;
