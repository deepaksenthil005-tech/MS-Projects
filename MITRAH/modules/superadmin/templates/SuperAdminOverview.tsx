"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Building2,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import AnimatedStatValue from "@/components/ui/AnimatedStatValue";
import Card from "@/components/ui/Card";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import { useSuperAdminOverview } from "@/hooks/useDashboard";
import { getUserData } from "@/lib/utils/cookies";
import { ApiError } from "@/services/api";
import { showToast } from "@/src/utils/toast";
import EnrollmentOverviewChart from "@/modules/admin/components/EnrollmentOverviewChart";
import StudentEnrolmentAnalyticsChart from "@/modules/admin/components/StudentEnrolmentAnalyticsChart";
import RecentAcademiesPanel from "../components/RecentAcademiesPanel";
import { SuperAdminHeroBanner } from "../components/SuperAdminHeroBanner";
import TenantFormModal from "../components/TenantFormModal";
import "@/styles/animations.css";

const GROWTH_SERIES_OPTIONS: DropdownOption<"users" | "academies">[] = [
  { label: "User Growth", value: "users" },
  { label: "Academy Registrations", value: "academies" },
];

export default function SuperAdminOverview() {
  const pathname = usePathname() ?? "";
  const administratorsBasePath = pathname.startsWith("/superadmin")
    ? "/superadmin/administrators"
    : "/admin/administrators";

  const [referenceTimeMs, setReferenceTimeMs] = useState<number | null>(null);
  const [adminDisplayName, setAdminDisplayName] = useState("Super Admin");
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [growthSeries, setGrowthSeries] = useState<"users" | "academies">(
    "users",
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setReferenceTimeMs(Date.now());
      const stored = getUserData();
      if (stored?.fullName?.trim()) {
        setAdminDisplayName(stored.fullName.trim());
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const overviewQuery = useSuperAdminOverview();
  const overview = overviewQuery.data?.data ?? null;

  useEffect(() => {
    if (!overviewQuery.error) return;
    const msg =
      overviewQuery.error instanceof ApiError
        ? overviewQuery.error.message
        : "Failed to load superadmin overview. Please try again.";
    showToast.error(msg);
  }, [overviewQuery.error]);

  const totalAcademies = overview?.totalAcademies ?? 0;
  const totalStudents = overview?.totalStudents ?? 0;
  const totalMentors = overview?.totalMentors ?? 0;
  const totalAdmins = overview?.totalAdmins ?? 0;
  const totalCourses = overview?.totalCourses ?? 0;

  const academyStatusItems = useMemo(
    () =>
      (overview?.academyStatusDistribution ?? []).map((item) => ({
        courseId: item.status.toLowerCase(),
        name: item.status,
        students: item.count,
      })),
    [overview?.academyStatusDistribution],
  );
  const growthChartData = useMemo(
    () =>
      growthSeries === "users"
        ? (overview?.userGrowth ?? [])
        : (overview?.academyRegistrationGrowth ?? []),
    [growthSeries, overview?.userGrowth, overview?.academyRegistrationGrowth],
  );

  const statCards = [
    {
      key: "academies",
      label: "Total Academies",
      value: totalAcademies,
      icon: Building2,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      key: "students",
      label: "Total Students",
      value: totalStudents,
      icon: GraduationCap,
      iconBg: "bg-sky-50 text-sky-600",
    },
    {
      key: "mentors",
      label: "Total Mentors",
      value: totalMentors,
      icon: UserCheck,
      iconBg: "bg-violet-50 text-violet-600",
    },
    {
      key: "admins",
      label: "Total Admins",
      value: totalAdmins,
      icon: ShieldCheck,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      key: "courses",
      label: "Total Courses",
      value: totalCourses,
      icon: BookOpen,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
      <SuperAdminHeroBanner
        adminDisplayName={adminDisplayName}
        administratorsBasePath={administratorsBasePath}
        onAddAdministrator={() => setFormModalOpen(true)}
      />

      {overviewQuery.isError && !overview && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3.5 text-rose-800">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              Could not load the latest platform overview metrics.
            </span>
          </div>
          <button
            type="button"
            onClick={() => void overviewQuery.refetch()}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100/60 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* 5 Platform KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {overviewQuery.isLoading
          ? Array.from({ length: 5 }).map((_, idx) => (
              <Card
                key={idx}
                className="border-slate-200/90 p-5 shadow-sm animate-pulse"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 shrink-0" />
                  <div className="flex-1 space-y-2 pt-0.5">
                    <div className="h-3 w-24 bg-slate-100 rounded" />
                    <div className="h-7 w-14 bg-slate-100 rounded" />
                  </div>
                </div>
              </Card>
            ))
          : statCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <Card
                  key={card.key}
                  hoverable
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className="stat-card-enter border-slate-200/90 p-5 shadow-sm flex items-center"
                >
                  <div className="flex items-start gap-3.5 w-full">
                    <div
                      className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500 truncate">
                        {card.label}
                      </p>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none">
                          <AnimatedStatValue
                            value={card.value}
                            format={(v) => v.toLocaleString()}
                          />
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
      </div>

      {/* Analytics Row: Single Growth Card (Users / Academies + Trend / Bars) & Academy Status Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-6 flex flex-col">
          <EnrollmentOverviewChart
            data={growthChartData}
            loading={overviewQuery.isLoading}
            title={
              growthSeries === "users"
                ? "User growth overview"
                : "Academy registration growth"
            }
            defaultMode="bar"
            singularLabel={growthSeries === "users" ? "user" : "academy"}
            pluralLabel={growthSeries === "users" ? "users" : "academies"}
            emptyMessage="No growth data available."
            headerExtra={
              <Dropdown<"users" | "academies">
                value={growthSeries}
                onChange={setGrowthSeries}
                options={GROWTH_SERIES_OPTIONS}
                size="sm"
                align="right"
                buttonClassName="h-8 px-2.5 py-1 text-xs bg-slate-50 border-slate-200"
              />
            }
            className="flex-1"
          />
        </div>

        <div className="xl:col-span-6 flex flex-col">
          <StudentEnrolmentAnalyticsChart
            popularCourses={academyStatusItems}
            totalEnrollments={totalAcademies}
            loading={overviewQuery.isLoading}
            title="Academy status distribution"
            subtitle={`Breakdown across ${totalAcademies} registered ${totalAcademies === 1 ? "academy" : "academies"}`}
            defaultMode="donut"
            donutSize="sm"
            showModeToggle={false}
            viewAllHref={administratorsBasePath}
            viewAllTooltip="View all academies"
            totalMetricLabel="Total academies"
            topShareLabel="Top status share"
            singularUnit="academy"
            pluralUnit="academies"
            emptyMessage="No academy status data yet."
            getItemHref={(status) =>
              status === "active" || status === "inactive"
                ? `${administratorsBasePath}?status=${status}`
                : administratorsBasePath
            }
            className="flex-1"
          />
        </div>
      </div>

      {/* Bottom Row: Full-Width Recent Academy Registrations */}
      <RecentAcademiesPanel
        registrations={overview?.recentAcademyRegistrations ?? []}
        isLoading={overviewQuery.isLoading}
        isRefreshing={overviewQuery.isFetching}
        referenceTimeMs={referenceTimeMs}
        administratorsBasePath={administratorsBasePath}
        onRefresh={() => void overviewQuery.refetch()}
      />

      <TenantFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        tenant={null}
        onSuccess={() => void overviewQuery.refetch()}
      />
    </div>
  );
}
