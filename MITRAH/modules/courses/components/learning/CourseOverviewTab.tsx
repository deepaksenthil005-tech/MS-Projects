"use client";

import React from "react";

export interface CourseOverviewTabProps {
  description: string;
  instructor: string;
  enrollmentStatus: string;
  totalMaterials: number;
  publishedDate?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export const CourseOverviewTab: React.FC<CourseOverviewTabProps> = ({
  description,
  instructor,
  enrollmentStatus,
  totalMaterials,
  publishedDate,
  createdDate,
  updatedDate,
}) => {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: About This Course with Scrollable Description */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 overflow-hidden min-w-0 flex flex-col justify-start">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4 shrink-0">
          <h3 className="text-base font-bold text-slate-900">
            About This Course
          </h3>

        </div>

        <div className="max-h-[360px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-slate-200 hover:scrollbar-thumb-slate-300">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line break-words break-all sm:break-words">
            {description}
          </p>
        </div>
      </div>

      {/* Right: Instructor Card & Course Information Timeline */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Instructor
          </h4>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shrink-0">
              {instructor.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {instructor}
              </p>
              <p className="text-xs text-indigo-600 font-medium">
                Course Instructor & Administrator
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            Mitrah Career Labs Administrator responsible for this course content and learning materials.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Course Information
          </h4>

          <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Status</span>
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              {enrollmentStatus}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Materials</span>
            <span className="font-bold text-indigo-700">
              {totalMaterials} files
            </span>
          </div>

          {publishedDate && (
            <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Published</span>
              <span className="font-bold text-slate-800">{publishedDate}</span>
            </div>
          )}

          {createdDate && (
            <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Created</span>
              <span className="font-bold text-slate-800">{createdDate}</span>
            </div>
          )}

          {updatedDate && (
            <div className="flex items-center justify-between text-xs py-1.5">
              <span className="text-slate-500">Last Updated</span>
              <span className="font-bold text-slate-800">{updatedDate}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CourseOverviewTab;

