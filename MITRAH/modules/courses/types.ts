// Re-export the backend course DTOs so the courses module is self-contained.
// Components and templates import `CourseDto` from this file instead of
// reaching into the global `@/types/course` module.
export type {
  CourseDto,
  CourseResponseDto,
  CoursesPagedResult,
  GetCoursesParams,
  CoursePagedResult,
  CreateCourseRequestDto,
  UpdateCourseRequestDto,
} from "@/types/course";

import type {
  CourseMaterial,
  MaterialType,
  MaterialResponseDto,
  UploadMaterialPayload,
} from "@/types/material";

export type {
  CourseMaterial,
  MaterialType,
  MaterialResponseDto,
  UploadMaterialPayload,
};

export type CourseCategory =
  | "Design"
  | "Development"
  | "Data Science"
  | "Business";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type BannerGradientType =
  | "purple" // UI/UX (Aa)
  | "teal" // Python (Py)
  | "darkNavy" // Modern Web Dev ({})
  | "emerald" // Business Data-Driven
  | "crimson" // Product Strategy
  | "amber"; // Design Systems

export interface Course {
  id: string;
  courseId?: string;
  title: string;
  category?: CourseCategory;
  instructor?: string;
  instructorRole?: string;
  instructorAvatar?: string;
  lessonsCount?: number;
  duration?: string; // e.g. "8h 20m"
  level?: CourseLevel;
  rating?: number; // e.g. 4.9
  reviewCount?: number; // e.g. 1280
  popularBadge?: boolean; // âœ¦ Popular
  badgeText?: string; // e.g. "Popular" or "DEVELOPMENT" or "BUSINESS"
  thumbnailGraphic?: string; // e.g. "Aa", "Py", "{}", "â†—", "St", "Fg"
  themeGradient?: BannerGradientType;
  description?: string;
  overview?: string[];
  syllabus?: {
    moduleNumber: number;
    title: string;
    duration: string;
    lessons: string[];
  }[];
  skills?: string[];
  enrolledStudentsCount?: string;
  status?: string;
  courseStatusId?: number;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
  createdByName?: string | null;
  materials?: CourseMaterial[];
  materialsCount?: number;
  attachmentCount?: number;
  isEnrolled?: boolean;
  enrollmentStatus?: string | null;
  tenantName?: string | null;
  tenantId?: number | null;
  mentorId?: number | null;
  mentorName?: string | null;
}

/**
 * Sort options exposed in the Explore catalog. Each maps to a concrete
 * backend (sortCol, sortDir) pair via `SORT_OPTION_QUERY` below â€” only columns
 * the Course API actually supports sorting by are offered here.
 */
export type SortOption = "newest" | "oldest" | "title_az" | "title_za";

export interface SortQuery {
  sortCol: string;
  sortDir: "asc" | "desc";
}

/** Maps a UI sort option to the backend sortCol/sortDir query params. */
export const SORT_OPTION_QUERY: Record<SortOption, SortQuery> = {
  newest: { sortCol: "createdAt", sortDir: "desc" },
  oldest: { sortCol: "createdAt", sortDir: "asc" },
  title_az: { sortCol: "title", sortDir: "asc" },
  title_za: { sortCol: "title", sortDir: "desc" },
};

export interface FilterState {
  searchQuery: string;
  selectedCategory: "All" | CourseCategory;
  sortBy: SortOption;
}

export type {
  EnrollmentState,
  EnrollmentInfo,
  CourseEnrollmentSource,
} from "@/utils/enrollment";
export { getEnrollmentState, getEnrollmentInfo } from "@/utils/enrollment";
