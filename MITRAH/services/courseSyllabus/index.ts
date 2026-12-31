import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  CourseSyllabusPagedResult,
  CourseSyllabusResponseDto,
  CreateCourseSyllabusRequestDto,
  GetCourseSyllabusParams,
  UpdateCourseSyllabusCompletionRequestDto,
  UpdateCourseSyllabusRequestDto,
} from "@/types/courseSyllabus";

export async function getCourseSyllabus(
  params?: GetCourseSyllabusParams,
): Promise<ApiResponse<CourseSyllabusPagedResult>> {
  return api.get<CourseSyllabusPagedResult>(
    ApiEndpoints.CourseSyllabus.getAll.url,
    { params },
  );
}

export async function createCourseSyllabus(
  payload: CreateCourseSyllabusRequestDto,
  tenantId?: number,
): Promise<ApiResponse<CourseSyllabusResponseDto>> {
  const url = ApiEndpoints.CourseSyllabus.create.withQuery({ tenantId });
  return api.post<CourseSyllabusResponseDto>(url, payload);
}

export async function updateCourseSyllabus(
  id: string,
  payload: UpdateCourseSyllabusRequestDto,
  tenantId?: number,
): Promise<ApiResponse<CourseSyllabusResponseDto>> {
  const url = ApiEndpoints.CourseSyllabus.update
    .withParams(id)
    .withQuery({ tenantId });
  return api.put<CourseSyllabusResponseDto>(url, payload);
}

export async function deleteCourseSyllabus(
  id: string,
  tenantId?: number,
): Promise<ApiResponse<boolean>> {
  const url = ApiEndpoints.CourseSyllabus.delete
    .withParams(id)
    .withQuery({ tenantId });
  return api.delete<boolean>(url);
}

export async function toggleCourseSyllabusStatus(
  id: string,
  action: "enable" | "disable",
  tenantId?: number,
): Promise<ApiResponse<CourseSyllabusResponseDto>> {
  const url = ApiEndpoints.CourseSyllabus.toggleStatus
    .withParams(id)
    .withQuery({ action, tenantId });
  return api.put<CourseSyllabusResponseDto>(url, {});
}

export async function updateCourseSyllabusCompletion(
  payload: UpdateCourseSyllabusCompletionRequestDto,
  tenantId?: number,
): Promise<ApiResponse<CourseSyllabusResponseDto>> {
  const url = ApiEndpoints.CourseSyllabus.updateCompletion.withQuery({
    tenantId,
  });
  return api.put<CourseSyllabusResponseDto>(url, payload);
}

export const courseSyllabusService = {
  getCourseSyllabus,
  createCourseSyllabus,
  updateCourseSyllabus,
  updateCourseSyllabusCompletion,
  deleteCourseSyllabus,
  toggleCourseSyllabusStatus,
};

export default courseSyllabusService;
