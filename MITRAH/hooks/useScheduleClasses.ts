"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { ApiError } from "@/services/api";
import { useLoggedInMentorScope } from "@/hooks/useDashboard";
import { scheduleClassService } from "@/services/scheduleClasses";
import type { ApiResponse } from "@/types/api";
import type {
  CreateScheduledClassPayload,
  GetScheduleClassesParams,
  ScheduleClassesPagedResult,
  ScheduledClass,
  UpdateScheduledClassModePayload,
  UpdateScheduledClassPayload,
} from "@/types/scheduleClass";
import { createGoogleMeet } from "@/services/scheduledClass";
import type { CreateGoogleMeetPayload } from "@/types/scheduledClass";

export type ScheduleClassQueryOptions = Omit<
  UseQueryOptions<
    ApiResponse<ScheduleClassesPagedResult>,
    ApiError,
    ApiResponse<ScheduleClassesPagedResult>
  >,
  "queryKey" | "queryFn"
>;

export const scheduleClassKeys = {
  all: ["scheduleClasses"] as const,
  lists: () => [...scheduleClassKeys.all, "list"] as const,
  list: (params?: GetScheduleClassesParams) =>
    [...scheduleClassKeys.lists(), params ?? {}] as const,
  details: () => [...scheduleClassKeys.all, "detail"] as const,
  detail: (id: string) => [...scheduleClassKeys.details(), id] as const,
  statuses: () => [...scheduleClassKeys.all, "statuses"] as const,
};

export function useScheduledClassById(
  id: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<ScheduledClass>,
      ApiError,
      ApiResponse<ScheduledClass>
    >,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: scheduleClassKeys.detail(id),
    queryFn: () => scheduleClassService.getScheduledClassById(id),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

export function useScheduledClassStatuses() {
  return useQuery({
    queryKey: scheduleClassKeys.statuses(),
    queryFn: () => scheduleClassService.getScheduledClassStatuses(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useScheduledClasses(
  params?: GetScheduleClassesParams,
  options?: ScheduleClassQueryOptions,
) {
  const { isMentor, mentorId } = useLoggedInMentorScope();
  const scopedParams = isMentor ? { ...(params ?? {}), mentorId } : params;
  const canFetch =
    (options?.enabled ?? true) && (!isMentor || Boolean(mentorId));

  return useQuery({
    ...options,
    queryKey: scheduleClassKeys.list(scopedParams),
    queryFn: () => scheduleClassService.getScheduledClasses(scopedParams),
    enabled: canFetch,
  });
}

export function useInfiniteScheduledClasses(
  params?: Omit<GetScheduleClassesParams, "start" | "length">,
  pageSize = 20,
  options?: {
    enabled?: boolean;
    retry?: boolean | number;
    refetchOnMount?: boolean | "always";
  },
) {
  const { isMentor, mentorId } = useLoggedInMentorScope();
  const scopedParams = isMentor ? { ...(params ?? {}), mentorId } : params;
  const canFetch =
    (options?.enabled ?? true) && (!isMentor || Boolean(mentorId));

  return useInfiniteQuery({
    queryKey: [
      ...scheduleClassKeys.lists(),
      "infinite",
      scopedParams ?? {},
      pageSize,
    ],
    queryFn: ({ pageParam = 0 }) =>
      scheduleClassService.getScheduledClasses({
        ...(scopedParams ?? {}),
        start: pageParam as number,
        length: pageSize,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const lastItems = lastPage?.data?.items ?? [];
      if (lastItems.length === 0) return undefined;
      const totalCount = lastPage?.data?.totalCount ?? 0;
      const loadedCount = allPages.reduce(
        (acc, p) => acc + (p?.data?.items?.length ?? 0),
        0,
      );
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    enabled: canFetch,
    retry: options?.retry,
    refetchOnMount: options?.refetchOnMount,
    placeholderData: keepPreviousData,
  });
}

export function useCreateGoogleMeet() {
  return useMutation({
    mutationFn: (payload: CreateGoogleMeetPayload) => createGoogleMeet(payload),
  });
}

export function useCreateScheduledClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateScheduledClassPayload) =>
      scheduleClassService.createScheduledClass(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleClassKeys.all });
    },
  });
}

export function useUpdateScheduledClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateScheduledClassPayload;
    }) => scheduleClassService.updateScheduledClass(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleClassKeys.all });
    },
  });
}

export function useUpdateScheduledClassStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateScheduledClassPayload;
    }) => scheduleClassService.updateScheduledClassStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleClassKeys.all });
    },
  });
}

export function useUpdateMyClassMode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateScheduledClassModePayload;
    }) => scheduleClassService.updateMyClassMode(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleClassKeys.all });
    },
  });
}

export function useDeleteScheduledClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => scheduleClassService.deleteScheduledClass(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleClassKeys.all });
    },
  });
}
