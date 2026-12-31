"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Compass, FileText, ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import ErrorState from "@/components/ui/ErrorState";
import { useMyProfile } from "@/hooks/useProfile";
import { useStudentOverview } from "@/hooks/useDashboard";
import { useAppDispatch } from "@/store/hooks";
import { updateUser } from "@/store/slices/authSlice";
import WelcomeBanner from "../components/WelcomeBanner";
import MetricCards from "../components/MetricCards";
import ContinueLearningSection from "../components/ContinueLearningSection";
import RecommendedCoursesSection from "../components/RecommendedCoursesSection";
import RecentMaterialsSection from "../components/RecentMaterialsSection";
import MotivationQuoteCard from "../components/MotivationQuoteCard";
import { ResourcePreviewModal } from "@/modules/resources";
import type { ResourceItem } from "@/modules/resources";
import { toResourceItem } from "@/modules/resources";
import { getMaterialById, materialService } from "@/services/materials";

import type {
  MetricStat,
  InProgressCourse,
  RecommendedCourse,
  RecentMaterial,
} from "../types";

import { type StudentOverviewData } from "@/services/dashboard";
import { ApiError } from "@/services/api";
import { showToast } from "@/src/utils/toast";
import { getUserData } from "@/lib/utils/cookies";
import "@/styles/animations.css";

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function formatToday(): string {
  const days = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const now = new Date();
  return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
}

/** Format uploadedAt ISO string → relative "2 hours ago" / "Nov 02" fallback. */
function formatUploadedAt(iso: string): string {
  try {
    const then = new Date(iso);
    const diffMs = Date.now() - then.getTime();
    const diffMins = Math.floor(diffMs / 60_000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? "s" : ""} ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return then.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  } catch {
    return iso;
  }
}

/** Guess file type from title extension. */
function guessFileType(title: string): RecentMaterial["fileType"] {
  const ext = title.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "mp4") return "video";
  if (["zip", "rar", "7z"].includes(ext)) return "zip";
  if (["doc", "docx"].includes(ext)) return "doc";
  return "pdf";
}

const MATERIAL_COLORS: RecentMaterial["themeColor"][] = [
  "rose",
  "blue",
  "amber",
];
const IN_PROGRESS_GRADIENTS: InProgressCourse["themeGradient"][] = [
  "purple",
  "teal",
  "blue",
];
const RECOMMENDED_GRADIENTS: RecommendedCourse["themeGradient"][] = [
  "indigo",
  "emerald",
];

/* ─────────────────────────────────────────────
   Map API → UI types
───────────────────────────────────────────── */

function buildMetrics(data: StudentOverviewData): MetricStat[] {
  const { statistics } = data;
  return [
    {
      id: "enrolled",
      label: "Enrolled courses",
      value: String(statistics.enrolledCourses).padStart(2, "0"),
      subtext: "Active enrolments",
      iconType: "laptop",
      themeColor: "indigo",
      href: "/my-learning?status=approved",
    },
    {
      id: "pending",
      label: "Pending",
      value: String(statistics.pendingCourses).padStart(2, "0"),
      subtext: "Pending courses",
      iconType: "check",
      themeColor: "emerald",
      href: "/my-learning?status=pending",
    },
    {
      id: "materials",
      label: "Available materials",
      value: String(statistics.availableMaterials),
      subtext: "Study resources",
      iconType: "file",
      themeColor: "amber",
      href: "/resources",
    },
  ];
}

function buildInProgressCourses(data: StudentOverviewData): InProgressCourse[] {
  return data.inProgressCourses.map((c, i) => ({
    id: c.courseId,
    title: c.title,
    description: c.description,
    category: "COURSE",
    instructor: "Mitrah Career Labs",
    totalLessons: 10,
    completedLessons: 0,
    progressPercentage: 0,
    thumbnailTag: c.title.split(" ")[0].toUpperCase().slice(0, 6),
    thumbnailGraphic: "▶",
    themeGradient: IN_PROGRESS_GRADIENTS[i % IN_PROGRESS_GRADIENTS.length],
  }));
}

function buildRecommendedCourses(
  data: StudentOverviewData,
): RecommendedCourse[] {
  return data.recommendedCourses.map((c, i) => ({
    id: c.courseId,
    title: c.title,
    description: c.description,
    category: "COURSE",
    instructor: "Mitrah Career Labs",
    lessonsCount: 10,
    level: "Beginner" as const,
    rating: 4.8,
    thumbnailTag: c.title.split(" ")[0].toUpperCase().slice(0, 4),
    thumbnailGraphic: "{ }",
    themeGradient: RECOMMENDED_GRADIENTS[i % RECOMMENDED_GRADIENTS.length],
  }));
}

function buildRecentMaterials(data: StudentOverviewData): RecentMaterial[] {
  return data.recentMaterials.map((m, i) => ({
    id: m.materialId,
    fileName: m.title,
    fileSize: m.fileSize,
    uploadedAt: formatUploadedAt(m.uploadedAt),
    fileType: guessFileType(m.title),
    themeColor: MATERIAL_COLORS[i % MATERIAL_COLORS.length],
  }));
}

