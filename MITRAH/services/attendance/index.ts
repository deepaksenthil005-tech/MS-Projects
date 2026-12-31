import { api, ApiEndpoints } from "@/services/api";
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

/**
 * Retrieves all available student attendance statuses.
 * GET /api/v1/Attendance/statuses
 */
export function getAttendanceStatuses(): Promise<
  ApiResponse<AttendanceStatusDto[]>
> {
  return api.get<AttendanceStatusDto[]>(
    ApiEndpoints.Attendance.getStatuses.url,
  );
}

/**
 * Retrieves the active batch student roster and attendance records for a scheduled class.
 * GET /api/v1/Attendance/scheduled-classes/{scheduledClassId}
 */
export function getClassAttendanceSheet(
  scheduledClassId: string,
  params?: GetClassAttendanceSheetParams,
): Promise<ApiResponse<ClassAttendanceSheetResponseDto>> {
  const url = ApiEndpoints.Attendance.getClassSheet
    .withParams(scheduledClassId)
    .withQuery({
      search: params?.search,
      tenantId: params?.tenantId,
    });
  return api.get<ClassAttendanceSheetResponseDto>(url);
}

/**
 * Marks or updates attendance in bulk for a scheduled class.
 * POST /api/v1/Attendance/scheduled-classes/{scheduledClassId}
 */
export function markClassAttendance(
  scheduledClassId: string,
  payload: MarkClassAttendanceRequestDto,
  tenantId?: number,
): Promise<ApiResponse<ClassAttendanceSheetResponseDto>> {
  const url = ApiEndpoints.Attendance.markClassAttendance
    .withParams(scheduledClassId)
    .withQuery({ tenantId });
  return api.post<ClassAttendanceSheetResponseDto>(url, payload);
}

/**
 * Updates an individual student attendance record by ID.
 * PATCH /api/v1/Attendance/{attendanceId}
 */
export function updateAttendanceRecord(
  attendanceId: string,
  payload: UpdateStudentAttendanceRequestDto,
  tenantId?: number,
): Promise<ApiResponse<StudentAttendanceRecordDto>> {
  const url = ApiEndpoints.Attendance.updateRecord
    .withParams(attendanceId)
    .withQuery({ tenantId });
  return api.patch<StudentAttendanceRecordDto>(url, payload);
}

/**
 * Retrieves scheduled class-wise attendance history and counts for a batch.
 * GET /api/v1/Attendance/batch/{batchId}/classes
 */
export function getBatchClassAttendanceHistory(
  batchId: string,
  params?: GetBatchClassAttendanceParams,
): Promise<ApiResponse<BatchClassAttendancePagedResult>> {
  const url = ApiEndpoints.Attendance.getBatchClasses
    .withParams(batchId)
    .withQuery({
      fromDate: params?.fromDate,
      toDate: params?.toDate,
      start: params?.start,
      length: params?.length,
      tenantId: params?.tenantId,
    });
  return api.get<BatchClassAttendancePagedResult>(url);
}

/**
 * Retrieves student-wise attendance totals and percentages for a batch.
 * GET /api/v1/Attendance/batch/{batchId}/summary
 */
export function getBatchStudentAttendanceSummary(
  batchId: string,
  params?: GetBatchStudentAttendanceSummaryParams,
): Promise<ApiResponse<StudentBatchAttendancePagedResult>> {
  const url = ApiEndpoints.Attendance.getBatchSummary
    .withParams(batchId)
    .withQuery({
      search: params?.search,
      start: params?.start,
      length: params?.length,
      tenantId: params?.tenantId,
    });
  return api.get<StudentBatchAttendancePagedResult>(url);
}

/**
 * Retrieves attendance history for the authenticated student.
 * GET /api/v1/Attendance/me
 */
export function getMyAttendance(
  params?: GetMyAttendanceParams,
): Promise<ApiResponse<StudentAttendanceRecordsPagedResult>> {
  const url = ApiEndpoints.Attendance.getMyAttendance.withQuery({
    batchId: params?.batchId,
    fromDate: params?.fromDate,
    toDate: params?.toDate,
    start: params?.start,
    length: params?.length,
    tenantId: params?.tenantId,
  });
  return api.get<StudentAttendanceRecordsPagedResult>(url);
}

export const attendanceService = {
  getAttendanceStatuses,
  getClassAttendanceSheet,
  markClassAttendance,
  updateAttendanceRecord,
  getBatchClassAttendanceHistory,
  getBatchStudentAttendanceSummary,
  getMyAttendance,
};

export default attendanceService;
