import { AxiosRequestConfig, AxiosError } from 'axios';
import { axiosInstance } from '../axios-client';
import { ApiResponse, ApiErrorResponse } from '@/types/api';

export class ApiError extends Error {
  statusCode: number;
  errorCode?: string | null;
  data: unknown;

  constructor(message: string, statusCode: number, errorCode?: string | null, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.data = data;
  }
}

/**
 * Handle Axios error and normalize to structured ApiError
 */
export const handleApiError = (error: unknown): never => {
  if (error instanceof ApiError) {
    throw error;
  }

  const axiosError = error as AxiosError<ApiErrorResponse>;
  const responseData = axiosError.response?.data;
  const status = axiosError.response?.status || 500;
  const message =
    responseData?.message ||
    axiosError.message ||
    'An unexpected error occurred. Please try again.';
  const errorCode = responseData?.errorCode || null;

  throw new ApiError(message, status, errorCode, responseData?.data ?? null);
};

/**
 * Core API request wrapper unwrapping response payload
 */
export async function apiRequest<T = unknown>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  try {
    const response = await axiosInstance.request<ApiResponse<T>>(config);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}

export const api = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ method: 'GET', url, ...config }),

  post: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ method: 'POST', url, data, ...config }),

  put: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ method: 'PUT', url, data, ...config }),

  patch: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ method: 'PATCH', url, data, ...config }),

  delete: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ method: 'DELETE', url, ...config }),
};

export * from '@/constants/endpoints';

export default api;
