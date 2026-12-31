'use client';

import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { studentService } from '@/services/students';
import { ApiError } from '@/services/api';
import { ApiResponse } from '@/types/api';
import {
  Student,
  StudentApprovalStatusDto,
  StudentsPagedResult,
  GetStudentsParams,
  CreateStudentPayload,
  RejectStudentPayload,
  StudentEnrolledCoursesPagedResult,
} from '@/types/student';

/**
 * Common option type aliases to keep hook signatures clean
 */
export type QueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  'queryKey' | 'queryFn'
>;

export type MutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

/**
 * Standard query key factory for student cache management
 */
export const studentKeys = {
  all: ['students'] as const,
  lists: () => [...studentKeys.all, 'list'] as const,
  list: (params?: GetStudentsParams) => [...studentKeys.lists(), params ?? {}] as const,
  statuses: () => [...studentKeys.all, 'statuses'] as const,
  details: () => [...studentKeys.all, 'detail'] as const,
  detail: (id: string) => [...studentKeys.details(), id] as const,
  enrolledCourses: (id: string, params?: { start?: number; length?: number; search?: string }) =>
    [...studentKeys.all, 'courses', id, params ?? {}] as const,
};

/**
 * Hook to retrieve paginated and filtered list of students
 * GET /api/v1/Student?status=...&statusId=...&start=...&length=...&search=...&sortCol=...&sortDir=...
 */
export function useStudents(
  params?: GetStudentsParams,
  options?: QueryOptions<StudentsPagedResult>
) {
  return useQuery({
    queryKey: studentKeys.list(params),
    queryFn: () => studentService.getStudents(params),
    ...options,
  });
}

/** Fetches students with infinite scroll pagination for dropdowns. */
export function useInfiniteStudents(
  params?: Omit<GetStudentsParams, 'start' | 'length'>,
  pageSize = 15,
  options?: { enabled?: boolean }
) {
  return useInfiniteQuery({
    queryKey: [...studentKeys.lists(), 'infinite', params ?? {}, pageSize],
    queryFn: ({ pageParam = 0 }) =>
      studentService.getStudents({
        ...(params ?? {}),
        start: pageParam as number,
        length: pageSize,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalCount = lastPage?.data?.totalCount ?? 0;
      const loadedCount = allPages.reduce(
        (acc, p) => acc + (p?.data?.items?.length ?? 0),
        0
      );
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    ...options,
  });
}

/**
 * Hook to retrieve student approval statuses for filtering.
 * GET /api/v1/Student/approval-statuses
 */
export function useApprovalStatuses(
  options?: QueryOptions<StudentApprovalStatusDto[]>
) {
  return useQuery({
    queryKey: studentKeys.statuses(),
    queryFn: () => studentService.getApprovalStatuses(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to retrieve student details by ID
 * GET /api/v1/Student/{id}
 */
export function useStudent(
  id: string,
  options?: QueryOptions<Student>
) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: () => studentService.getStudentById(id),
    enabled: Boolean(id) && (options?.enabled ?? true),
    ...options,
  });
}

/**
 * Hook to retrieve courses for a specific student
 * GET /api/v1/Enrolment/students?start=&length=&studentId=
 */
export function useStudentEnrolledCourses(
  studentId: string,
  params?: { start?: number; length?: number; search?: string },
  options?: QueryOptions<StudentEnrolledCoursesPagedResult>
) {
  return useQuery({
    queryKey: studentKeys.enrolledCourses(studentId, params),
    queryFn: () => studentService.getStudentEnrolledCourses(studentId, params),
    enabled: Boolean(studentId) && (options?.enabled ?? true),
    ...options,
  });
}

/**
 * Hook to create a new student
 * POST /api/v1/Student
 */
export function useCreateStudent(
  options?: MutationOptions<Student, CreateStudentPayload>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStudentPayload) => studentService.createStudent(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to approve a student registration
 * POST /api/v1/Student/approve/{id}
 */
export function useApproveStudent(
  options?: MutationOptions<Student, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => studentService.approveStudent(id),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(args[1]) });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to reject a student registration
 * POST /api/v1/Student/reject/{id}
 */
export function useRejectStudent(
  options?: MutationOptions<Student, { id: string; payload?: RejectStudentPayload }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: RejectStudentPayload }) =>
      studentService.rejectStudent(id, payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(args[1].id) });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to enable or disable a student account
 * PUT /api/v1/Student/toggle-status/{id}?action=enable|disable
 */
export function useToggleStudentStatus(
  options?: MutationOptions<Student, { id: string; action: 'enable' | 'disable' }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'enable' | 'disable' }) =>
      studentService.toggleStudentStatus(id, action),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(args[1].id) });
      options?.onSuccess?.(...args);
    },
  });
}
