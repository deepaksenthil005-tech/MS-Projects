import {
  useQuery,
  useMutation,
  UseQueryOptions,
  UseMutationOptions,
  QueryKey,
} from '@tanstack/react-query';
import { api, ApiError } from '@/services/api';
import { ApiResponse } from '@/types/api';
import { AxiosRequestConfig } from 'axios';

/**
 * Custom hook wrapping TanStack useQuery with axiosInstance
 */
export function useApiQuery<TData = unknown>(
  queryKey: QueryKey,
  url: string,
  config?: AxiosRequestConfig,
  options?: Omit<UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>, QueryKey>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ApiResponse<TData>, ApiError>({
    queryKey,
    queryFn: () => api.get<TData>(url, config),
    ...options,
  });
}

/**
 * Custom hook wrapping TanStack useMutation with axiosInstance
 */
export function useApiMutation<TData = unknown, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options?: UseMutationOptions<ApiResponse<TData>, ApiError, TVariables>
) {
  return useMutation<ApiResponse<TData>, ApiError, TVariables>({
    mutationFn,
    ...options,
  });
}
