import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { courseSyllabusService } from "@/services/courseSyllabus";
import type { ApiResponse } from "@/types/api";
import type {
  CourseSyllabusPagedResult,
  CourseSyllabusResponseDto,
  CreateCourseSyllabusRequestDto,
  GetCourseSyllabusParams,
  UpdateCourseSyllabusCompletionRequestDto,
  UpdateCourseSyllabusRequestDto,
} from "@/types/courseSyllabus";

export const courseSyllabusKeys = {
  all: ["courseSyllabus"] as const,
  lists: () => [...courseSyllabusKeys.all, "list"] as const,
  list: (params?: GetCourseSyllabusParams) =>
    [...courseSyllabusKeys.lists(), params ?? {}] as const,
};

type SyllabusQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, Error>,
  "queryKey" | "queryFn"
>;

export function useCourseSyllabus(
  params?: GetCourseSyllabusParams,
  options?: SyllabusQueryOptions<CourseSyllabusPagedResult>,
) {
  return useQuery({
    queryKey: courseSyllabusKeys.list(params),
    queryFn: () => courseSyllabusService.getCourseSyllabus(params),
    ...options,
  });
}

export function useInfiniteCourseSyllabus(
  params?: Omit<GetCourseSyllabusParams, "start" | "length">,
  pageSize = 15,
  options?: { enabled?: boolean },
) {
  return useInfiniteQuery({
    queryKey: [...courseSyllabusKeys.lists(), "infinite", params ?? {}, pageSize] as const,
    queryFn: ({ pageParam = 0 }) =>
      courseSyllabusService.getCourseSyllabus({
        ...(params ?? {}),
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
    enabled: options?.enabled ?? true,
    retry: false,
  });
}

export function useCreateCourseSyllabus() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<CourseSyllabusResponseDto>,
    Error,
    { payload: CreateCourseSyllabusRequestDto; tenantId?: number }
  >({
    mutationFn: ({ payload, tenantId }) =>
      courseSyllabusService.createCourseSyllabus(payload, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseSyllabusKeys.lists() });
    },
  });
}

export function useUpdateCourseSyllabus() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<CourseSyllabusResponseDto>,
    Error,
    { id: string; payload: UpdateCourseSyllabusRequestDto; tenantId?: number }
  >({
    mutationFn: ({ id, payload, tenantId }) =>
      courseSyllabusService.updateCourseSyllabus(id, payload, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseSyllabusKeys.lists() });
    },
  });
}

export function useDeleteCourseSyllabus() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<boolean>,
    Error,
    { id: string; tenantId?: number }
  >({
    mutationFn: ({ id, tenantId }) =>
      courseSyllabusService.deleteCourseSyllabus(id, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseSyllabusKeys.lists() });
    },
  });
}

export function useToggleCourseSyllabusStatus() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<CourseSyllabusResponseDto>,
    Error,
    { id: string; action: "enable" | "disable"; tenantId?: number }
  >({
    mutationFn: ({ id, action, tenantId }) =>
      courseSyllabusService.toggleCourseSyllabusStatus(id, action, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseSyllabusKeys.lists() });
    },
  });
}

export function useUpdateCourseSyllabusCompletion() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<CourseSyllabusResponseDto>,
    Error,
    { payload: UpdateCourseSyllabusCompletionRequestDto; tenantId?: number }
  >({
    mutationFn: ({ payload, tenantId }) =>
      courseSyllabusService.updateCourseSyllabusCompletion(payload, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseSyllabusKeys.lists() });
    },
  });
}
