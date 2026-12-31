import { api, ApiEndpoints } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  CreateEnrolmentPayload,
  EnrolmentDto,
  EnrolmentStatusDto,
  EnrolmentPagedResult,
  GetMyEnrolmentsParams,
  GetEnrolmentsParams,
  UpdateEnrolmentPayload,
} from '@/types/enrolment';

export interface GetStudentEnrolmentsParams {
  studentId: string;
  start?: number;
  length?: number;
  search?: string;
}

/**
 * Retrieves enrolments for the currently authenticated student.
 * GET /api/v1/Enrolment/me?start=&length=
 */
export async function getMyEnrolments(
  params?: GetMyEnrolmentsParams,
): Promise<ApiResponse<EnrolmentPagedResult>> {
  return api.get<EnrolmentPagedResult>(ApiEndpoints.Enrolment.getMyEnrolments.url, {
    params,
  });
}

/**
 * Retrieves all enrolments (admin only).
 * GET /api/v1/Enrolment
 */
export async function getEnrolments(
  params?: GetEnrolmentsParams,
): Promise<ApiResponse<EnrolmentPagedResult>> {
  return api.get<EnrolmentPagedResult>(ApiEndpoints.Enrolment.getEnrolments.url, {
    params,
  });
}

/**
 * Retrieves a single enrolment by ID (admin only).
 * GET /api/v1/Enrolment/{id}
 */
export async function getEnrolmentById(
  id: string,
): Promise<ApiResponse<EnrolmentDto>> {
  return api.get<EnrolmentDto>(ApiEndpoints.Enrolment.getEnrolmentById(id));
}

/**
 * Retrieves enrolled courses for a specific student (Admin).
 * GET /api/v1/Enrolment/students?start=&length=&studentId=
 */
export async function getStudentEnrolments(
  params: GetStudentEnrolmentsParams,
): Promise<ApiResponse<EnrolmentPagedResult>> {
  return api.get<EnrolmentPagedResult>(
    ApiEndpoints.Enrolment.getStudentEnrolments.url,
    {
      params,
    },
  );
}

/**
 * Retrieves enrolment statuses for filtering.
 * GET /api/v1/Enrolment/enrolment-statuses
 */
export async function getEnrolmentStatuses(): Promise<ApiResponse<EnrolmentStatusDto[]>> {
  return api.get<EnrolmentStatusDto[]>(ApiEndpoints.Enrolment.getEnrolmentStatuses.url);
}

/**
 * Submits an enrolment request for the authenticated student.
 * POST /api/v1/Enrolment
 */
export async function createEnrolment(
  payload: CreateEnrolmentPayload,
): Promise<ApiResponse<EnrolmentDto>> {
  return api.post<EnrolmentDto>(ApiEndpoints.Enrolment.createEnrolment.url, payload);
}

/**
 * Approves or rejects an enrolment (admin only).
 * PUT /api/v1/Enrolment/{id}
 *
 * Pass enrolmentStatusId = 2 to approve, 3 to reject.
 * When rejecting, provide an optional rejectionReason.
 */
export async function updateEnrolment(
  id: string,
  payload: UpdateEnrolmentPayload,
): Promise<ApiResponse<EnrolmentDto>> {
  return api.put<EnrolmentDto>(
    ApiEndpoints.Enrolment.updateEnrolment(id),
    payload,
  );
}

/**
 * Deletes an enrolment (admin only).
 * DELETE /api/v1/Enrolment/{id}
 */
export async function deleteEnrolment(
  id: string,
): Promise<ApiResponse<boolean>> {
  return api.delete<boolean>(ApiEndpoints.Enrolment.deleteEnrolment(id));
}

export const enrolmentService = {
  getMyEnrolments,
  getEnrolments,
  getEnrolmentById,
  getStudentEnrolments,
  getEnrolmentStatuses,
  createEnrolment,
  updateEnrolment,
  deleteEnrolment,
};

export default enrolmentService;
