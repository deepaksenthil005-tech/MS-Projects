import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";
import {
  Mentor,
  MentorsPagedResult,
  GetMentorsParams,
  GetMentorsByLocationParams,
  MentorPayload,
} from "@/types/mentor";

/**
 * Retrieves a paginated, searchable, sortable list of mentors.
 * GET /api/v1/Mentor?start=&length=&search=&sortCol=&sortDir=&isActive=&locationId=&tenantId=
 */
export async function getMentors(
  params?: GetMentorsParams,
): Promise<ApiResponse<MentorsPagedResult>> {
  return api.get<MentorsPagedResult>(ApiEndpoints.Mentor.getMentors.url, {
    params,
  });
}

/**
 * Retrieves mentors filtered by location (no pagination).
 * GET /api/v1/Mentor/by-location?isActive=&locationId=&search=&tenantId=
 */
export async function getMentorsByLocation(
  params?: GetMentorsByLocationParams,
): Promise<ApiResponse<Mentor[]>> {
  return api.get<Mentor[]>(ApiEndpoints.Mentor.getMentorsByLocation.url, {
    params,
  });
}

/**
 * Retrieves mentor details by ID.
 * GET /api/v1/Mentor/{id}?tenantId=
 */
export async function getMentorById(
  id: number,
  tenantId?: number,
): Promise<ApiResponse<Mentor>> {
  return api.get<Mentor>(ApiEndpoints.Mentor.getMentorById(id), {
    params: tenantId !== undefined ? { tenantId } : undefined,
  });
}

/**
 * Creates a new mentor (Admin only).
 * POST /api/v1/Mentor?tenantId=
 * tenantId is a query param; the rest of the data goes in the request body.
 */
export async function createMentor(
  payload: MentorPayload,
): Promise<ApiResponse<Mentor>> {
  const { tenantId, ...body } = payload;
  return api.post<Mentor>(ApiEndpoints.Mentor.createMentor.url, body, {
    params:
      tenantId !== undefined && tenantId !== null ? { tenantId } : undefined,
  });
}

/**
 * Partially updates an existing mentor (Admin only).
 * PATCH /api/v1/Mentor/{id}?tenantId=
 */
export async function updateMentor(
  id: number,
  payload: Partial<MentorPayload>,
  tenantId?: number,
): Promise<ApiResponse<Mentor>> {
  return api.put<Mentor>(ApiEndpoints.Mentor.updateMentor(id), payload, {
    params: tenantId !== undefined ? { tenantId } : undefined,
  });
}

/**
 * Deletes a mentor (Admin only).
 * DELETE /api/v1/Mentor/{id}?tenantId=
 */
export async function deleteMentor(
  id: number,
  tenantId?: number,
): Promise<ApiResponse<null>> {
  return api.delete<null>(ApiEndpoints.Mentor.deleteMentor(id), {
    params: tenantId !== undefined ? { tenantId } : undefined,
  });
}

/**
 * Toggles mentor active status (Admin only).
 * PUT /api/v1/Mentor/toggle-status/{id}?action=&tenantId=
 */
export async function toggleMentorStatus(
  id: number,
  action: "enable" | "disable",
  tenantId?: number,
): Promise<ApiResponse<Mentor>> {
  return api.put<Mentor>(ApiEndpoints.Mentor.toggleStatus(id), undefined, {
    params: {
      action,
      ...(tenantId !== undefined ? { tenantId } : {}),
    },
  });
}

export const mentorService = {
  getMentors,
  getMentorsByLocation,
  getMentorById,
  createMentor,
  updateMentor,
  deleteMentor,
  toggleMentorStatus,
};

export default mentorService;
