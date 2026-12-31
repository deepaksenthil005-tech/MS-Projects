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
import type { ApiResponse } from "@/types/api";
import type {
  ClassLocation,
  ClassLocationPayload,
  ClassLocationsPagedResult,
  GetClassLocationsParams,
  PublicClassLocation,
} from "@/types/classLocation";

export type ClassLocationQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type ClassLocationMutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const classLocationKeys = {
  all: ["class-locations"] as const,
  publicList: (tenantId?: number) =>
    [...classLocationKeys.all, "public", tenantId ?? null] as const,
  lists: () => [...classLocationKeys.all, "list"] as const,
  list: (params?: GetClassLocationsParams) =>
    [...classLocationKeys.lists(), params ?? {}] as const,
  details: () => [...classLocationKeys.all, "detail"] as const,
  detail: (id: number, tenantId?: number) =>
    [...classLocationKeys.details(), id, tenantId ?? null] as const,
};

/** Fetches active public class locations for registration dropdowns. */
export function usePublicClassLocations(
  tenantId?: number,
  options?: ClassLocationQueryOptions<PublicClassLocation[]>,
) {
  return useQuery({
    queryKey: classLocationKeys.publicList(tenantId),
    queryFn: () => classLocationService.getPublicClassLocations(tenantId),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/** Fetches paginated class locations with search, sorting, and status filters. */
export function useClassLocations(
  params?: GetClassLocationsParams,
  options?: ClassLocationQueryOptions<ClassLocationsPagedResult>,
) {
  return useQuery({
    queryKey: classLocationKeys.list(params),
    queryFn: () => classLocationService.getClassLocations(params),
    ...options,
  });
}

/** Fetches class locations with infinite scroll pagination for dropdowns. */
export function useInfiniteClassLocations(
  params?: Omit<GetClassLocationsParams, "start">,
  pageSize = 15,
  options?: { enabled?: boolean },
) {
  return useInfiniteQuery({
    queryKey: [...classLocationKeys.lists(), "infinite", params ?? {}],
    queryFn: ({ pageParam = 0 }) =>
      classLocationService.getClassLocations({
        ...params,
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
    ...options,
  });
}

/** Fetches a single class location by ID. */
export function useClassLocation(
  id: number,
  tenantId?: number,
  options?: ClassLocationQueryOptions<ClassLocation>,
) {
  return useQuery({
    queryKey: classLocationKeys.detail(id, tenantId),
    queryFn: () => classLocationService.getClassLocationById(id, tenantId),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

/** Creates a class location and refreshes cached location lists. */
export function useCreateClassLocation(
  options?: ClassLocationMutationOptions<
    ClassLocation,
    { payload: ClassLocationPayload; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payload, tenantId }) =>
      classLocationService.createClassLocation(payload, tenantId),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: classLocationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["locations"] });
      options?.onSuccess?.(...args);
    },
  });
}

/** Updates a class location and invalidates cached lists and details. */
export function useUpdateClassLocation(
  options?: ClassLocationMutationOptions<
    ClassLocation,
    { id: number; payload: ClassLocationPayload; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload, tenantId }) =>
      classLocationService.updateClassLocation(id, payload, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { id } = args[1];
      queryClient.invalidateQueries({ queryKey: classLocationKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: [...classLocationKeys.details(), id],
      });
      queryClient.invalidateQueries({ queryKey: ["locations"] });
      options?.onSuccess?.(...args);
    },
  });
}

/** Deletes a class location and clears cached lists and details. */
export function useDeleteClassLocation(
  options?: ClassLocationMutationOptions<
    null,
    { id: number; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, tenantId }) =>
      classLocationService.deleteClassLocation(id, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { id } = args[1];
      queryClient.invalidateQueries({ queryKey: classLocationKeys.lists() });
      queryClient.removeQueries({
        queryKey: [...classLocationKeys.details(), id],
      });
      queryClient.invalidateQueries({ queryKey: ["locations"] });
      options?.onSuccess?.(...args);
    },
  });
}

/** Toggles a class location's active status and refreshes cached lists. */
export function useToggleClassLocationStatus(
  options?: ClassLocationMutationOptions<
    ClassLocation,
    { id: number; action: "enable" | "disable"; tenantId?: number }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action, tenantId }) =>
      classLocationService.toggleClassLocationStatus(id, action, tenantId),
    ...options,
    onSuccess: (...args) => {
      const { id } = args[1];
      queryClient.invalidateQueries({ queryKey: classLocationKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: [...classLocationKeys.details(), id],
      });
      queryClient.invalidateQueries({ queryKey: ["locations"] });
      options?.onSuccess?.(...args);
    },
  });
}
