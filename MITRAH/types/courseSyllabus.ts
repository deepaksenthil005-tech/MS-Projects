import type { PagedResult } from "./api";

export interface BatchSyllabusProgressDto {
  batchId: string;
  batchCode: string | null;
  batchName: string;
  isCompleted: boolean;
  canMarkComplete?: boolean;
  completedByMentorId: number | null;
  completedByMentorCode: string | null;
  completedByMentorName: string | null;
  completedAt: string | null;
}

export interface CourseSyllabusResponseDto {
  id: string;
  tenantId: number;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string | null;
  durationMinutes: number;
  sortOrder: number;
  batchProgresses: BatchSyllabusProgressDto[];
  isActive: boolean;
  createdBy: string;
  createdByName: string | null;
  createdAt: string;
  updatedBy: string | null;
  updatedByName: string | null;
  updatedAt: string;
}

export interface GetCourseSyllabusParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  courseId?: string;
  batchId?: string;
  isCompleted?: boolean;
  isActive?: boolean;
  tenantId?: number;
}

export interface CreateCourseSyllabusRequestDto {
  courseId: string;
  title?: string | null;
  description?: string | null;
  durationMinutes: number;
  sortOrder?: number | null;
}

export interface UpdateCourseSyllabusRequestDto {
  courseId?: string | null;
  title?: string | null;
  description?: string | null;
  durationMinutes: number;
  sortOrder?: number | null;
  isActive?: boolean | null;
}

export interface UpdateCourseSyllabusCompletionRequestDto {
  batchId: string;
  courseSyllabusId: string;
  isCompleted?: boolean;
}

export type CourseSyllabusPagedResult = PagedResult<CourseSyllabusResponseDto>;
