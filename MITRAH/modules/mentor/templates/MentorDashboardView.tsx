"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Layers,
  Sparkles,
  Users,
} from "lucide-react";
import { useMyProfile } from "@/hooks/useProfile";
import { useAppDispatch } from "@/store/hooks";
import {
  MentorStatCardGrid,
  MentorStatCardItem,
} from "../components/MentorStatCardGrid";
import {
  MentorCourseBatchSections,
  MentorScheduleSections,
} from "../components/dashboard/MentorDashboardSections";
import "@/styles/animations.css";
import StudentEnrolmentAnalyticsChart from "@/modules/admin/components/StudentEnrolmentAnalyticsChart";
import { useMentorOverview } from "@/hooks/useDashboard";
import {
  normalizeScheduledClass,
  syncMentorAuthProfile,
  useClientTodayIso,
  useMentorCookieUser,
} from "../utils/formatters";

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function MentorDashboardView() {
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const overviewDate = useClientTodayIso();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const storedUser = useMentorCookieUser();
  const { data: profileRes } = useMyProfile();
  const profile = profileRes?.data;
  const {
    data: overviewRes,
    isLoading,
    isError,
  } = useMentorOverview(
    { date: overviewDate, upcomingLimit: 10 },
    { enabled: Boolean(overviewDate), retry: false },
  );
  const apiOverview = overviewRes?.data;
  const overview = apiOverview;

  useEffect(() => {
    if (!profile) return;
    syncMentorAuthProfile(dispatch, profile);
  }, [profile, dispatch]);

  const mentorName = isHydrated
    ? overview?.mentorName?.trim() ||
      profile?.fullName?.trim() ||
      storedUser?.fullName?.trim() ||
      "Mentor"
    : "Mentor";
  const mentorShortId = isHydrated ? overview?.mentorCode || null : null;
  const heroSubtitle = isHydrated
    ? [
        overview?.designation || profile?.roleName || "Mentor",
        overview?.email || profile?.email || storedUser?.email,
        overview?.locationName || profile?.address || profile?.locationName,
      ]
        .filter(Boolean)
        .join(" • ")
    : "Mentor";

  const stats = overview?.statistics;
  const assignedCourses = (overview?.assignedCourses ?? []).map((course) => ({
    id: course.courseId,
    courseId: course.courseId,
    title: course.title,
    description: course.description ?? "",
    status: course.status,
    materialsCount: course.materialsCount,
    attachmentCount: course.materialsCount,
    createdByName: "Admin",
  }));
  const assignedBatches = overview?.assignedBatches ?? [];
  const todaysClasses = (overview?.todaysClasses ?? []).map(
    normalizeScheduledClass,
  );
  const upcomingClassesList = (overview?.upcomingClasses ?? []).map(
    normalizeScheduledClass,
  );
  const chartItems = [
    {
      courseId: "assigned-courses",
      label: "Assigned Courses",
      value: stats?.totalAssignedCourses ?? 0,
    },
    {
      courseId: "assigned-batches",
      label: "Assigned Batches",
      value: stats?.totalAssignedBatches ?? 0,
    },
    {
      courseId: "assigned-students",
      label: "Assigned Students",
      value: stats?.totalAssignedStudents ?? 0,
    },
    {
      courseId: "upcoming-classes",
      label: "Upcoming Classes",
      value: stats?.upcomingClassesCount ?? 0,
    },
    {
      courseId: "completed-classes",
      label: "Completed Classes",
      value: stats?.completedClassesCount ?? 0,
    },
  ];
  const chartData = chartItems.map((item) => ({
    courseId: item.courseId,
    name: item.label,
    students: item.value,
  }));
  const chartTotal = chartItems.reduce((sum, item) => sum + item.value, 0);

  const statCards: MentorStatCardItem[] = [
    {
      label: "Assigned Courses",
      value: stats?.totalAssignedCourses ?? 0,
      sub: "Curriculums assigned",
      subClassName: "text-indigo-600",
      icon: BookOpen,
      iconBg: "bg-indigo-100 text-indigo-600",
      href: "/mentor/courses",
    },
    {
      label: "Approved Batches",
      value: stats?.totalAssignedBatches ?? 0,
      sub: "Admin-approved cohorts",
      subClassName: "text-emerald-600",
      icon: Layers,
      iconBg: "bg-emerald-100 text-emerald-600",
      href: "/mentor/batches",
    },
    {
      label: "Batch Students",
      value: stats?.totalAssignedStudents ?? 0,
      sub: "Across approved batches",
      subClassName: "text-violet-600",
      icon: Users,
      iconBg: "bg-violet-100 text-violet-600",
      href: "/mentor/batches",
    },
    {
      label: "Upcoming Classes",
      value: stats?.upcomingClassesCount ?? 0,
      sub: "Scheduled & live sessions",
      subClassName: "text-amber-600",
      icon: CalendarClock,
      iconBg: "bg-amber-100 text-amber-600",
      href: "/mentor/schedule-classes",
    },
    {
      label: "Completed Classes",
      value: stats?.completedClassesCount ?? 0,
      sub: "Delivered sessions",
      subClassName: "text-teal-600",
      icon: CheckCircle2,
      iconBg: "bg-teal-100 text-teal-600",
      href: "/mentor/schedule-classes",
    },
  ];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      {/* Welcome Hero + Quick Navigation */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl text-white p-6 sm:p-8 shadow-xl shadow-emerald-900/15">
        {/* Primary Flowing Gradient Layer */}
        <div
          className="pointer-events-none absolute inset-0 z-0 flow-gradient-layer"
          style={{
            backgroundImage:
              "linear-gradient(135deg, #064e3b 0%, #0f766e 48%, #0e7490 100%)",
          }}
        />

        {/* Floating Aurora Wave */}
        <div
          className="pointer-events-none absolute -inset-[40%] z-0 opacity-45 blur-3xl aurora-wave-layer"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, rgba(16, 185, 129, 0.45), transparent 55%), radial-gradient(circle at 75% 75%, rgba(34, 211, 238, 0.35), transparent 55%)",
          }}
        />

        {/* Shimmer light sweep */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent shimmer-sweep-layer" />
        </div>

        {/* Decorative concentric geometric rings */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          <svg
            className="absolute -right-20 -bottom-24 w-[540px] h-[380px] text-white/[0.09]"
            viewBox="0 0 500 400"
            fill="none"
          >
            <circle
              cx="280"
              cy="240"
              r="210"
              stroke="currentColor"
              strokeWidth="50"
            />
            <circle
              cx="280"
              cy="240"
              r="290"
              stroke="currentColor"
              strokeWidth="35"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Mentor Workspace</span>
              {mentorShortId && (
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold">
                  {mentorShortId}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Welcome back, {mentorName}!
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
              {heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/mentor/schedule-classes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs sm:text-sm font-bold shadow-md transition active:scale-95"
            >
              <CalendarClock className="w-4 h-4 text-indigo-600" />
              <span>Scheduled Classes</span>
            </Link>
            <Link
              href="/mentor/courses"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-semibold backdrop-blur-md transition"
            >
              <BookOpen className="w-4 h-4 text-indigo-200" />
              <span>Courses</span>
            </Link>
            <Link
              href="/mentor/batches"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-semibold backdrop-blur-md transition"
            >
              <Layers className="w-4 h-4 text-emerald-300" />
              <span>Batches</span>
            </Link>
          </div>
        </div>
      </div>

      <MentorStatCardGrid
        items={statCards}
        columnsClassName="grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"
      />

      {isLoading && !overview ? (
        <p className="text-sm text-slate-500">Loading mentor overview…</p>
      ) : null}
      {isError && !overview ? (
        <p className="text-sm text-rose-600">Couldn’t load mentor overview.</p>
      ) : null}

      <StudentEnrolmentAnalyticsChart
        popularCourses={overview ? chartData : []}
        totalEnrollments={chartTotal}
        loading={isLoading}
        title="Mentor Overview"
        subtitle={`Current workload from your assigned courses, batches, students, and classes${overview?.date ? ` · As of ${overview.date}` : ""}`}
        totalMetricLabel="Overview total"
        topShareLabel="Top metric share"
        singularUnit="item"
        pluralUnit="items"
        itemUnits={{
          "assigned-courses": { singular: "course", plural: "courses" },
          "assigned-batches": { singular: "batch", plural: "batches" },
          "assigned-students": { singular: "student", plural: "students" },
          "upcoming-classes": { singular: "class", plural: "classes" },
          "completed-classes": { singular: "class", plural: "classes" },
        }}
        emptyMessage="No mentor overview data available."
        getItemHref={(id) =>
          id === "assigned-courses"
            ? "/mentor/courses"
            : id === "upcoming-classes" || id === "completed-classes"
              ? "/mentor/schedule-classes"
              : "/mentor/batches"
        }
        showSummary={false}
        showViewAll={false}
        className="min-h-[390px]"
      />

      <MentorScheduleSections
        todaysClasses={todaysClasses}
        upcomingClasses={upcomingClassesList}
      />

      <MentorCourseBatchSections
        courses={assignedCourses}
        batches={assignedBatches}
        isCoursesLoading={isLoading && assignedCourses.length === 0}
        onViewCourse={(course) =>
          router.push(`/mentor/courses/${course.courseId || course.id}`)
        }
      />
    </div>
  );
}
