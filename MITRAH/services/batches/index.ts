import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  AssignBatchStudentRequestDto,
  BatchResponseDto,
  BatchStatusDto,
  BatchStudentResponseDto,
  BatchesPagedResult,
  BatchStudentsPagedResult,
  CreateBatchRequestDto,
  DeleteBatchResult,
  GetBatchesParams,
  GetBatchStudentsParams,
  RemoveBatchStudentResult,
  UpdateBatchRequestDto,
} from "@/types/batch";

/**
 * Retrieves batches with pagination, search, sorting, and optional filters.
 * GET /api/v1/Batch
 */
export function getBatches(
  params?: GetBatchesParams,
): Promise<ApiResponse<BatchesPagedResult>> {
  return api.get<BatchesPagedResult>(ApiEndpoints.Batch.getBatches.url, {
    params,
  });
}

/**
 * Creates a new batch scoped to a tenant.
 * POST /api/v1/Batch?tenantId={tenantId}
 */
export function createBatch(
  payload: CreateBatchRequestDto,
  tenantId?: number,
): Promise<ApiResponse<BatchResponseDto>> {
  const url = ApiEndpoints.Batch.createBatch.withQuery({ tenantId });
  return api.post<BatchResponseDto>(url, payload);
}

/**
 * Retrieves batch details by ID.
 * GET /api/v1/Batch/{id}?tenantId={tenantId}
 */
export function getBatchById(
  id: string,
  tenantId?: number,
): Promise<ApiResponse<BatchResponseDto>> {
  const url = ApiEndpoints.Batch.getBatchById
    .withParams(id)
    .withQuery({ tenantId });
  return api.get<BatchResponseDto>(url);
}

/**
 * Updates an existing batch.
 * PUT /api/v1/Batch/{id}?tenantId={tenantId}
 */
export function updateBatch(
  id: string,
  payload: UpdateBatchRequestDto,
  tenantId?: number,
): Promise<ApiResponse<BatchResponseDto>> {
  const url = ApiEndpoints.Batch.updateBatch
    .withParams(id)
    .withQuery({ tenantId });
  return api.put<BatchResponseDto>(url, payload);
}

/**
 * Soft-deletes an existing batch.
 * DELETE /api/v1/Batch/{id}?tenantId={tenantId}
 */
export function deleteBatch(
  id: string,
  tenantId?: number,
): Promise<ApiResponse<DeleteBatchResult>> {
  const url = ApiEndpoints.Batch.deleteBatch
    .withParams(id)
    .withQuery({ tenantId });
  return api.delete<DeleteBatchResult>(url);
}

/**
 * Retrieves available batch statuses.
 * GET /api/v1/Batch/batch-statuses
 */
export function getBatchStatuses(): Promise<ApiResponse<BatchStatusDto[]>> {
  return api.get<BatchStatusDto[]>(ApiEndpoints.Batch.getBatchStatuses.url);
}

/**
 * Retrieves students assigned to a batch with pagination and search.
 * GET /api/v1/Batch/{id}/students
 */
export function getBatchStudents(
  id: string,
  params?: GetBatchStudentsParams,
): Promise<ApiResponse<BatchStudentsPagedResult>> {
  return api.get<BatchStudentsPagedResult>(
    ApiEndpoints.Batch.getBatchStudents.withParams(id).url,
    { params },
  );
}

/**
 * Assigns one or more students to a batch.
 * POST /api/v1/Batch/{id}/students?tenantId={tenantId}
 */
export function assignStudentToBatch(
  id: string,
  payload: AssignBatchStudentRequestDto,
  tenantId?: number,
): Promise<ApiResponse<BatchStudentResponseDto[]>> {
  const url = ApiEndpoints.Batch.assignBatchStudent
    .withParams(id)
    .withQuery({ tenantId });
  return api.post<BatchStudentResponseDto[]>(url, payload);
}

/**
 * Removes a student from a batch.
 * DELETE /api/v1/Batch/{id}/students/{studentId}?tenantId={tenantId}
 */
export function removeStudentFromBatch(
  id: string,
  studentId: string,
  tenantId?: number,
): Promise<ApiResponse<RemoveBatchStudentResult>> {
  const url = ApiEndpoints.Batch.removeBatchStudent
    .withParams(id, studentId)
    .withQuery({ tenantId });
  return api.delete<RemoveBatchStudentResult>(url);
}

export const batchService = {
  getBatches,
  createBatch,
  getBatchById,
  updateBatch,
  deleteBatch,
  getBatchStatuses,
  getBatchStudents,
  assignStudentToBatch,
  removeStudentFromBatch,
};

export default batchService;
