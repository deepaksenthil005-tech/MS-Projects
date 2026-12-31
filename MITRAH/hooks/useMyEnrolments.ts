'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { enrolmentService } from '@/services/enrolments';
import { ApiError } from '@/services/api';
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

/**
 * Option type alias mirroring `useStudents` / `useCourses` for consistency.
 */
export type MyEnrolmentQueryOptions = Omit<
  UseQueryOptions<ApiResponse<EnrolmentPagedResult>, ApiError, ApiResponse<EnrolmentPagedResult>>,
  'queryKey' | 'queryFn'
>;

/** Mutation option alias mirroring `useCreateStudent`. */
export type EnrolmentMutationOptions<TVariables> = UseMutationOptions<
  ApiResponse<EnrolmentDto>,
  ApiError,
  TVariables
>;

/**
 * Query-key factory for the enrolments cache.
 */
export const enrolmentKeys = {
  all: ['enrolments'] as const,
  mine: () => [...enrolmentKeys.all, 'me'] as const,
  myEnrolments: (params?: GetMyEnrolmentsParams) =>
    [...enrolmentKeys.mine(), params ?? {}] as const,
  lists: () => [...enrolmentKeys.all, 'list'] as const,
  list: (params?: GetEnrolmentsParams) => [...enrolmentKeys.lists(), params ?? {}] as const,
  details: () => [...enrolmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...enrolmentKeys.details(), id] as const,
  statuses: () => [...enrolmentKeys.all, 'statuses'] as const,
};

/**
 * Hook to retrieve the current student's enrolments.
 * GET /api/v1/Enrolment/me?start=&length=
 */
export function useMyEnrolments(
  params?: GetMyEnrolmentsParams,
  options?: MyEnrolmentQueryOptions,
) {
  return useQuery({
    queryKey: enrolmentKeys.myEnrolments(params),
    queryFn: () => enrolmentService.getMyEnrolments(params),
    ...options,
  });
}

/**
 * Hook to retrieve all enrolments (admin only).
 * GET /api/v1/Enrolment
 */
export function useEnrolments(
  params?: GetEnrolmentsParams,
  options?: MyEnrolmentQueryOptions,
) {
  return useQuery({
    queryKey: enrolmentKeys.list(params),
    queryFn: () => enrolmentService.getEnrolments(params),
    ...options,
  });
}

/**
 * Hook to retrieve a single enrolment by ID (admin only).
 * GET /api/v1/Enrolment/{id}
 */
export function useEnrolmentById(
  id: string,
  options?: Omit<
    UseQueryOptions<ApiResponse<EnrolmentDto>, ApiError, ApiResponse<EnrolmentDto>>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: enrolmentKeys.detail(id),
    queryFn: () => enrolmentService.getEnrolmentById(id),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

/**
 * Hook to retrieve enrolment statuses for filtering.
 * GET /api/v1/Enrolment/enrolment-statuses
 */
export function useEnrolmentStatuses(
  options?: Omit<
    UseQueryOptions<ApiResponse<EnrolmentStatusDto[]>, ApiError, ApiResponse<EnrolmentStatusDto[]>>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: enrolmentKeys.statuses(),
    queryFn: () => enrolmentService.getEnrolmentStatuses(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to submit an enrolment request for the current student.
 * POST /api/v1/Enrolment
 */
export function useCreateEnrolment(
  options?: EnrolmentMutationOptions<CreateEnrolmentPayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEnrolmentPayload) =>
      enrolmentService.createEnrolment(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.mine() });
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to approve or reject an enrolment (admin only).
 * PUT /api/v1/Enrolment/{id}
 */
export function useUpdateEnrolment(
  options?: EnrolmentMutationOptions<{ id: string; payload: UpdateEnrolmentPayload }>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateEnrolmentPayload }) =>
      enrolmentService.updateEnrolment(id, payload),
    ...options,
    onSuccess: (data, variables, ...rest) => {
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.mine() });
      options?.onSuccess?.(data, variables, ...rest);
    },
  });
}

/**
 * Hook to delete an enrolment (admin only).
 * DELETE /api/v1/Enrolment/{id}
 */
export function useDeleteEnrolment(
  options?: UseMutationOptions<ApiResponse<boolean>, ApiError, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => enrolmentService.deleteEnrolment(id),
    ...options,
    onSuccess: (data, variables, ...rest) => {
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.detail(variables) });
      queryClient.invalidateQueries({ queryKey: enrolmentKeys.mine() });
      options?.onSuccess?.(data, variables, ...rest);
    },
  });
}
