import { PagedResult } from "./api";

/**
 * Course DTO returned by GET /api/v1/Course and GET /api/v1/Course/{id}.
 * Mirrors the backend `CourseResponseDto`
 * (MitrahAcademy.BAL/Modules/Courses/DTOs/CourseResponseDto.cs).
 */
export interface CourseResponseDto {
  courseId: string;
  title: string;
  description: string | null;
  courseStatusId: number;
  status: string; // e.g. "Published" | "Draft" | "Archived"
  mentorId?: number | null;
  mentorCode?: string | null;
  mentorName?: string | null;
  mentorEmail?: string | null;
  createdBy: string;
  createdByName: string | null;
  updatedBy: string | null;
  updatedByName: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  publishedAt: string | null; // ISO 8601
  attachmentCount?: number;
  isEnrolled?: boolean;
  enrollmentStatus?: string | null;
  batchId?: string | null;
  batchName?: string | null;
  batchStartDate?: string | null;
  tenantName?: string | null;
  tenantId?: number | null;
}

/** Alias for backward compatibility across existing frontend components. */
export type CourseDto = CourseResponseDto;

/**
 * Status DTO returned by GET /api/v1/Course/course-statuses.
 */
export interface CourseStatusDto {
  courseStatusId?: number;
  id?: number;
  statusName?: string;
  name?: string;
}

/**
 * Request payload for creating a new course in Draft status (POST /api/v1/Course).
 * Mirrors `CreateCourseRequestDto.cs`.
 */
export interface CreateCourseRequestDto {
  title: string;
  description?: string | null;
  mentorId: number;
  tenantId?: number | null;
}

/**
 * Request payload for updating an existing course (PUT /api/v1/Course/{id}).
 * Mirrors `UpdateCourseRequestDto.cs`.
 */
export interface UpdateCourseRequestDto {
  title: string;
  description?: string | null;
  mentorId: number;
  courseStatusId?: number | null;
}

/**
 * Query parameters accepted by GET /api/v1/Course.
 * Matches the backend `CourseController.GetAllCourses` action.
 */
export interface GetCoursesParams {
  /** Offset (skip count), 0-based. Backend computes pageNumber = (start / length) + 1. */
  start?: number;
  /** Page size. Backend clamps to a max of 100. */
  length?: number;
  /** Free-text search applied to course title and description. */
  search?: string;
  /** Optional status filter: "Published" | "Draft" | "Archived". */
  status?: string;
  /** Optional status ID filter: e.g. 1 = Draft, 2 = Published, 3 = Archived */
  statusId?: number;
  /** Optional mentor ID filter (passed only when logged in as Mentor). */
  mentorId?: number;
  /** Optional tenant ID filter. */
  tenantId?: number;
  /** Sort column: "createdAt" (default) | "title" | "status" | "publishedAt" | "updatedAt". */
  sortCol?: string;
  /** Sort direction: "desc" (default) | "asc". */
  sortDir?: "asc" | "desc" | string;
  /** When true, returns lightweight dropdown items. */
  isDropdown?: boolean;
}

export type CoursesPagedResult = PagedResult<CourseResponseDto>;
export type CoursePagedResult = CoursesPagedResult;
