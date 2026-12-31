"use client";

import React from "react";
import { Course, CourseDto } from "../types";
import CourseCard from "./CourseCard";
import CourseListRow from "./CourseListRow";
import CourseEmptyState from "./CourseEmptyState";

export type CourseItem = CourseDto | Course;

export interface CourseGridProps<T extends CourseItem = CourseItem> {
  courses: T[];
  materialsMap?: Record<string, number>;
  onViewCourse: (course: T) => void;
  onViewMaterials?: (course: T) => void;
  onUploadMaterial?: (course: T) => void;
  onStartLearning?: (course: T) => void;
  onResetFilters?: () => void;
  searchQuery?: string;
  viewMode?: "grid" | "list";
  /** When true (and no courses yet), a skeleton placeholder grid is shown. */
  isLoading?: boolean;
}

function SkeletonCard() {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden animate-pulse flex flex-col">
      {/* Top Banner placeholder */}
      <div className="relative h-38 sm:h-40 bg-gradient-to-br from-slate-200 via-slate-200/90 to-slate-300/80 p-4 sm:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="h-5 w-20 rounded-full bg-white/50" />
        </div>
        <div className="h-10 w-14 rounded-xl bg-white/40" />
      </div>

      {/* Body Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-slate-200" />
            <div className="h-3 w-28 rounded bg-slate-200" />
          </div>
          <div className="h-5 w-3/4 rounded-md bg-slate-200/90" />
          <div className="h-10 w-full rounded-md bg-slate-100" />
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-slate-200" />
            <div className="h-3.5 w-24 rounded bg-slate-200/80" />
          </div>
          <div className="h-3.5 w-16 rounded bg-slate-200/70" />
        </div>

        <div className="pt-2 border-t border-slate-100/90 flex items-center justify-between min-h-[42px] gap-2">
          <div className="h-7 w-24 rounded-full bg-slate-200/80" />
          <div className="h-8 w-28 rounded-xl bg-slate-200/90" />
        </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 animate-pulse flex flex-col md:flex-row md:items-center justify-between gap-4 min-h-[96px]">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <div className="w-14 h-14 rounded-2xl bg-slate-200 shrink-0" />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 w-28 bg-slate-200 rounded" />
          <div className="h-5 w-2/5 bg-slate-200/90 rounded" />
          <div className="h-3.5 w-48 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        <div className="h-9 w-36 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export function CourseGrid<T extends CourseItem = CourseItem>({
  courses,
  materialsMap = {},
  onViewCourse,
  onViewMaterials,
  onUploadMaterial,
  onStartLearning,
  onResetFilters,
  searchQuery,
  viewMode = "grid",
  isLoading = false,
}: CourseGridProps<T>): React.ReactElement {
  if (isLoading && courses.length === 0) {
    if (viewMode === "list") {
      return (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonRow key={idx} />
          ))}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <CourseEmptyState
        onResetFilters={onResetFilters}
        searchQuery={searchQuery}
      />
    );
  }

  if (viewMode === "list") {
    return (
      <div className="space-y-3">
        {courses.map((course) => {
          const courseId =
            (typeof (course as unknown as Record<string, unknown>).courseId ===
              "string" &&
              ((course as unknown as Record<string, unknown>)
                .courseId as string)) ||
            (typeof (course as unknown as Record<string, unknown>).id ===
              "string" &&
              ((course as unknown as Record<string, unknown>).id as string)) ||
            "";
          return (
            <CourseListRow
              key={courseId}
              course={course as unknown as Course}
              materialsCount={
                materialsMap[courseId] ??
                ((course as unknown as Record<string, unknown>)
                  .materialsCount as number) ??
                0
              }
              onViewCourse={onViewCourse as (course: Course) => void}
              onViewMaterials={onViewMaterials as (course: Course) => void}
              onUploadMaterial={onUploadMaterial as (course: Course) => void}
              onStartLearning={onStartLearning as (course: Course) => void}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
      {courses.map((course) => {
        const courseId =
          (typeof (course as unknown as Record<string, unknown>).courseId ===
            "string" &&
            ((course as unknown as Record<string, unknown>)
              .courseId as string)) ||
          (typeof (course as unknown as Record<string, unknown>).id ===
            "string" &&
            ((course as unknown as Record<string, unknown>).id as string)) ||
          "";
        return (
          <div
            key={courseId}
            className="h-full flex flex-col transition-all duration-300"
          >
            <CourseCard
              course={course}
              materialsCount={
                materialsMap[courseId] ??
                ((course as unknown as Record<string, unknown>)
                  .materialsCount as number) ??
                0
              }
              onViewCourse={onViewCourse}
              onViewMaterials={onViewMaterials}
              onUploadMaterial={onUploadMaterial}
              onStartLearning={onStartLearning}
            />
          </div>
        );
      })}
    </div>
  );
}

export default CourseGrid;
