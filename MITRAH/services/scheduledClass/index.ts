import { api, ApiEndpoints } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  ScheduledClass,
  ScheduledClassStatus,
  ScheduledClassesPagedResult,
  GetScheduledClassesParams,
  CreateScheduledClassPayload,
  UpdateScheduledClassPayload,
  CreateGoogleMeetPayload,
  GoogleMeetResponse,
} from '@/types/scheduledClass';

/**
 * Retrieves a paginated, searchable, sortable list of scheduled classes.
 * GET /api/v1/ScheduledClass
 */
export async function getScheduledClasses(
  params?: GetScheduledClassesParams,
): Promise<ApiResponse<ScheduledClassesPagedResult>> {
  return api.get<ScheduledClassesPagedResult>(
    ApiEndpoints.ScheduledClass.getScheduledClasses.url,
    { params },
  );
}

/**
 * Retrieves a single scheduled class by ID.
 * GET /api/v1/ScheduledClass/{id}?tenantId=
 */
export async function getScheduledClassById(
  id: string,
  tenantId?: number,
): Promise<ApiResponse<ScheduledClass>> {
  return api.get<ScheduledClass>(
    ApiEndpoints.ScheduledClass.getScheduledClassById(id),
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Retrieves all schedule statuses.
 * GET /api/v1/ScheduledClass/statuses
 */
export async function getScheduledClassStatuses(): Promise<ApiResponse<ScheduledClassStatus[]>> {
  return api.get<ScheduledClassStatus[]>(
    ApiEndpoints.ScheduledClass.getStatuses.url,
  );
}

/**
 * Creates a new scheduled class (Admin only).
 * POST /api/v1/ScheduledClass?tenantId=
 * tenantId can be passed as a query param or included in the body.
 */
export async function createScheduledClass(
  payload: CreateScheduledClassPayload,
  tenantId?: number,
): Promise<ApiResponse<ScheduledClass>> {
  return api.post<ScheduledClass>(
    ApiEndpoints.ScheduledClass.createScheduledClass.url,
    payload,
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Updates an existing scheduled class (Admin only).
 * PUT /api/v1/ScheduledClass/{id}?tenantId=
 */
export async function updateScheduledClass(
  id: string,
  payload: UpdateScheduledClassPayload,
  tenantId?: number,
): Promise<ApiResponse<ScheduledClass>> {
  return api.put<ScheduledClass>(
    ApiEndpoints.ScheduledClass.updateScheduledClass(id),
    payload,
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Deletes a scheduled class (Admin only).
 * DELETE /api/v1/ScheduledClass/{id}?tenantId=
 */
export async function deleteScheduledClass(
  id: string,
  tenantId?: number,
): Promise<ApiResponse<null>> {
  return api.delete<null>(
    ApiEndpoints.ScheduledClass.deleteScheduledClass(id),
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Creates a Google Meet link for a scheduled class.
 * POST /api/v1/ScheduledClass/google-meet
 */
export async function createGoogleMeet(
  payload: CreateGoogleMeetPayload,
): Promise<ApiResponse<GoogleMeetResponse>> {
  return api.post<GoogleMeetResponse>(
    ApiEndpoints.ScheduledClass.createGoogleMeet.url,
    payload,
  );
}

export const scheduledClassService = {
  getScheduledClasses,
  getScheduledClassById,
  getScheduledClassStatuses,
  createScheduledClass,
  updateScheduledClass,
  deleteScheduledClass,
};

export default scheduledClassService;
