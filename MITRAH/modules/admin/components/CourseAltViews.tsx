"use client";

import React from "react";
import Link from "next/link";
import { Clock, FolderOpen, Layers, Users, Building } from "lucide-react";
import { Course } from "@/modules/courses/types";
import { toPascalCase } from "@/utils/formatters";

export type RichCourse = Course & {
  courseCode?: string;
  categoryLabel?: string;
  modulesCount?: number;
  enrolledCount?: number;
  isWorking?: boolean;
};

export const COURSE_GRADIENT_CLASSES: Record<string, string> = {
  darkNavy: "from-slate-800 via-indigo-950 to-slate-900 text-cyan-200",
  teal: "from-teal-600 via-emerald-700 to-cyan-800 text-teal-50",
  purple: "from-violet-600 via-purple-700 to-indigo-800 text-purple-100",
  amber: "from-amber-500 via-orange-600 to-rose-600 text-amber-50",
  indigo: "from-indigo-600 via-indigo-700 to-violet-800 text-indigo-100",
};

interface CourseAltViewProps {
  courses: Course[];
  basePath: string;
  isFetching: boolean;
  renderStatus: (course: Course) => React.ReactNode;
  renderActions: (course: Course, isMobile?: boolean) => React.ReactNode;
  readOnly?: boolean;
  isSuperAdmin?: boolean;
}

export const CourseGridView: React.FC<CourseAltViewProps> = ({
  courses,
  basePath,
  isFetching,
  renderStatus,
  renderActions,
  isSuperAdmin = false,
}) => {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-4 sm:p-5 transition-opacity duration-200 ${
        isFetching ? "opacity-75" : "opacity-100"
      }`}
    >
      {courses.map((course) => {
        const rich = course as RichCourse;
        const gradient =
          COURSE_GRADIENT_CLASSES[rich.themeGradient || "indigo"] ||
          COURSE_GRADIENT_CLASSES.indigo;
        const materialsQty = rich.attachmentCount ?? rich.materialsCount ?? 0;
        const enrolledQty =
          rich.enrolledCount ??
          (rich.enrolledStudentsCount ? Number(rich.enrolledStudentsCount) : 0);

        return (
          <div
            key={course.id}
            className={`rounded-2xl bg-white overflow-hidden transition-all flex flex-col justify-between ${
              rich.isWorking
                ? "border-2 border-emerald-400 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/15"
                : "border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200"
            }`}
          >
            <div>
              <div
                className={`h-28 bg-gradient-to-br ${gradient} p-4 flex items-start justify-between relative`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {rich.isWorking && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wide shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Working
                    </span>
                  )}
                  {rich.courseCode && (
                    <span className="px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-xs text-white font-mono text-[11px] font-bold">
                      {rich.courseCode}
                    </span>
                  )}
                </div>
                <span className="text-2xl font-black opacity-30 select-none font-mono">
                  {rich.thumbnailGraphic || "</>"}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`${basePath}/courses/${course.id}`}
                    className="font-bold text-slate-900 hover:text-indigo-600 transition-colors text-base leading-snug line-clamp-2"
                  >
                    {toPascalCase(course.title)}
                  </Link>
                  <div className="shrink-0">{renderStatus(course)}</div>
                </div>
                {course.description && (
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  {rich.duration && (
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium truncate">
                        {rich.duration}
                      </span>
                    </div>
                  )}
                  {rich.modulesCount !== undefined && (
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium">
                        {rich.modulesCount} Modules
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                    <FolderOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium">
                      {materialsQty} Materials
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium">{enrolledQty} Enrolled</span>
                  </div>
                  {isSuperAdmin && course.tenantName && (
                    <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-medium truncate">
                        {toPascalCase(course.tenantName)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
              {renderActions(course, true)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const CourseMobileCards: React.FC<CourseAltViewProps> = ({
  courses,
  basePath,
  isFetching,
  renderStatus,
  renderActions,
  isSuperAdmin = false,
}) => {
  return (
    <div
      className={`grid grid-cols-1 gap-3 p-4 lg:hidden transition-opacity duration-200 ${
        isFetching ? "opacity-75" : "opacity-100"
      }`}
    >
      {courses.map((course) => {
        const rich = course as RichCourse;
        return (
          <div
            key={course.id}
            className={`rounded-2xl bg-white p-4 shadow-sm space-y-3 ${
              rich.isWorking
                ? "border-2 border-emerald-400 ring-2 ring-emerald-500/15"
                : "border border-slate-200/90"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {(rich.isWorking || rich.courseCode) && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {rich.isWorking && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Working
                      </span>
                    )}
                    {rich.courseCode && (
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold">
                        {rich.courseCode}
                      </span>
                    )}
                  </div>
                )}
                <Link
                  href={`${basePath}/courses/${course.id}`}
                  className="font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm sm:text-base leading-snug truncate block"
                >
                  {course.title}
                </Link>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1">
                  {course.description || "No description provided"}
                </p>
              </div>
              <div className="shrink-0">{renderStatus(course)}</div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 flex-wrap">
              <div className="text-[11px] text-slate-400">
                {rich.duration ? (
                  <>
                    <span className="font-medium text-slate-600">
                      {rich.duration}
                    </span>
                    {" • "}
                    <span>{rich.modulesCount ?? 0} modules</span>
                    {" • "}
                    <span>
                      {rich.enrolledCount ?? rich.enrolledStudentsCount ?? 0}{" "}
                      students
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-medium text-slate-600">
                      {course.createdAt
                        ? new Date(course.createdAt).toLocaleDateString()
                        : "Recently"}
                    </span>
                    {" • "}
                    <span>{course.createdByName || "Admin"}</span>
                  </>
                )}
                {isSuperAdmin && course.tenantName && (
                  <span className="block mt-0.5 text-[10px] text-slate-500">
                    Tenant: {toPascalCase(course.tenantName)}
                  </span>
                )}
              </div>
              <div className="shrink-0">{renderActions(course, true)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
