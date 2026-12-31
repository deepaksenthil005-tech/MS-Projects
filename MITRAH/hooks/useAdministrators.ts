"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { ApiResponse } from "@/types/api";
import { ApiError } from "@/services/api";
import { administratorService } from "@/services/administrators";
import type {
  Administrator,
  AdministratorsPagedResult,
  CreateAdministratorPayload,
  GetAdministratorsParams,
} from "@/types/administrator";

export type QueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type MutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const administratorKeys = {
  all: ["administrators"] as const,
  lists: () => [...administratorKeys.all, "list"] as const,
  list: (params?: GetAdministratorsParams) =>
    [...administratorKeys.lists(), params ?? {}] as const,
};

export function useAdministrators(
  params?: GetAdministratorsParams,
  options?: QueryOptions<AdministratorsPagedResult>,
) {
  return useQuery({
    queryKey: administratorKeys.list(params),
    queryFn: () => administratorService.getAdministrators(params),
    ...options,
  });
}

export function useCreateAdministrator(
  options?: MutationOptions<Administrator, CreateAdministratorPayload>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAdministratorPayload) =>
      administratorService.createAdministrator(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: administratorKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}
