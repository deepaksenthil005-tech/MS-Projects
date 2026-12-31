"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { tenantService } from "@/services/tenants";
import { ApiError } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  CreateTenantPayload,
  GetTenantsParams,
  PublicTenantDto,
  TenantDto,
  TenantStatusAction,
  TenantsPagedResult,
  UpdateTenantPayload,
} from "@/types/tenant";

type QueryOptions = Omit<
  UseQueryOptions<
    ApiResponse<TenantsPagedResult>,
    ApiError,
    ApiResponse<TenantsPagedResult>
  >,
  "queryKey" | "queryFn"
>;

type TenantDetailQueryOptions = Omit<
  UseQueryOptions<ApiResponse<TenantDto>, ApiError, ApiResponse<TenantDto>>,
  "queryKey" | "queryFn"
>;

type PublicTenantQueryOptions = Omit<
  UseQueryOptions<
    ApiResponse<PublicTenantDto>,
    ApiError,
    ApiResponse<PublicTenantDto>
  >,
  "queryKey" | "queryFn"
>;

type MutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

const DEFAULT_PARAMS: GetTenantsParams = {
  start: 0,
  length: 10,
  sortCol: "createdDate",
  sortDir: "desc",
};

export const tenantKeys = {
  all: ["tenants"] as const,
  lists: () => [...tenantKeys.all, "list"] as const,
  list: (params: GetTenantsParams) => [...tenantKeys.lists(), params] as const,
  details: () => [...tenantKeys.all, "detail"] as const,
  detail: (id: number) => [...tenantKeys.details(), id] as const,
  publicBySlug: (slug: string) => [...tenantKeys.all, "public", slug] as const,
};

/** Fetch tenants using the signed-in user's Bearer token via axios interceptor. */
export function useTenants(
  params: GetTenantsParams = DEFAULT_PARAMS,
  options?: QueryOptions,
) {
  return useQuery({
    queryKey: tenantKeys.list(params),
    queryFn: () => tenantService.getTenants(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/** Fetches a single tenant by ID. */
export function useTenant(id: number, options?: TenantDetailQueryOptions) {
  return useQuery({
    queryKey: tenantKeys.detail(id),
    queryFn: () => tenantService.getTenantById(id),
    enabled: id > 0 && (options?.enabled ?? true),
    ...options,
  });
}

/** Fetches active public tenant details by URL slug. */
export function usePublicTenant(
  slug?: string,
  options?: PublicTenantQueryOptions,
) {
  const normalizedSlug = slug?.trim().toLowerCase() ?? "";
  return useQuery({
    queryKey: tenantKeys.publicBySlug(normalizedSlug),
    queryFn: () => tenantService.getPublicTenantBySlug(normalizedSlug),
    enabled: Boolean(normalizedSlug) && (options?.enabled ?? true),
    retry: false,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/** Creates a tenant and refreshes cached tenant lists. */
export function useCreateTenant(
  options?: MutationOptions<TenantDto, CreateTenantPayload>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tenantService.createTenant,
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}

/** Updates a tenant and refreshes its cached detail and lists. */
export function useUpdateTenant(
  options?: MutationOptions<
    TenantDto,
    { id: number; payload: UpdateTenantPayload }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => tenantService.updateTenant(id, payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: tenantKeys.detail(args[1].id),
      });
      options?.onSuccess?.(...args);
    },
  });
}

/** Deletes a tenant and refreshes cached tenant lists. */
export function useDeleteTenant(options?: MutationOptions<unknown, number>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tenantService.deleteTenant,
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() });
      queryClient.removeQueries({ queryKey: tenantKeys.detail(args[1]) });
      options?.onSuccess?.(...args);
    },
  });
}

/** Toggles a tenant's active status and refreshes cached tenant data. */
export function useToggleTenantStatus(
  options?: MutationOptions<
    TenantDto,
    { id: number; action: TenantStatusAction }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }) =>
      tenantService.toggleTenantStatus(id, action),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: tenantKeys.detail(args[1].id),
      });
      options?.onSuccess?.(...args);
    },
  });
}
