'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { materialService } from '@/services/materials';
import { ApiError } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  MaterialResponseDto,
  MaterialsPagedResult,
  GetMaterialsParams,
  UploadMaterialPayload,
  UpdateMaterialPayload,
} from '@/types/material';

export type QueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  'queryKey' | 'queryFn'
>;

export type MutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const materialKeys = {
  all: ['materials'] as const,
  lists: () => [...materialKeys.all, 'list'] as const,
  list: (params?: GetMaterialsParams) => [...materialKeys.lists(), params ?? {}] as const,
  byCourse: (courseId: string, params?: GetMaterialsParams) =>
    [...materialKeys.all, 'course', courseId, params ?? {}] as const,
  details: () => [...materialKeys.all, 'detail'] as const,
  detail: (id: string) => [...materialKeys.details(), id] as const,
};

export function useMaterials(
  params?: GetMaterialsParams,
  options?: QueryOptions<MaterialsPagedResult>
) {
  return useQuery({
    queryKey: materialKeys.list(params),
    queryFn: () => materialService.getMaterials(params),
    ...options,
  });
}

export function useMaterialById(
  id: string,
  options?: QueryOptions<MaterialResponseDto>,
) {
  return useQuery({
    queryKey: materialKeys.detail(id),
    queryFn: () => materialService.getMaterialById(id),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

export function useMaterialsByCourse(
  courseId: string,
  paramsOrOptions?: GetMaterialsParams | QueryOptions<MaterialsPagedResult>,
  maybeOptions?: QueryOptions<MaterialsPagedResult>
) {
  const isParams =
    paramsOrOptions &&
    ('start' in paramsOrOptions ||
      'length' in paramsOrOptions ||
      'pageNumber' in paramsOrOptions ||
      'pageSize' in paramsOrOptions ||
      'search' in paramsOrOptions ||
      'courseId' in paramsOrOptions ||
      'sortCol' in paramsOrOptions);

  const params: GetMaterialsParams | undefined = isParams
    ? (paramsOrOptions as GetMaterialsParams)
    : undefined;
  const options: QueryOptions<MaterialsPagedResult> | undefined = isParams
    ? maybeOptions
    : (paramsOrOptions as QueryOptions<MaterialsPagedResult> | undefined);

  return useQuery({
    queryKey: materialKeys.byCourse(courseId, params),
    queryFn: () => materialService.getMaterialsByCourseId(courseId, params),
    enabled: Boolean(courseId) && (options?.enabled ?? true),
    ...options,
  });
}

export function useUploadMaterial(
  options?: MutationOptions<MaterialResponseDto, UploadMaterialPayload>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UploadMaterialPayload) => materialService.uploadMaterial(payload),
    ...options,
    onSuccess: (...args) => {
      const courseId = args[1].courseId;
      queryClient.invalidateQueries({
        queryKey: [...materialKeys.all, 'course', courseId],
      });
      queryClient.invalidateQueries({
        queryKey: ['courses', 'detail', courseId],
      });
      queryClient.invalidateQueries({
        queryKey: ['courses', 'list'],
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateMaterial(
  options?: MutationOptions<MaterialResponseDto, UpdateMaterialPayload>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMaterialPayload) => materialService.updateMaterial(payload),
    ...options,
    onSuccess: (...args) => {
      const response = args[0];
      const updated = response?.data;
      if (updated?.courseId) {
        queryClient.invalidateQueries({
          queryKey: materialKeys.byCourse(updated.courseId),
        });
      } else {
        queryClient.invalidateQueries({ queryKey: materialKeys.all });
      }
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteMaterial(options?: MutationOptions<boolean, string>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => materialService.deleteMaterial(id),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: materialKeys.all });
      queryClient.invalidateQueries({ queryKey: ['courses', 'detail'] });
      queryClient.invalidateQueries({ queryKey: ['courses', 'list'] });
      options?.onSuccess?.(...args);
    },
  });
}
