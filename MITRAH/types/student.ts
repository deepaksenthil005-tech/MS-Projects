import { PagedResult } from "./api";

export type StudentApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | string;

export interface Student {
  userId: string;
  fullName: string;
  email: string;
  roleId: number;
  roleName: string;
  loginApprovalStatusId: number;
  approvalStatus: StudentApprovalStatus;
  loginReviewedAt?: string | null;
  loginReviewedBy?: string | null;
  loginReviewedByName?: string | null;
  loginRejectionReason?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profileImage?: string | null;
  phoneNumber?: string | null;
  isWhatsAppNumber?: boolean | null;
  dateOfBirth?: string | null;
  address?: string | null;
  gender?: string | null;
  qualification?: string | null;
  isSelfRegistered: boolean;
  locationId?: number | null;
  locationCode?: string | null;
  locationName?: string | null;
  tenantId?: number | null;
  tenantName?: string | null;
}

/**
 * Status DTO returned by GET /api/v1/Student/approval-statuses.
 */
export interface StudentApprovalStatusDto {
  loginApprovalStatusId?: number;
  approvalStatusId?: number;
  id?: number;
  statusName?: string;
  name?: string;
}

export interface GetStudentsParams {
  status?: string;
  statusId?: number;
  isActive?: boolean;
  locationId?: number;
  start?: number;
  length?: number;
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  tenantId?: number;
}

export interface CreateStudentPayload {
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  countryId?: number | null;
  isWhatsAppNumber?: boolean | null;
  dateOfBirth?: string | null;
  address?: string | null;
  gender?: string | null;
  qualification?: string | null;
  locationId?: number | null;
  tenantId?: number | null;
}

export interface RejectStudentPayload {
  reason?: string;
}

export interface StudentEnrolledCourse {
  enrolmentId: string;
  studentId?: string;
  studentName?: string | null;
  studentEmail?: string | null;
  courseId: string;
  courseTitle: string;
  courseDescription?: string | null;
  courseStatusId?: number;
  courseStatus?: string;
  enrolmentStatusId?: number;
  enrolmentStatus?: string;
  status?: string;
  enrolledAt?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  approvedByName?: string | null;
  requestedAt?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  reviewedByName?: string | null;
  rejectionReason?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type StudentEnrolledCoursesPagedResult =
  PagedResult<StudentEnrolledCourse>;

export type StudentsPagedResult = PagedResult<Student>;
