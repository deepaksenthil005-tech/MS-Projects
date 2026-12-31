import type { PagedResult } from "./api";

export type AttendanceStatusName =
  | "Present"
  | "Late"
  | "Absent"
  | "Excused"
  | string;

export interface AttendanceStatusDto {
  id: number;
  name: AttendanceStatusName;
}

export interface ClassStudentAttendanceItemDto {
  studentId: string;
  studentName: string;
  studentEmail: string;
  attendanceId?: string | null;
  attendanceStatusId?: number | null;
  statusName?: AttendanceStatusName | null;
  remarks?: string | null;
  markedAt?: string | null;
  markedByMentorName?: string | null;
}

export interface ClassAttendanceSheetResponseDto {
  scheduledClassId: string;
  classTitle: string;
  classDate: string;
  startTime: string;
  endTime: string;
  classStatus: string;
  batchId: string;
  batchName: string;
  courseTitle: string;
  mentorId: number;
  mentorName?: string | null;
  totalStudents: number;
  markedCount: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  students: ClassStudentAttendanceItemDto[];
}

export interface StudentAttendanceEntryDto {
  studentId: string;
  attendanceStatusId: number;
  remarks?: string | null;
}

export interface MarkClassAttendanceRequestDto {
  entries: StudentAttendanceEntryDto[];
}

export interface UpdateStudentAttendanceRequestDto {
  attendanceStatusId: number;
  remarks?: string | null;
}

export interface BatchClassAttendanceSummaryDto {
  scheduledClassId: string;
  title: string;
  classDate: string;
  startTime: string;
  endTime: string;
  classStatus: string;
  mentorId: number;
  mentorName?: string | null;
  totalBatchStudents: number;
  markedCount: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  lastMarkedAt?: string | null;
}

export interface StudentBatchAttendanceSummaryDto {
  studentId: string;
  studentName: string;
  studentEmail: string;
  totalClassesMarked: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  attendancePercentage: number;
}

export interface StudentAttendanceRecordDto {
  attendanceId: string;
  tenantId: number;
  batchId: string;
  batchName: string;
  courseTitle: string;
  scheduledClassId: string;
  classTitle: string;
  classDate: string;
  startTime: string;
  endTime: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  attendanceStatusId: number;
  statusName: AttendanceStatusName;
  remarks?: string | null;
  markedByMentorName?: string | null;
  markedAt: string;
  updatedAt: string;
}

export interface GetClassAttendanceSheetParams {
  search?: string;
  tenantId?: number;
}

export interface GetBatchClassAttendanceParams {
  fromDate?: string;
  toDate?: string;
  start?: number;
  length?: number;
  tenantId?: number;
}

export interface GetBatchStudentAttendanceSummaryParams {
  search?: string;
  start?: number;
  length?: number;
  tenantId?: number;
}

export interface GetMyAttendanceParams {
  batchId?: string;
  fromDate?: string;
  toDate?: string;
  start?: number;
  length?: number;
  tenantId?: number;
}

export type BatchClassAttendancePagedResult =
  PagedResult<BatchClassAttendanceSummaryDto>;
export type StudentBatchAttendancePagedResult =
  PagedResult<StudentBatchAttendanceSummaryDto>;
export type StudentAttendanceRecordsPagedResult =
  PagedResult<StudentAttendanceRecordDto>;
