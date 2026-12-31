import type { PagedResult } from "./api";
import type { DeliveryMode } from "./mode";

export type BatchMode = DeliveryMode;

/**
 * Status DTO returned by GET /api/v1/Batch/batch-statuses.
 * Mirrors backend `StatusDto`.
 */
export interface BatchStatusDto {
  id: number;
  name: string;
}

/**
 * Batch DTO returned by GET /api/v1/Batch and GET /api/v1/Batch/{id}.
 * Mirrors backend `BatchResponseDto`.
 */
export interface BatchResponseDto {
  id: string;
  tenantId: number;
  tenantName: string | null;
  courseId: string;
  courseTitle: string;
  batchName: string;
  batchCode: string | null;
  description: string | null;
  mode: BatchMode | string;
  locationId?: number | null;
  location?: string | null;
  locationName?: string | null;
  batchStatusId: number;
  status: string;
  startDate: string;
  endDate: string | null;
  hasSeatingAllocation: boolean;
  totalSeats: number | null;
  allocatedSeatsCount: number;
  availableSeatsCount: number | null;
  studentCount: number;
  isActive: boolean;
  createdBy: string;
  createdByName: string | null;
  updatedBy: string | null;
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export type BatchDto = BatchResponseDto;

/**
 * Batch student assignment DTO returned by GET /api/v1/Batch/{id}/students
 * and POST /api/v1/Batch/{id}/students.
 * Mirrors backend `BatchStudentResponseDto`.
 */
export interface BatchStudentResponseDto {
  id: string;
  tenantId: number;
  batchId: string;
  batchName: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  enrolmentId: string | null;
  assignedAt: string;
  isActive: boolean;
}

export type BatchStudentDto = BatchStudentResponseDto;

/**
 * Query parameters accepted by GET /api/v1/Batch.
 */
export interface GetBatchesParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  statusId?: number;
  courseId?: string;
  locationId?: number;
  mentorId?: number;
  mode?: BatchMode | string;
  isActive?: boolean;
  tenantId?: number;
  isDropdown?: boolean;
}

/**
 * Request body for POST /api/v1/Batch?tenantId={tenantId}.
 * Mirrors backend `CreateBatchRequestDto`.
 */
export interface CreateBatchRequestDto {
  tenantId?: number;
  courseId: string;
  batchName: string;
  batchCode?: string | null;
  description?: string | null;
  mode?: BatchMode | string;
  locationId?: number | null;
  batchStatusId?: number | null;
  startDate: string;
  endDate?: string | null;
  hasSeatingAllocation: boolean;
  totalSeats?: number | null;
}

export type CreateBatchPayload = CreateBatchRequestDto;

/**
 * Request body for PUT /api/v1/Batch/{id}?tenantId={tenantId}.
 * Mirrors backend `UpdateBatchRequestDto`.
 */
export interface UpdateBatchRequestDto {
  courseId: string;
  batchName: string;
  batchCode?: string | null;
  description?: string | null;
  mode?: BatchMode | string;
  locationId?: number | null;
  batchStatusId?: number | null;
  startDate: string;
  endDate?: string | null;
  hasSeatingAllocation: boolean;
  totalSeats?: number | null;
  isActive: boolean;
}

export type UpdateBatchPayload = UpdateBatchRequestDto;

/**
 * Query parameters accepted by GET /api/v1/Batch/{id}/students.
 */
export interface GetBatchStudentsParams {
  start?: number;
  length?: number;
  search?: string;
  tenantId?: number;
}

/**
 * Single student item in POST /api/v1/Batch/{id}/students?tenantId={tenantId}.
 */
export interface AssignBatchStudentItemDto {
  studentId: string;
  enrolmentId: string;
}

/**
 * Request body for POST /api/v1/Batch/{id}/students?tenantId={tenantId}.
 * Mirrors backend `AssignBatchStudentRequestDto`.
 */
export interface AssignBatchStudentRequestDto {
  students: AssignBatchStudentItemDto[];
}

export type AssignBatchStudentPayload = AssignBatchStudentRequestDto;

export interface DeleteBatchResult {
  id: string;
}

export interface RemoveBatchStudentResult {
  batchId: string;
  studentId: string;
}

export type BatchesPagedResult = PagedResult<BatchResponseDto>;
export type BatchStudentsPagedResult = PagedResult<BatchStudentResponseDto>;
