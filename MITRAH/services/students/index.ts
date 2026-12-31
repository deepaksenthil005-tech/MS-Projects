import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";
import {
  Student,
  StudentApprovalStatusDto,
  StudentsPagedResult,
  GetStudentsParams,
  CreateStudentPayload,
  RejectStudentPayload,
  StudentEnrolledCoursesPagedResult,
} from "@/types/student";

/**
 * Retrieves paginated list of students with optional filtering, pagination, search, and sorting.
 */
export async function getStudents(
  params?: GetStudentsParams,
): Promise<ApiResponse<StudentsPagedResult>> {
  return api.get<StudentsPagedResult>(ApiEndpoints.Student.getStudents.url, {
    params,
  });
}

/**
 * Retrieves student approval statuses for filtering.
 * GET /api/v1/Student/approval-statuses
 */
export async function getApprovalStatuses(): Promise<
  ApiResponse<StudentApprovalStatusDto[]>
> {
  return api.get<StudentApprovalStatusDto[]>(
    ApiEndpoints.Student.getApprovalStatuses.url,
  );
}

/**
 * Retrieves student details by ID.
 */
export async function getStudentById(
  id: string,
): Promise<ApiResponse<Student>> {
  return api.get<Student>(ApiEndpoints.Student.getStudentById(id));
}

/**
 * Creates a new student account (Admin only).
 */
export async function createStudent(
  payload: CreateStudentPayload,
): Promise<ApiResponse<Student>> {
  const { tenantId, ...body } = payload;
  return api.post<Student>(ApiEndpoints.Student.createStudent.url, body, {
    params:
      tenantId !== undefined && tenantId !== null ? { tenantId } : undefined,
  });
}

/**
 * Approves a student login account (Admin only).
 */
export async function approveStudent(
  id: string,
): Promise<ApiResponse<Student>> {
  return api.post<Student>(ApiEndpoints.Student.approveStudent(id));
}

/**
 * Rejects a student login account (Admin only).
 */
export async function rejectStudent(
  id: string,
  payload?: RejectStudentPayload,
): Promise<ApiResponse<Student>> {
  return api.post<Student>(ApiEndpoints.Student.rejectStudent(id), payload);
}

/**
 * Retrieves courses for a specific student.
 * GET /api/v1/Enrolment/students?start=&length=&studentId=
 */
export async function getStudentEnrolledCourses(
  id: string,
  params?: { start?: number; length?: number; search?: string },
): Promise<ApiResponse<StudentEnrolledCoursesPagedResult>> {
  return api.get<StudentEnrolledCoursesPagedResult>(
    ApiEndpoints.Enrolment.getStudentEnrolments.url,
    {
      params: {
        studentId: id,
        start: params?.start ?? 0,
        length: params?.length ?? 10,
        search: params?.search,
      },
    },
  );
}

/**
 * Toggles student account status (enable/disable).
 * PUT /api/v1/Student/toggle-status/{id}?action=enable|disable
 */
export async function toggleStudentStatus(
  id: string,
  action: "enable" | "disable",
): Promise<ApiResponse<Student>> {
  return api.put<Student>(
    `${ApiEndpoints.Student.toggleStatus(id)}?action=${action}`,
  );
}

export const studentService = {
  getStudents,
  getApprovalStatuses,
  getStudentById,
  createStudent,
  approveStudent,
  rejectStudent,
  toggleStudentStatus,
  getStudentEnrolledCourses,
};

export default studentService;
