import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  CreateScheduledClassPayload,
  GetScheduleClassesParams,
  ScheduleClassesPagedResult,
  ScheduledClass,
  UpdateScheduledClassModePayload,
  UpdateScheduledClassPayload,
} from "@/types/scheduleClass";

/**
 * Retrieves a paginated, searchable, sortable list of scheduled classes.
 * GET /api/v1/ScheduledClass?start=&length=&search=&status=&sortCol=&sortDir=
 */
export async function getScheduledClasses(
  params?: GetScheduleClassesParams,
): Promise<ApiResponse<ScheduleClassesPagedResult>> {
  return api.get<ScheduleClassesPagedResult>(
    ApiEndpoints.ScheduledClass.getScheduledClasses.url,
    { params },
  );
}

/**
 * Retrieves a single scheduled class by ID.
 * GET /api/v1/ScheduledClass/{id}
 */
export async function getScheduledClassById(
  id: string,
): Promise<ApiResponse<ScheduledClass>> {
  return api.get<ScheduledClass>(
    ApiEndpoints.ScheduledClass.getScheduledClassById(id),
  );
}

/**
 * Retrieves available scheduled class statuses.
 * GET /api/v1/ScheduledClass/statuses
 */
export async function getScheduledClassStatuses(): Promise<
  ApiResponse<unknown[]>
> {
  return api.get<unknown[]>(ApiEndpoints.ScheduledClass.getStatuses.url);
}

/**
 * Creates a new scheduled class.
 * POST /api/v1/ScheduledClass
 */
export async function createScheduledClass(
  payload: CreateScheduledClassPayload,
): Promise<ApiResponse<ScheduledClass>> {
  return api.post<ScheduledClass>(
    ApiEndpoints.ScheduledClass.createScheduledClass.url,
    payload,
  );
}

/**
 * Updates an existing scheduled class.
 * PUT /api/v1/ScheduledClass/{id}
 */
export async function updateScheduledClass(
  id: string,
  payload: UpdateScheduledClassPayload,
): Promise<ApiResponse<ScheduledClass>> {
  return api.put<ScheduledClass>(
    ApiEndpoints.ScheduledClass.updateScheduledClass(id),
    payload,
  );
}

/**
 * Updates the status of a scheduled class.
 * PUT /api/v1/ScheduledClass/{id}
 */
export async function updateScheduledClassStatus(
  id: string,
  payload: UpdateScheduledClassPayload,
): Promise<ApiResponse<ScheduledClass>> {
  return api.put<ScheduledClass>(
    ApiEndpoints.ScheduledClass.updateScheduledClass(id),
    payload,
  );
}

/**
 * Deletes a scheduled class.
 * DELETE /api/v1/ScheduledClass/{id}
 */
export async function deleteScheduledClass(
  id: string,
): Promise<ApiResponse<null>> {
  return api.delete<null>(
    ApiEndpoints.ScheduledClass.deleteScheduledClass(id),
  );
}

/**
 * Allows a Hybrid-enrolled student to select or switch their attendance mode
 * ("Online" or "Offline") for a Hybrid scheduled class.
 * PUT /api/v1/ScheduledClass/{id}/my-mode
 */
export async function updateMyClassMode(
  id: string,
  payload: UpdateScheduledClassModePayload,
): Promise<ApiResponse<ScheduledClass>> {
  return api.put<ScheduledClass>(
    ApiEndpoints.ScheduledClass.updateMyMode(id),
    payload,
  );
}

export const scheduleClassService = {
  getScheduledClasses,
  getScheduledClassById,
  getScheduledClassStatuses,
  createScheduledClass,
  updateScheduledClass,
  updateScheduledClassStatus,
  updateMyClassMode,
  deleteScheduledClass,
};

export default scheduleClassService;
