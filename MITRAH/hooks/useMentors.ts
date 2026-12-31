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
import { classLocationService } from "@/services/classLocation";
import { mentorService } from "@/services/mentor";
import type { ApiResponse } from "@/types/api";
import type {
  ClassLocationsPagedResult,
  GetClassLocationsParams,
} from "@/types/classLocation";
import type {
  GetMentorsParams,
  Mentor,
  MentorPayload,
  MentorsPagedResult,
} from "@/types/mentor";

export type MentorQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type MentorMutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const mentorKeys = {
  all: ["mentors"] as const,
  lists: () => [...mentorKeys.all, "list"] as const,
  list: (params?: GetMentorsParams) =>
    [...mentorKeys.lists(), params ?? {}] as const,
  locations: (params?: GetClassLocationsParams) =>
    ["classLocations", params ?? {}] as const,
  details: () => [...mentorKeys.all, "detail"] as const,
  detail: (id: number | string) =>
    [...mentorKeys.details(), String(id)] as const,
};

export function useMentors(
  params?: GetMentorsParams,
  options?: MentorQueryOptions<MentorsPagedResult>,
) {
  return useQuery({
    queryKey: mentorKeys.list(params),
    queryFn: () => mentorService.getMentors(params),
    ...options,
  });
}

export function useMentor(
  id: number | string,
  options?: MentorQueryOptions<Mentor>,
) {
  const numericId = Number(id);
  return useQuery({
    queryKey: mentorKeys.detail(id),
    queryFn: () => mentorService.getMentorById(numericId),
    enabled:
      Number.isInteger(numericId) &&
      numericId > 0 &&
      (options?.enabled ?? true),
    ...options,
  });
}

export function useClassLocations(
  params?: GetClassLocationsParams,
  options?: MentorQueryOptions<ClassLocationsPagedResult>,
) {
  return useQuery({
    queryKey: mentorKeys.locations(params),
    queryFn: () => classLocationService.getClassLocations(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useInfiniteClassLocations(
  params?: Omit<GetClassLocationsParams, "start" | "length">,
  pageSize = 4,
  options?: { enabled?: boolean },
) {
  return useInfiniteQuery({
    queryKey: [...mentorKeys.locations(params), "infinite", pageSize] as const,
    queryFn: ({ pageParam }) =>
      classLocationService.getClassLocations({
        ...params,
        start: pageParam,
        length: pageSize,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const items = lastPage.data?.items ?? [];
      if (items.length === 0) return undefined;
      const totalCount = lastPage.data?.totalCount ?? 0;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + (page.data?.items?.length ?? 0),
        0,
      );
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateMentor(
  options?: MentorMutationOptions<Mentor, MentorPayload>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => mentorService.createMentor(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: mentorKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateMentor(
  options?: MentorMutationOptions<
    Mentor,
    { id: number | string; payload: Partial<MentorPayload> }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) =>
      mentorService.updateMentor(Number(id), payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: mentorKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: mentorKeys.detail(args[1].id),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteMentor(
  options?: MentorMutationOptions<null, number | string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => mentorService.deleteMentor(Number(id)),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: mentorKeys.lists() });
      queryClient.removeQueries({ queryKey: mentorKeys.detail(args[1]) });
      options?.onSuccess?.(...args);
    },
  });
}

export function useToggleMentorStatus(
  options?: MentorMutationOptions<
    Mentor,
    { id: number | string; action: "enable" | "disable" }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }) =>
      mentorService.toggleMentorStatus(Number(id), action),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: mentorKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: mentorKeys.detail(args[1].id),
      });
      options?.onSuccess?.(...args);
    },
  });
}
