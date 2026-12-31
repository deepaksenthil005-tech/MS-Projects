"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Clock,
  BookOpen,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { type AdminOverviewData } from "@/services/dashboard";
import { useAdminOverview } from "@/hooks/useDashboard";
import { ApiError } from "@/services/api";
import { showToast } from "@/src/utils/toast";
import AddStudentModal from "../components/AddStudentModal";
import EnrollmentOverviewChart from "../components/EnrollmentOverviewChart";
import StudentEnrolmentAnalyticsChart from "../components/StudentEnrolmentAnalyticsChart";
import Tooltip from "@/components/ui/Tooltip";
import AnimatedStatValue from "@/components/ui/AnimatedStatValue";

/* ─────────────────────────────────────────────
   Avatar colour palette — cycles by index
───────────────────────────────────────────── */
const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-teal-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-emerald-500",
];

/* ─────────────────────────────────────────────
   Skeleton helpers
───────────────────────────────────────────── */
function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />
  );
}

function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 shadow-sm">
      <SkeletonBox className="w-10 h-10 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2 pt-0.5">
        <SkeletonBox className="h-3 w-24" />
        <SkeletonBox className="h-7 w-16" />
        <SkeletonBox className="h-3 w-28" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Stat card config (static shape, dynamic data)
───────────────────────────────────────────── */
interface StatCardDef {
  key: keyof Pick<
    AdminOverviewData,
    "totalStudents" | "pendingApprovals" | "activeCourses" | "totalEnrollments"
  >;
  label: string;
  sub: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  positive: boolean;
  href: string;
  fmt?: (v: number) => string;
}

const STAT_CARD_DEFS: StatCardDef[] = [
  {
    key: "totalStudents",
    label: "Total Students",
    sub: "Registered learners",
    icon: Users,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    positive: true,
    href: "/admin/approve-students",
    fmt: (v) => v.toLocaleString(),
  },
  {
    key: "pendingApprovals",
    label: "Pending Approvals",
    sub: "Needs attention",
    icon: Clock,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    positive: false,
    href: "/admin/approve-students?status=pending",
    fmt: (v) => String(v).padStart(2, "0"),
  },
  {
    key: "activeCourses",
    label: "Active Courses",
    sub: "Currently running",
    icon: BookOpen,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    positive: true,
    href: "/admin/courses?status=published",
  },
  {
    key: "totalEnrollments",
    label: "Total Enrollments",
    sub: "All-time enrollments",
    icon: BarChart3,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    positive: true,
    href: "/admin/enrollments",
    fmt: (v) => v.toLocaleString(),
  },
];

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */
export default function AdminOverview() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [greeting, setGreeting] = useState("Hello");

  const {
    data: overviewRes,
    isLoading: loading,
    error,
  } = useAdminOverview();
  const data = overviewRes?.data ?? null;

  useEffect(() => {
    if (!error) return;
    const msg =
      error instanceof ApiError
        ? error.message
        : "Failed to load overview. Please refresh.";
    showToast.error(msg);
  }, [error]);

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();

      if (hour >= 5 && hour < 12) {
        setGreeting("Good morning");
      } else if (hour >= 12 && hour < 17) {
        setGreeting("Good afternoon");
      } else if (hour >= 17 && hour < 21) {
        setGreeting("Good evening");
      } else {
        setGreeting("Good night");
      }
    };

    updateGreeting();

    // Update greeting every minute
    const interval = setInterval(updateGreeting, 60_000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {greeting}, Admin 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Here&apos;s what&apos;s happening at Mitrah Career Labs today.
          </p>
        </div>
        <Tooltip content="Enroll a new student manually" position="bottom">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-500/25 transition-colors cursor-pointer"
          >
            Add student
            <span className="text-lg leading-none">+</span>
          </button>
        </Tooltip>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))
          : STAT_CARD_DEFS.map((def, idx) => {
              const Icon = def.icon;
              const raw = data?.[def.key] ?? 0;
              return (
                <Link
                  key={def.key}
                  href={def.href}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className="stat-card-enter group bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-200 cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${def.iconBg} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110`}
                  >
                    <Icon className={`w-5 h-5 ${def.iconColor}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 font-medium group-hover:text-indigo-600 transition-colors">
                      {def.label}
                    </p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5 leading-none tabular-nums">
                      <AnimatedStatValue value={raw} format={def.fmt} />
                    </p>
                    <p
                      className={`text-xs mt-1 font-medium ${def.positive ? "text-emerald-600" : "text-amber-600"}`}
                    >
                      {def.sub}
                    </p>
                  </div>
                </Link>
              );
            })}
      </div>

      {/* ── Enrollment chart + Pending requests ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Enrollment overview chart */}
        <EnrollmentOverviewChart
          data={data?.enrollmentOverview ?? []}
          loading={loading}
        />

        {/* Pending requests */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-slate-900">
              Pending requests
            </h2>
            <Tooltip content="View all pending requests" position="left">
              <Link
                href="/admin/approve-students?status=pending"
                className="text-xs text-indigo-600 font-semibold hover:text-indigo-500 flex items-center gap-1 transition-colors"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Tooltip>
          </div>

          {loading ? (
            <ul className="space-y-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex items-center gap-3 p-2 -mx-2">
                  <SkeletonBox className="w-9 h-9 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <SkeletonBox className="h-3 w-28" />
                    <SkeletonBox className="h-2.5 w-36" />
                  </div>
                  <SkeletonBox className="h-2.5 w-10 shrink-0" />
                </li>
              ))}
            </ul>
          ) : (data?.pendingRequests ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-sm text-slate-400 gap-2">
              <Clock className="w-6 h-6 text-slate-300" />
              No pending requests.
            </div>
          ) : (
            <ul className="space-y-1">
              {(data?.pendingRequests ?? []).map((req, idx) => (
                <li key={req.userId}>
                  <Tooltip
                    content={`Review application for ${req.name}`}
                    position="top"
                  >
                    <Link
                      href={`/admin/approve-students/${req.userId}`}
                      className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <div
                        className={`w-9 h-9 rounded-full ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center text-white text-xs font-bold shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        {req.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                          {req.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {req.email}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">
                        {req.date}
                      </span>
                    </Link>
                  </Tooltip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ── Student enrolment analytics charts ── */}
      <StudentEnrolmentAnalyticsChart
        popularCourses={data?.popularCourses ?? []}
        totalEnrollments={data?.totalEnrollments ?? 0}
        loading={loading}
      />
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
