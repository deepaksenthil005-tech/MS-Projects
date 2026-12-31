"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { ApiError } from "@/services/api";
import { attendanceService } from "@/services/attendance";
import type { ApiResponse } from "@/types/api";
import type {
  AttendanceStatusDto,
  BatchClassAttendancePagedResult,
  ClassAttendanceSheetResponseDto,
  GetBatchClassAttendanceParams,
  GetBatchStudentAttendanceSummaryParams,
  GetClassAttendanceSheetParams,
  GetMyAttendanceParams,
  MarkClassAttendanceRequestDto,
  StudentAttendanceRecordDto,
  StudentAttendanceRecordsPagedResult,
  StudentBatchAttendancePagedResult,
  UpdateStudentAttendanceRequestDto,
} from "@/types/attendance";

export type AttendanceQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export const attendanceKeys = {
  all: ["attendance"] as const,
  statuses: () => [...attendanceKeys.all, "statuses"] as const,
  sheets: () => [...attendanceKeys.all, "sheet"] as const,
  sheet: (scheduledClassId: string, params?: GetClassAttendanceSheetParams) =>
    [...attendanceKeys.sheets(), scheduledClassId, params ?? {}] as const,
  batchClassesRoot: (batchId: string) =>
    [...attendanceKeys.all, "batchClasses", batchId] as const,
  batchClasses: (batchId: string, params?: GetBatchClassAttendanceParams) =>
    [...attendanceKeys.batchClassesRoot(batchId), params ?? {}] as const,
  batchSummaryRoot: (batchId: string) =>
    [...attendanceKeys.all, "batchSummary", batchId] as const,
  batchSummary: (
    batchId: string,
    params?: GetBatchStudentAttendanceSummaryParams,
  ) => [...attendanceKeys.batchSummaryRoot(batchId), params ?? {}] as const,
  myHistory: (params?: GetMyAttendanceParams) =>
    [...attendanceKeys.all, "me", params ?? {}] as const,
};

export function useAttendanceStatuses(
  options?: AttendanceQueryOptions<AttendanceStatusDto[]>,
) {
  return useQuery({
    queryKey: attendanceKeys.statuses(),
    queryFn: () => attendanceService.getAttendanceStatuses(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useClassAttendanceSheet(
  scheduledClassId: string,
  params?: GetClassAttendanceSheetParams,
  options?: AttendanceQueryOptions<ClassAttendanceSheetResponseDto>,
) {
  return useQuery({
    queryKey: attendanceKeys.sheet(scheduledClassId, params),
    queryFn: () =>
      attendanceService.getClassAttendanceSheet(scheduledClassId, params),
    enabled: Boolean(scheduledClassId) && (options?.enabled ?? true),
    ...options,
  });
}

export function useBatchClassAttendanceHistory(
  batchId: string,
  params?: GetBatchClassAttendanceParams,
  options?: AttendanceQueryOptions<BatchClassAttendancePagedResult>,
) {
  return useQuery({
    queryKey: attendanceKeys.batchClasses(batchId, params),
    queryFn: () =>
      attendanceService.getBatchClassAttendanceHistory(batchId, params),
    enabled: Boolean(batchId) && (options?.enabled ?? true),
    ...options,
  });
}

export function useBatchStudentAttendanceSummary(
  batchId: string,
  params?: GetBatchStudentAttendanceSummaryParams,
  options?: AttendanceQueryOptions<StudentBatchAttendancePagedResult>,
) {
  return useQuery({
    queryKey: attendanceKeys.batchSummary(batchId, params),
    queryFn: () =>
      attendanceService.getBatchStudentAttendanceSummary(batchId, params),
    enabled: Boolean(batchId) && (options?.enabled ?? true),
    ...options,
  });
}

export function useMyAttendance(
  params?: GetMyAttendanceParams,
  options?: AttendanceQueryOptions<StudentAttendanceRecordsPagedResult>,
) {
  return useQuery({
    queryKey: attendanceKeys.myHistory(params),
    queryFn: () => attendanceService.getMyAttendance(params),
    ...options,
  });
}

export function useMarkClassAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      scheduledClassId,
      payload,
      tenantId,
    }: {
      scheduledClassId: string;
      payload: MarkClassAttendanceRequestDto;
      tenantId?: number;
    }) =>
      attendanceService.markClassAttendance(scheduledClassId, payload, tenantId),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      queryClient.invalidateQueries({
        queryKey: attendanceKeys.sheet(variables.scheduledClassId),
      });
    },
  });
}

export function useUpdateAttendanceRecord() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<StudentAttendanceRecordDto>,
    ApiError,
    {
      attendanceId: string;
      payload: UpdateStudentAttendanceRequestDto;
      tenantId?: number;
    }
  >({
    mutationFn: ({ attendanceId, payload, tenantId }) =>
      attendanceService.updateAttendanceRecord(attendanceId, payload, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}
