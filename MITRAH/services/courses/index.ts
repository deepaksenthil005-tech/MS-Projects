import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";
import {
  CourseResponseDto,
  CourseStatusDto,
  CoursesPagedResult,
  GetCoursesParams,
  CreateCourseRequestDto,
  UpdateCourseRequestDto,
} from "@/types/course";

/**
 * Retrieves a paginated, searchable, sortable list of courses.
 * GET /api/v1/Course?start=&length=&search=&sortCol=&sortDir=&status=&statusId=
 */
export async function getCourses(
  params?: GetCoursesParams,
): Promise<ApiResponse<CoursesPagedResult>> {
  return api.get<CoursesPagedResult>(ApiEndpoints.Course.getCourses.url, {
    params,
  });
}

/**
 * Retrieves course statuses for filtering.
 * GET /api/v1/Course/course-statuses
 */
export async function getCourseStatuses(): Promise<
  ApiResponse<CourseStatusDto[]>
> {
  return api.get<CourseStatusDto[]>(ApiEndpoints.Course.getCourseStatuses.url);
}

/**
 * Retrieves course details by ID.
 * GET /api/v1/Course/{id}
 */
export async function getCourseById(
  id: string,
): Promise<ApiResponse<CourseResponseDto>> {
  return api.get<CourseResponseDto>(ApiEndpoints.Course.getCourseById(id));
}

/**
 * Creates a new course in Draft status (Admin only).
 * POST /api/v1/Course
 */
export async function createCourse(
  payload: CreateCourseRequestDto,
): Promise<ApiResponse<CourseResponseDto>> {
  const { tenantId, ...body } = payload;
  return api.post<CourseResponseDto>(
    ApiEndpoints.Course.createCourse.url,
    body,
    {
      params:
        tenantId !== undefined && tenantId !== null ? { tenantId } : undefined,
    },
  );
}

/**
 * Updates an existing course (Admin only).
 * PUT /api/v1/Course/{id}
 */
export async function updateCourse(
  id: string,
  payload: UpdateCourseRequestDto,
): Promise<ApiResponse<CourseResponseDto>> {
  return api.put<CourseResponseDto>(
    ApiEndpoints.Course.updateCourse(id),
    payload,
  );
}

/**
 * Publishes a course (Admin only).
 * POST /api/v1/Course/publish/{id}
 */
export async function publishCourse(
  id: string,
): Promise<ApiResponse<CourseResponseDto>> {
  return api.post<CourseResponseDto>(ApiEndpoints.Course.publishCourse(id));
}

/**
 * Archives a course (Admin only).
 * POST /api/v1/Course/archive/{id}
 */
export async function archiveCourse(
  id: string,
): Promise<ApiResponse<CourseResponseDto>> {
  return api.post<CourseResponseDto>(ApiEndpoints.Course.archiveCourse(id));
}

export const courseService = {
  getCourses,
  getCourseStatuses,
  getCourseById,
  createCourse,
  updateCourse,
  publishCourse,
  archiveCourse,
};

export default courseService;
