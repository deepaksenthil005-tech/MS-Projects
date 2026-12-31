import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";

/* ── Response shape mirrors GET /api/v1/Dashboard/student/overview ── */

export interface StudentStatistics {
  enrolledCourses: number;
  pendingCourses: number;
  availableMaterials: number;
}

export interface StudentInProgressCourse {
  courseId: string;
  title: string;
  description: string;
}

export interface StudentRecommendedCourse {
  courseId: string;
  title: string;
  description: string;
}

export interface StudentRecentMaterial {
  materialId: string;
  title: string;
  fileSize: string;
  uploadedAt: string;
}

export interface StudentOverviewData {
  studentName: string;
  statistics: StudentStatistics;
  inProgressCourses: StudentInProgressCourse[];
  recommendedCourses: StudentRecommendedCourse[];
  recentMaterials: StudentRecentMaterial[];
}

/**
 * Fetches the student dashboard overview.
 * GET /api/v1/Dashboard/student/overview
 */
export async function getStudentOverview(): Promise<
  ApiResponse<StudentOverviewData>
> {
  return api.get<StudentOverviewData>(
    ApiEndpoints.Dashboard.studentOverview.url,
  );
}

/* ── Response shape mirrors GET /api/v1/Dashboard/admin/overview ── */

export interface EnrollmentOverviewItem {
  month: string;
  value: number;
}

export interface PendingRequest {
  userId: string;
  initials: string;
  name: string;
  email: string;
  date: string;
}

export interface PopularCourse {
  courseId: string;
  name: string;
  students: number;
}

export interface AdminOverviewData {
  totalStudents: number;
  pendingApprovals: number;
  activeCourses: number;
  totalEnrollments: number;
  enrollmentOverview: EnrollmentOverviewItem[];
  pendingRequests: PendingRequest[];
  popularCourses: PopularCourse[];
}

/**
 * Fetches the admin dashboard overview stats.
 * GET /api/v1/Dashboard/admin/overview
 */
export async function getAdminOverview(): Promise<
  ApiResponse<AdminOverviewData>
> {
  return api.get<AdminOverviewData>(ApiEndpoints.Dashboard.adminOverview.url);
}

/* ── Response shape mirrors GET /api/v1/Dashboard/superadmin/overview ── */

export interface AcademyStatusDistributionItem {
  status: string;
  count: number;
}

export interface MonthlyGrowthItem {
  month: string;
  value: number;
}

export interface RecentAcademyRegistration {
  tenantId: number;
  tenantName: string;
  initials: string;
  primaryContactName: string;
  primaryContactEmail: string;
  city: string;
  state: string;
  country: string;
  status: string;
  createdDate: string;
}

export interface SuperAdminOverviewData {
  totalAcademies: number;
  totalStudents: number;
  totalMentors: number;
  totalAdmins: number;
  totalCourses: number;
  academyStatusDistribution: AcademyStatusDistributionItem[];
  academyRegistrationGrowth: MonthlyGrowthItem[];
  userGrowth: MonthlyGrowthItem[];
  recentAcademyRegistrations: RecentAcademyRegistration[];
}

export interface MentorOverviewStatistics {
  totalAssignedCourses: number;
  totalAssignedBatches: number;
  totalAssignedStudents: number;
  upcomingClassesCount: number;
  completedClassesCount: number;
}

export interface MentorAssignedCourse {
  courseId: string;
  courseCode: string;
  title: string;
  description: string | null;
  status: string;
  batchCount: number;
  studentCount: number;
  materialsCount: number;
  upcomingClassesCount: number;
  completedClassesCount: number;
}

export interface MentorAssignedBatch {
  batchId: string;
  batchCode: string;
  batchName: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  locationId: number | null;
  locationCode: string | null;
  locationName: string | null;
  mode: string;
  batchStatusId: number;
  status: string;
  startDate: string;
  endDate: string | null;
  hasSeatingAllocation: boolean;
  totalSeats: number | null;
  studentCount: number;
  upcomingClassesCount: number;
  completedClassesCount: number;
}

export interface MentorOverviewData {
  mentorId?: number;
  mentorCode?: string;
  mentorName?: string;
  email?: string;
  designation?: string | null;
  specialization?: string | null;
  locationId?: number | null;
  locationCode?: string | null;
  locationName?: string | null;
  date?: string;
  statistics: MentorOverviewStatistics;
  todaysClasses: import("@/types/scheduleClass").ScheduledClass[];
  upcomingClasses: import("@/types/scheduleClass").ScheduledClass[];
  assignedCourses: MentorAssignedCourse[];
  assignedBatches: MentorAssignedBatch[];
}

/** Fetches mentor-scoped dashboard data, classes, courses, and batches. */
export async function getMentorOverview(params?: {
  date?: string;
  upcomingLimit?: number;
}): Promise<ApiResponse<MentorOverviewData>> {
  return api.get<MentorOverviewData>(
    ApiEndpoints.Dashboard.mentorOverview.url,
    {
      params,
    },
  );
}

/**
 * Fetches the superadmin dashboard overview stats.
 * GET /api/v1/Dashboard/superadmin/overview
 */
export async function getSuperAdminOverview(): Promise<
  ApiResponse<SuperAdminOverviewData>
> {
  return api.get<SuperAdminOverviewData>(
    ApiEndpoints.Dashboard.superadminOverview.url,
  );
}

export const dashboardService = {
  getAdminOverview,
  getStudentOverview,
  getSuperAdminOverview,
  getMentorOverview,
};

export default dashboardService;