/* ─────────────────────────────────────────────
   Skeleton helpers
───────────────────────────────────────────── */

function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />
  );
}

function MetricsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex items-center gap-4 shadow-sm"
        >
          <SkeletonBox className="w-11 h-11 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-6 w-12" />
            <SkeletonBox className="h-2.5 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CoursesGridSkeleton({ cols = 2 }: { cols?: number }) {
  return (
    <div
      className={`grid grid-cols-1 ${cols === 2 ? "lg:grid-cols-2" : "sm:grid-cols-2"} gap-4 sm:gap-5`}
    >
      {Array.from({ length: cols }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-3"
        >
          <SkeletonBox className="h-28 w-full rounded-xl" />
          <SkeletonBox className="h-4 w-3/4" />
          <SkeletonBox className="h-3 w-1/2" />
          <SkeletonBox className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function MaterialsSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-3.5 space-y-1 shadow-sm">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3.5 p-2">
          <SkeletonBox className="w-10 h-10 rounded-xl shrink-0" />
          <div className="flex-1 space-y-1.5">
            <SkeletonBox className="h-3 w-40" />
            <SkeletonBox className="h-2.5 w-24" />
          </div>
          <SkeletonBox className="w-8 h-8 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

interface SectionEmptyStateProps {
  icon: React.ReactNode;
  iconBgClass?: string;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  compact?: boolean;
}

function SectionEmptyState({
  icon,
  iconBgClass = "bg-indigo-50 text-indigo-600 border-indigo-100/80",
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: SectionEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-dashed border-slate-200/90 shadow-2xs ${
        compact ? "px-5 py-7" : "px-6 py-8 sm:py-10"
      }`}
    >
      <div
        className={`rounded-xl border flex items-center justify-center mb-3 shadow-xs ${
          compact ? "w-10 h-10" : "w-12 h-12"
        } ${iconBgClass}`}
      >
        {icon}
      </div>
      <h3 className="text-sm sm:text-base font-bold text-slate-800 tracking-tight">
        {title}
      </h3>
      <p className="text-xs sm:text-[13px] text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">
        {description}
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onAction}
        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
      >
        {actionLabel}
      </Button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */

export const DashboardView: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [previewOpen, setPreviewOpen] = useState(false);

  const [previewResource, setPreviewResource] = useState<ResourceItem | null>(
    null,
  );

  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  // ── Profile (for sidebar identity) ──────────────────────────────────────
  const {
    data: profileRes,
    isLoading: profileLoading,
    isError,
    error,
    refetch,
  } = useMyProfile();
  const profile = profileRes?.data;

  useEffect(() => {
    if (profile?.fullName || profile?.profileImage) {
      dispatch(
        updateUser({
          name: profile.fullName ?? "",
          avatarUrl: profile.profileImage ?? "",
        }),
      );
    }
  }, [profile, dispatch]);

  const displayName = profile?.fullName?.trim() || "User";
  const initials = getInitials(displayName);
  const role = profile?.roleName || "Student";

  // ── Student overview data ────────────────────────────────────────────────
  const [todayText, setTodayText] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayText(formatToday());
  }, []);

  const {
    data: overviewRes,
    isLoading: overviewLoading,
    error: overviewError,
  } = useStudentOverview();
  const overview = overviewRes?.data ?? null;

  useEffect(() => {
    if (overviewError) {
      const msg =
        overviewError instanceof ApiError
          ? overviewError.message
          : "Failed to load dashboard data.";
      showToast.error(msg);
    }
  }, [overviewError]);

  // ── Derived UI data ──────────────────────────────────────────────────────
  const metrics = overview ? buildMetrics(overview) : null;
  const inProgressCourses = overview ? buildInProgressCourses(overview) : null;
  const recommendedCourses = overview
    ? buildRecommendedCourses(overview)
    : null;
  const recentMaterials = overview ? buildRecentMaterials(overview) : null;

  // Name from overview takes precedence over profile when available
  const storedUser = getUserData();
  const welcomeName =
    overview?.studentName?.trim() ||
    profile?.fullName?.trim() ||
    storedUser?.fullName?.trim() ||
    "Student";

  const handlePreviewMaterial = async (materialId: string) => {
    setPreviewLoadingId(materialId);
    try {
      const res = await getMaterialById(materialId);
      setPreviewResource(toResourceItem(res.data));
      setPreviewOpen(true);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to load material.";
      showToast.error(msg);
    } finally {
      setPreviewLoadingId(null);
    }
  };

  // ── Handlers ────────────────────────────────────────────────────────────
  const handlePlayCourse = (courseId: string) => {
    if (courseId) {
      router.push(`/courses/${courseId}`);
    }
  };

  const handleOpenRecommendedCourse = (courseId: string) => {
    if (courseId) {
      router.push(`/courses?courseId=${courseId}`);
    }
  };

  const handleDownloadMaterial = async (resource: ResourceItem) => {
    try {
      await materialService.downloadMaterial(
        resource.id,
        resource.title,
        resource.contentType,
      );
    } catch {
      showToast.error("Couldn't download this material. Please try again.");
    }
  };
  // ── Profile error state ──────────────────────────────────────────────────
  if (isError && !overview) {
    return (
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ErrorState
          title="Couldn't load your dashboard"
          description={
            error?.message ?? "Something went wrong while fetching your learning data. Please try again."
          }
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────────
  return (
    <>
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Welcome banner — uses live name once available */}
        <WelcomeBanner
          userName={welcomeName}
          dateText={todayText}
          subtitle="You're making great progress. Keep the momentum going."
          streakDays={8}
          bestStreakDays={14}
        />

        {/* Metric cards — skeleton while loading */}
        {overviewLoading || !metrics ? (
          <MetricsSkeleton />
        ) : (
          <MetricCards metrics={metrics} />
        )}

        {/* Continue learning — skeleton while loading */}
        {overviewLoading || !inProgressCourses ? (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Continue learning
            </h2>
            <CoursesGridSkeleton cols={2} />
          </section>
        ) : inProgressCourses.length === 0 ? (
          <section
            className="space-y-4 opacity-0 animate-card-enter"
            style={{ animationDelay: "80ms" }}
          >
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Continue learning
            </h2>
            <SectionEmptyState
              icon={<BookOpen className="w-5 h-5" />}
              iconBgClass="bg-indigo-50 text-indigo-600 border-indigo-100/80"
              title="No courses in progress yet"
              description="Enroll in a course to start learning and track your lesson progress right here."
              actionLabel="Explore courses"
              onAction={() => router.push("/courses")}
            />
          </section>
        ) : (
          <div
            className="opacity-0 animate-card-enter"
            style={{ animationDelay: "80ms" }}
          >
            <ContinueLearningSection
              courses={inProgressCourses}
              onPlayCourse={handlePlayCourse}
              viewAllHref="/my-learning"
            />
          </div>
        )}

        {/* Recommended + Materials — skeleton while loading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Recommended courses */}
          <div className="lg:col-span-8 space-y-4">
            {overviewLoading || !recommendedCourses ? (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Recommended for you
                </h2>
                <CoursesGridSkeleton cols={2} />
              </div>
            ) : recommendedCourses.length === 0 ? (
              <div
                className="space-y-4 opacity-0 animate-card-enter"
                style={{ animationDelay: "160ms" }}
              >
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  Recommended for you
                </h2>
                <SectionEmptyState
                  icon={<Compass className="w-5 h-5" />}
                  iconBgClass="bg-emerald-50 text-emerald-600 border-emerald-100/80"
                  title="No recommendations yet"
                  description="Browse the course catalog to discover topics tailored to your learning goals."
                  actionLabel="Browse catalog"
                  onAction={() => router.push("/courses")}
                />
              </div>
            ) : (
              <div
                className="opacity-0 animate-card-enter"
                style={{ animationDelay: "160ms" }}
              >
                <RecommendedCoursesSection
                  courses={recommendedCourses}
                  onCourseClick={handleOpenRecommendedCourse}
                  viewAllHref="/courses"
                />
              </div>
            )}
          </div>

          {/* Recent materials + quote */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight leading-tight truncate">
                    Recent materials
                  </h2>
                  <Link
                    href="/resources"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50/90 hover:bg-indigo-100 text-xs font-semibold leading-none text-indigo-600 hover:text-indigo-700 border border-indigo-100/80 transition-all duration-200 shrink-0 group/link self-center"
                  >
                    <span>View all</span>
                    <ArrowRight className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5" />
                  </Link>
                </div>
              </div>

              {overviewLoading || !recentMaterials ? (
                <MaterialsSkeleton />
              ) : recentMaterials.length === 0 ? (
                <div
                  className="opacity-0 animate-card-enter"
                  style={{ animationDelay: "220ms" }}
                >
                  <SectionEmptyState
                    compact
                    icon={<FileText className="w-4 h-4" />}
                    iconBgClass="bg-amber-50 text-amber-600 border-amber-100/80"
                    title="No materials yet"
                    description="Study guides and downloadable files from your courses will appear here."
                    actionLabel="View resources"
                    onAction={() => router.push("/resources")}
                  />
                </div>
              ) : (
                <div
                  className="opacity-0 animate-card-enter"
                  style={{ animationDelay: "220ms" }}
                >
                  <RecentMaterialsSection
                    materials={recentMaterials}
                    onPreview={handlePreviewMaterial}
                    previewLoadingId={previewLoadingId}
                  />
                </div>
              )}
            </div>

            <div
              className="opacity-0 animate-card-enter"
              style={{ animationDelay: "280ms" }}
            >
              <MotivationQuoteCard />
            </div>
          </div>
        </div>
      </div>

      {/* Material preview modal */}
      <ResourcePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        resource={previewResource}
        onDownload={handleDownloadMaterial}
      />
    </>
  );
};

export default DashboardView;
