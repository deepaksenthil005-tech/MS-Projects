"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { ApiError } from "@/services/api";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { batchService } from "@/services/batches";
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

export type BatchQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type BatchMutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const batchKeys = {
  all: ["batches"] as const,
  lists: () => [...batchKeys.all, "list"] as const,
  list: (params?: GetBatchesParams) =>
    [...batchKeys.lists(), params ?? {}] as const,
  statuses: () => [...batchKeys.all, "statuses"] as const,
  details: () => [...batchKeys.all, "detail"] as const,
  detail: (id: string, tenantId?: number) =>
    [...batchKeys.details(), id, tenantId ?? null] as const,
  studentsRoot: (batchId: string) =>
    [...batchKeys.all, "students", batchId] as const,
  students: (batchId: string, params?: GetBatchStudentsParams) =>
    [...batchKeys.studentsRoot(batchId), params ?? {}] as const,
};

/** Fetches paginated batches with search, sorting, and filter parameters. */
export function useBatches(
  params?: GetBatchesParams,
  options?: BatchQueryOptions<BatchesPagedResult>,
) {
  const { isMentor, mentorId } = useLoggedInMentorScope();
  const scopedParams = isMentor ? { ...(params ?? {}), mentorId } : params;
  const canFetch = (options?.enabled ?? true) && (!isMentor || Boolean(mentorId));

  return useQuery({
    ...options,
    queryKey: batchKeys.list(scopedParams),
    queryFn: () => batchService.getBatches(scopedParams),
    enabled: canFetch,
  });
}

/** Fetches batches with infinite scroll pagination for dropdowns. */
export function useInfiniteBatches(
  params?: Omit<GetBatchesParams, "start">,
  pageSize = 15,
  options?: { enabled?: boolean },
) {
  const { isMentor, mentorId } = useLoggedInMentorScope();
  const scopedParams = isMentor ? { ...(params ?? {}), mentorId } : params;
  const canFetch = (options?.enabled ?? true) && (!isMentor || Boolean(mentorId));

  return useInfiniteQuery({
    queryKey: [...batchKeys.lists(), "infinite", scopedParams ?? {}, pageSize],
    queryFn: ({ pageParam = 0 }) =>
      batchService.getBatches({
        ...(scopedParams ?? {}),
        start: pageParam as number,
        length: pageSize,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalCount = lastPage?.data?.totalCount ?? 0;
      const loadedCount = allPages.reduce(
        (acc, p) => acc + (p?.data?.items?.length ?? 0),
        0,
      );
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    enabled: canFetch,
  });
}

/** Fetches single batch details by ID. */
export function useBatch(
  id: string,
  tenantId?: number,
  options?: BatchQueryOptions<BatchResponseDto>,
) {
  return useQuery({
    queryKey: batchKeys.detail(id, tenantId),
    queryFn: () => batchService.getBatchById(id, tenantId),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

/** Fetches available batch statuses. */
export function useBatchStatuses(
  options?: BatchQueryOptions<BatchStatusDto[]>,
) {
  return useQuery({
    queryKey: batchKeys.statuses(),
    queryFn: () => batchService.getBatchStatuses(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/** Fetches students assigned to a batch with pagination and search. */
export function useBatchStudents(
  batchId: string,
  params?: GetBatchStudentsParams,
  options?: BatchQueryOptions<BatchStudentsPagedResult>,
) {
  return useQuery({
    queryKey: batchKeys.students(batchId, params),
    queryFn: () => batchService.getBatchStudents(batchId, params),
    enabled: Boolean(batchId) && (options?.enabled ?? true),
    ...options,
  });
}

/** Creates a batch and refreshes cached batch lists. */
export function useCreateBatch(
  options?: BatchMutationOptions<
    BatchResponseDto,
    { payload: CreateBatchRequestDto; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payload, tenantId }) =>
      batchService.createBatch(payload, tenantId),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: batchKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}

/** Updates an existing batch and invalidates cached batch lists and details. */
export function useUpdateBatch(
  options?: BatchMutationOptions<
    BatchResponseDto,
    { id: string; payload: UpdateBatchRequestDto; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload, tenantId }) =>
      batchService.updateBatch(id, payload, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { id } = args[1];
      queryClient.invalidateQueries({ queryKey: batchKeys.lists() });
      queryClient.invalidateQueries({ queryKey: [...batchKeys.details(), id] });
      options?.onSuccess?.(...args);
    },
  });
}

/** Deletes a batch and clears cached batch lists, details, and student rosters. */
export function useDeleteBatch(
  options?: BatchMutationOptions<
    DeleteBatchResult,
    { id: string; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, tenantId }) => batchService.deleteBatch(id, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { id } = args[1];
      queryClient.invalidateQueries({ queryKey: batchKeys.lists() });
      queryClient.removeQueries({ queryKey: [...batchKeys.details(), id] });
      queryClient.removeQueries({ queryKey: batchKeys.studentsRoot(id) });
      options?.onSuccess?.(...args);
    },
  });
}

/** Assigns one or more students to a batch and refreshes rosters, batch details, and lists. */
export function useAssignStudentToBatch(
  options?: BatchMutationOptions<
    BatchStudentResponseDto[],
    {
      batchId: string;
      payload: AssignBatchStudentRequestDto;
      tenantId?: number;
    }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ batchId, payload, tenantId }) =>
      batchService.assignStudentToBatch(batchId, payload, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { batchId } = args[1];
      queryClient.invalidateQueries({
        queryKey: batchKeys.studentsRoot(batchId),
      });
      queryClient.invalidateQueries({
        queryKey: [...batchKeys.details(), batchId],
      });
      queryClient.invalidateQueries({ queryKey: batchKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: ["enrolments", "for-batch-assign"],
      });
      options?.onSuccess?.(...args);
    },
  });
}

/** Removes a student from a batch and refreshes rosters, batch details, and lists. */
export function useRemoveStudentFromBatch(
  options?: BatchMutationOptions<
    RemoveBatchStudentResult,
    { batchId: string; studentId: string; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ batchId, studentId, tenantId }) =>
      batchService.removeStudentFromBatch(batchId, studentId, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { batchId } = args[1];
      queryClient.invalidateQueries({
        queryKey: batchKeys.studentsRoot(batchId),
      });
      queryClient.invalidateQueries({
        queryKey: [...batchKeys.details(), batchId],
      });
      queryClient.invalidateQueries({ queryKey: batchKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: ["enrolments", "for-batch-assign"],
      });
      options?.onSuccess?.(...args);
    },
  });
}
