"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  Clock,
  Layers,
  Loader2,
  MapPin,
  Radio,
  Users,
  Video,
} from "lucide-react";
import type { ScheduledClass } from "@/types/scheduleClass";
import type { Course } from "@/modules/courses/types";
import type { MentorAssignedBatch } from "@/services/dashboard";
import CourseGrid from "@/modules/courses/components/CourseGrid";
import { formatDateLabel, formatTime12h } from "../../utils/formatters";

export interface MentorScheduleSectionsProps {
  todaysClasses: ScheduledClass[];
  upcomingClasses: ScheduledClass[];
}

function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          {title}
        </h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
      >
        <span>{linkLabel}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export const MentorScheduleSections: React.FC<MentorScheduleSectionsProps> = ({
  todaysClasses,
  upcomingClasses,
}) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <section className="xl:col-span-7 h-full min-h-[330px] bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4 flex flex-col">
        <SectionHeader
          title="Today's Scheduled Classes"
          subtitle="Sessions scheduled for today across your batches"
          href="/mentor/calendar"
          linkLabel="Calendar view"
        />

        {todaysClasses.length === 0 ? (
          <div className="flex flex-1 min-h-[220px] flex-col items-center justify-center py-10 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60">
            <CalendarClock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              No classes scheduled for today
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Check upcoming classes for your next cohort session.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {todaysClasses.map((cls) => {
              const isLive = cls.status === "Live";
              return (
                <div
                  key={cls.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-white p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          isLive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-indigo-50 text-indigo-700 border-indigo-200"
                        }`}
                      >
                        {isLive ? (
                          <Radio className="w-3 h-3 animate-pulse" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {cls.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {formatTime12h(cls.startTime)} –{" "}
                        {formatTime12h(cls.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {cls.mode === "Online" ? (
                          <Video className="w-3 h-3 text-indigo-600" />
                        ) : cls.mode === "Offline" ? (
                          <MapPin className="w-3 h-3 text-amber-600" />
                        ) : (
                          <Layers className="w-3 h-3 text-emerald-600" />
                        )}
                        {cls.mode}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {cls.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-indigo-600">
                        {cls.courseTitle}
                      </span>
                      {" • "}
                      <span>{cls.batchName}</span>
                      {cls.location ? ` • ${cls.location}` : ""}
                    </p>
                  </div>
                  <Link
                    href="/mentor/schedule-classes"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-xs font-bold text-slate-700 hover:text-indigo-700 transition shrink-0 self-start sm:self-center"
                  >
                    <span>View Schedule</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="xl:col-span-5 h-full min-h-[330px] bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4 flex flex-col">
        <SectionHeader
          title="Upcoming Classes"
          subtitle="Next sessions on your calendar"
          href="/mentor/schedule-classes"
          linkLabel="Schedule"
        />

        <div className="flex-1 space-y-2.5">
          {upcomingClasses.length === 0 ? (
            <div className="h-full min-h-[220px] rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center px-4">
              <CalendarClock className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-700">
                No upcoming classes
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                New sessions will appear here when they are scheduled.
              </p>
            </div>
          ) : (
            upcomingClasses.map((cls) => (
              <div
                key={cls.id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {cls.title}
                  </p>
                  <p className="text-[11px] font-medium text-indigo-600 truncate">
                    {cls.courseTitle} • {cls.batchName}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-indigo-500" />
                      {formatDateLabel(cls.classDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatTime12h(cls.startTime)}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                  {cls.mode}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export interface MentorCourseBatchSectionsProps {
  courses: Course[];
  batches: MentorAssignedBatch[];
  isCoursesLoading?: boolean;
  onViewCourse: (course: Course) => void;
}

export const MentorCourseBatchSections: React.FC<
  MentorCourseBatchSectionsProps
> = ({ courses, batches, isCoursesLoading = false, onViewCourse }) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <section className="xl:col-span-7 h-full min-h-[330px] bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Assigned Courses
            </h2>
            <p className="text-xs text-slate-500">
              All courses assigned to your mentor account
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/mentor/courses"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              <span>All Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {isCoursesLoading && courses.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <p className="text-xs font-medium">Loading courses...</p>
          </div>
        ) : (
          <CourseGrid
            courses={courses}
            onViewCourse={(course) => onViewCourse(course)}
            viewMode="list"
          />
        )}
      </section>

      <section className="xl:col-span-5 h-full min-h-[330px] bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4 flex flex-col">
        <SectionHeader
          title="Assigned Batches"
          subtitle="Active and upcoming approved cohorts assigned to you"
          href="/mentor/batches"
          linkLabel="All Batches"
        />

        <div className="flex-1 space-y-2.5">
          {batches.length === 0 ? (
            <div className="h-full min-h-48 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center px-4">
              <Layers className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-700">
                No assigned batches
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Batches assigned to you will appear here.
              </p>
            </div>
          ) : (
            batches.map((batch) => (
              <Link
                key={batch.batchId}
                href={`/mentor/batches/${batch.batchId}`}
                className="group rounded-2xl border border-slate-200/90 p-3.5 hover:border-indigo-300 hover:shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/30 hover:bg-white"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                      {batch.batchCode || "Batch"}
                    </span>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition truncate">
                      {batch.batchName}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {batch.courseTitle} • {batch.mode}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50/80 text-indigo-700 text-xs font-bold">
                    <Users className="w-3.5 h-3.5" />
                    {batch.studentCount}/
                    {batch.totalSeats ?? batch.studentCount}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      batch.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : batch.status === "Upcoming"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {batch.status}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
