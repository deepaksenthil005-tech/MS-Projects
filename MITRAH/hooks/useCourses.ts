"use client";

import {
  useQuery,
  useMutation,
  useInfiniteQuery,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { courseService } from "@/services/courses";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { ApiError } from "@/services/api";
import { ApiResponse } from "@/types/api";
import {
  CourseResponseDto,
  CourseStatusDto,
  CoursesPagedResult,
  GetCoursesParams,
  CreateCourseRequestDto,
  UpdateCourseRequestDto,
} from "@/types/course";

export type QueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type MutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const courseKeys = {
  all: ["courses"] as const,
  lists: () => [...courseKeys.all, "list"] as const,
  list: (params?: GetCoursesParams) =>
    [...courseKeys.lists(), params ?? {}] as const,
  statuses: () => [...courseKeys.all, "statuses"] as const,
  details: () => [...courseKeys.all, "detail"] as const,
  detail: (id: string) => [...courseKeys.details(), id] as const,
};

export function useCourses(
  params?: GetCoursesParams,
  options?: QueryOptions<CoursesPagedResult>,
) {
  return useQuery({
    ...options,
    queryKey: courseKeys.list(params),
    queryFn: () => courseService.getCourses(params),
  });
}

export function useCourseStatuses(options?: QueryOptions<CourseStatusDto[]>) {
  return useQuery({
    queryKey: courseKeys.statuses(),
    queryFn: () => courseService.getCourseStatuses(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useInfiniteCourses(
  params?: Omit<GetCoursesParams, "start">,
  pageSize = 15,
  options?: { enabled?: boolean },
) {
  const { isMentor, mentorId } = useLoggedInMentorScope();
  const scopedParams = isMentor ? { ...(params ?? {}), mentorId } : params;
  const canFetch =
    (options?.enabled ?? true) && (!isMentor || Boolean(mentorId));

  return useInfiniteQuery({
    queryKey: [...courseKeys.lists(), "infinite", scopedParams ?? {}],
    queryFn: ({ pageParam = 0 }) =>
      courseService.getCourses({
        ...scopedParams,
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
      if (loadedCount < totalCount) {
        return loadedCount;
      }
      return undefined;
    },
    ...options,
    enabled: canFetch,
  });
}

export function useCourse(
  id: string,
  options?: QueryOptions<CourseResponseDto>,
) {
  return useQuery({
    queryKey: courseKeys.detail(id),
    queryFn: () => courseService.getCourseById(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useCreateCourse(
  options?: MutationOptions<CourseResponseDto, CreateCourseRequestDto>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCourseRequestDto) =>
      courseService.createCourse(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateCourse(
  options?: MutationOptions<
    CourseResponseDto,
    { id: string; payload: UpdateCourseRequestDto }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCourseRequestDto;
    }) => courseService.updateCourse(id, payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: courseKeys.detail(args[1].id),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function usePublishCourse(
  options?: MutationOptions<CourseResponseDto, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => courseService.publishCourse(id),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(args[1]) });
      options?.onSuccess?.(...args);
    },
  });
}

export function useArchiveCourse(
  options?: MutationOptions<CourseResponseDto, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => courseService.archiveCourse(id),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(args[1]) });
      options?.onSuccess?.(...args);
    },
  });
}
