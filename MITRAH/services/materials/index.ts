import { api, ApiEndpoints } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  MaterialResponseDto,
  MaterialsPagedResult,
  GetMaterialsParams,
  UploadMaterialPayload,
  UpdateMaterialPayload,
} from '@/types/material';
import { downloadMaterialById } from '@/common/files';

/**
 * Retrieves paginated list of materials
 */
export async function getMaterials(
  params?: GetMaterialsParams
): Promise<ApiResponse<MaterialsPagedResult>> {
  return api.get<MaterialsPagedResult>(ApiEndpoints.Material.getMaterials.url, {
    params,
  });
}

/**
 * Retrieves paginated list of materials for a specific course ID (GET /api/v1/Material/Course/{courseId})
 */
export async function getMaterialsByCourseId(
  courseId: string,
  params?: GetMaterialsParams
): Promise<ApiResponse<MaterialsPagedResult>> {
  return api.get<MaterialsPagedResult>(ApiEndpoints.Material.getByCourseId(courseId), {
    params,
  });
}

/**
 * Retrieves material details by ID
 */
export async function getMaterialById(
  id: string
): Promise<ApiResponse<MaterialResponseDto>> {
  return api.get<MaterialResponseDto>(ApiEndpoints.Material.getMaterialById(id));
}

/**
 * Uploads a course material file using multipart/form-data (Admin only)
 */
export async function uploadMaterial(
  payload: UploadMaterialPayload
): Promise<ApiResponse<MaterialResponseDto>> {
  const formData = new FormData();
  formData.append('CourseId', payload.courseId);
  formData.append('Title', payload.title);
  formData.append('File', payload.file);

  return api.post<MaterialResponseDto>(
    ApiEndpoints.Material.createMaterial.url,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (!payload.onUploadProgress || !progressEvent.total) return;
        const percent = Math.min(
          99,
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
        payload.onUploadProgress(percent);
      },
    }
  );
}

/**
 * Updates a material's title
 */
export async function updateMaterial(
  payload: UpdateMaterialPayload
): Promise<ApiResponse<MaterialResponseDto>> {
  return api.put<MaterialResponseDto>(
    ApiEndpoints.Material.updateMaterial(payload.materialId),
    { title: payload.title }
  );
}

/**
 * Deletes a material and its stored file
 */
export async function deleteMaterial(id: string): Promise<ApiResponse<boolean>> {
  return api.delete<boolean>(ApiEndpoints.Material.deleteMaterial(id));
}

/**
 * Downloads a material file by its ID ensuring the file has the correct extension based on contentType
 */
export async function downloadMaterial(
  materialId: string,
  preferredFileName?: string,
  contentType?: string
): Promise<void> {
  return downloadMaterialById(materialId, preferredFileName, contentType);
}

export const materialService = {
  getMaterials,
  getMaterialsByCourseId,
  getMaterialById,
  uploadMaterial,
  updateMaterial,
  deleteMaterial,
  downloadMaterial,
};

export default materialService;
