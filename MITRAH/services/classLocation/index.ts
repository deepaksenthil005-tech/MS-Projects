import { api, ApiEndpoints } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  ClassLocation,
  ClassLocationsPagedResult,
  GetClassLocationsParams,
  ClassLocationPayload,
  PublicClassLocation,
} from '@/types/classLocation';

/**
 * Retrieves active public class locations for unauthenticated student registration.
 * GET /api/v1/ClassLocation/public?tenantId=
 */
export async function getPublicClassLocations(
  tenantId?: number,
): Promise<ApiResponse<PublicClassLocation[]>> {
  return api.get<PublicClassLocation[]>(
    ApiEndpoints.ClassLocation.getPublicClassLocations.url,
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Retrieves a paginated, searchable, sortable list of class locations.
 * GET /api/v1/ClassLocation?start=&length=&search=&sortCol=&sortDir=&isActive=&tenantId=
 */
export async function getClassLocations(
  params?: GetClassLocationsParams,
): Promise<ApiResponse<ClassLocationsPagedResult>> {
  return api.get<ClassLocationsPagedResult>(
    ApiEndpoints.ClassLocation.getClassLocations.url,
    { params },
  );
}

/**
 * Retrieves a single class location by ID.
 * GET /api/v1/ClassLocation/{id}?tenantId=
 */
export async function getClassLocationById(
  id: number,
  tenantId?: number,
): Promise<ApiResponse<ClassLocation>> {
  return api.get<ClassLocation>(
    ApiEndpoints.ClassLocation.getClassLocationById(id),
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Creates a new class location (Admin only).
 * POST /api/v1/ClassLocation?tenantId=
 */
export async function createClassLocation(
  payload: ClassLocationPayload,
  tenantId?: number,
): Promise<ApiResponse<ClassLocation>> {
  return api.post<ClassLocation>(
    ApiEndpoints.ClassLocation.createClassLocation.url,
    payload,
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Updates an existing class location (Admin only).
 * PUT /api/v1/ClassLocation/{id}?tenantId=
 */
export async function updateClassLocation(
  id: number,
  payload: ClassLocationPayload,
  tenantId?: number,
): Promise<ApiResponse<ClassLocation>> {
  return api.put<ClassLocation>(
    ApiEndpoints.ClassLocation.updateClassLocation(id),
    payload,
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Deletes a class location (Admin only).
 * DELETE /api/v1/ClassLocation/{id}?tenantId=
 */
export async function deleteClassLocation(
  id: number,
  tenantId?: number,
): Promise<ApiResponse<null>> {
  return api.delete<null>(
    ApiEndpoints.ClassLocation.deleteClassLocation(id),
    { params: tenantId !== undefined ? { tenantId } : undefined },
  );
}

/**
 * Toggles class location active status (Admin only).
 * PUT /api/v1/ClassLocation/toggle-status/{id}?action=&tenantId=
 */
export async function toggleClassLocationStatus(
  id: number,
  action: 'enable' | 'disable',
  tenantId?: number,
): Promise<ApiResponse<ClassLocation>> {
  return api.put<ClassLocation>(
    ApiEndpoints.ClassLocation.toggleStatus(id),
    undefined,
    {
      params: {
        action,
        ...(tenantId !== undefined ? { tenantId } : {}),
      },
    },
  );
}

export const classLocationService = {
  getPublicClassLocations,
  getClassLocations,
  getClassLocationById,
  createClassLocation,
  updateClassLocation,
  deleteClassLocation,
  toggleClassLocationStatus,
};

export default classLocationService;
