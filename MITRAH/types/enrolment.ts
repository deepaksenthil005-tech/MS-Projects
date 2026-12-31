import { PagedResult } from "./api";
import type { DeliveryMode } from "./mode";

/**
 * Enrolment DTO returned by GET /api/v1/Enrolment/me.
 * Mirrors the backend `EnrolmentResponseDto`
 * (MitrahAcademy.BAL/Modules/Enrolments/DTOs/EnrolmentResponseDto.cs).
 *
 * `status` is the enrolment approval status — "Pending" | "Approved" | "Rejected"
 * (seeded in `enrolment_statuses`). Note this is enrolment approval state, NOT
 * learning progress.
 */
export interface EnrolmentDto {
  enrolmentId: string;
  studentId: string;
  studentName: string | null;
  studentEmail: string | null;
  batchId: string | null;
  batchName: string | null;
  batchCode: string | null;
  courseId: string;
  courseTitle: string | null;
  mode?: EnrolmentMode | string | null;
  locationId?: number | null;
  locationName?: string | null;
  enrolmentStatusId: number;
  status: string;
  requestedAt: string; // ISO 8601
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewedByName: string | null;
  rejectionReason: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  approvedByName: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/**
 * Enrolment status DTO returned by GET /api/v1/Enrolment/enrolment-statuses.
 */
export interface EnrolmentStatusDto {
  enrolmentStatusId?: number;
  id?: number;
  statusName?: string;
  name?: string;
}

/**
 * Query parameters accepted by GET /api/v1/Enrolment/me.
 * Unlike the admin list endpoint, the `/me` action only supports pagination
 * (no search/sort/status filter).
 */
export interface GetMyEnrolmentsParams {
  /** Offset (skip count), 0-based. */
  start?: number;
  /** Page size. The backend clamps to a max of 100. */
  length?: number;
  statusId?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc";
}

/**
 * Payload for POST /api/v1/Enrolment (create an enrolment request).
 *
 * For a student self-enrolling, only `courseId` is needed — the server uses
 * the authenticated user's id as the student. `studentId` is only honored when
 * an administrator enrolls a specific student (see EnrolmentService).
 */
export type EnrolmentMode = DeliveryMode;

export interface CreateEnrolmentPayload {
  courseId: string;
  studentId?: string;
  mode?: EnrolmentMode | string;
}

export type EnrolmentPagedResult = PagedResult<EnrolmentDto>;

/**
 * Enrolment status IDs as seeded in the `enrolment_statuses` table.
 */
export const ENROLMENT_STATUS_ID = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Cancelled: 4,
  Completed: 5,
} as const;

/**
 * Payload for PUT /api/v1/Enrolment/{id} (approve or reject an enrolment).
 */
export interface UpdateEnrolmentPayload {
  enrolmentStatusId: number;
  rejectionReason?: string | null;
}

/**
 * Query parameters accepted by GET /api/v1/Enrolment (admin list).
 */
export interface GetEnrolmentsParams {
  /** Offset (skip count), 0-based. */
  start?: number;
  /** Page size. The backend clamps to a max of 100. */
  length?: number;
  /** Filter by enrolment status ID: 1 = Pending, 2 = Approved, 3 = Rejected */
  statusId?: number;
  /** Filter by enrolment status ID (e.g. "2" for Approved). */
  enrolmentStatusId?: number | string;
  /** Filter by enrolment status name (if supported): "Pending" | "Approved" | "Rejected" */
  status?: string;
  /** Filter by course ID. */
  courseId?: string;
  /** Filter by learning mode (e.g. "Online" | "Offline"). */
  mode?: string;
  /** Filter by class location ID. */
  locationId?: number;
  /** Exclude students already actively assigned to this batch ID. */
  excludeBatchId?: string;
  /** Search term (student name, email, or course title). */
  search?: string;
  /** Sort column: "requestedAt" | "studentName" | "courseTitle" | "status" | "reviewedAt" | "approvedAt" | "createdAt" */
  sortCol?: string;
  /** Sort direction: "asc" | "desc" */
  sortDir?: "asc" | "desc";
  StatusId?: number | string | null;
}
