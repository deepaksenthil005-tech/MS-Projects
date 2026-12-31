"use client";

import { useSyncExternalStore } from "react";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  AUTH_SESSION_CHANGE_EVENT,
  getUserData,
  getUserRole,
} from "@/lib/utils/cookies";
import { useMentors } from "@/hooks/useMentors";
import {
  dashboardService,
  type AdminOverviewData,
  type StudentOverviewData,
  type SuperAdminOverviewData,
  type MentorOverviewData,
} from "@/services/dashboard";
import { ApiError } from "@/services/api";
import { ApiResponse } from "@/types/api";

export type DashboardQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export const dashboardKeys = {
  all: ["dashboard"] as const,
  adminOverview: () => [...dashboardKeys.all, "admin-overview"] as const,
  studentOverview: () => [...dashboardKeys.all, "student-overview"] as const,
  superadminOverview: () =>
    [...dashboardKeys.all, "superadmin-overview"] as const,
  mentorOverview: (params?: { date?: string; upcomingLimit?: number }) =>
    [...dashboardKeys.all, "mentor-overview", params ?? {}] as const,
};

export function useAdminOverview(
  options?: DashboardQueryOptions<AdminOverviewData>,
) {
  return useQuery({
    queryKey: dashboardKeys.adminOverview(),
    queryFn: () => dashboardService.getAdminOverview(),
    ...options,
  });
}

export function useStudentOverview(
  options?: DashboardQueryOptions<StudentOverviewData>,
) {
  return useQuery({
    queryKey: dashboardKeys.studentOverview(),
    queryFn: () => dashboardService.getStudentOverview(),
    ...options,
  });
}

export function useSuperAdminOverview(
  options?: DashboardQueryOptions<SuperAdminOverviewData>,
) {
  return useQuery({
    queryKey: dashboardKeys.superadminOverview(),
    queryFn: () => dashboardService.getSuperAdminOverview(),
    ...options,
  });
}

export function useMentorOverview(
  params?: { date?: string; upcomingLimit?: number },
  options?: DashboardQueryOptions<MentorOverviewData>,
) {
  return useQuery({
    queryKey: dashboardKeys.mentorOverview(params),
    queryFn: () => dashboardService.getMentorOverview(params),
    ...options,
  });
}

const subscribeToAuthSession = (onStoreChange: () => void) => {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(AUTH_SESSION_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(AUTH_SESSION_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
};

const getServerRole = () => "";
const getClientRoleKey = () =>
  (getUserRole() || getUserData()?.role || "")
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

/**
 * Resolves the numeric mentorId strictly when a Mentor user is logged in.
 * Admin, Superadmin, and Student logins never trigger or inject mentorId.
 */
export function useLoggedInMentorScope() {
  const roleKey = useSyncExternalStore(
    subscribeToAuthSession,
    getClientRoleKey,
    getServerRole,
  );
  const isMentor = roleKey === "mentor";
  const email = isMentor ? getUserData()?.email?.trim() : undefined;
  const {
    data: mentorsRes,
    isLoading,
    isError,
    refetch,
  } = useMentors(
    {
      start: 0,
      length: 10,
      search: email,
      isActive: true,
      sortCol: "email",
      sortDir: "asc",
    },
    {
      enabled: isMentor && Boolean(email),
      staleTime: 1000 * 60 * 5,
      retry: false,
    },
  );
  const mentorId = isMentor
    ? mentorsRes?.data?.items.find(
        (mentor) => mentor.email.trim().toLowerCase() === email?.toLowerCase(),
      )?.id
    : undefined;
  const mentorNotFound = isMentor && !isLoading && !mentorId;

  return {
    isMentor,
    mentorId,
    isResolvingMentorId: isMentor && Boolean(email) && isLoading && !mentorId,
    isMentorScopeError: isMentor && (isError || mentorNotFound),
    refetchMentorScope: refetch,
  };
}
