/**
 * Utility functions and types to determine and represent a student's
 * enrollment status for a course, handling API fields defensively.
 */

export type EnrollmentState =
  | "not_enrolled"
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";

export interface CourseEnrollmentSource {
  isEnrolled?: boolean | null;
  enrollmentStatus?: string | null;
}

export interface EnrollmentInfo {
  state: EnrollmentState;
  isEnrolled: boolean;
  canEnroll: boolean;
  badgeLabel: string;
  cardActionLabel: string;
  modalActionLabel: string;
}

const RECOGNIZED_STATUSES: Record<string, EnrollmentState> = {
  pending: "pending",
  approved: "approved",
  rejected: "rejected",
  cancelled: "cancelled",
  canceled: "cancelled",
  completed: "completed",
};

/**
 * Determines the normalized enrollment state for a course.
 *
 * Defensive handling rules:
 * 1. If `enrollmentStatus` contains a recognized non-null status (e.g. "Pending", "Approved",
 *    "Rejected", "Cancelled", "Completed"), prefer `enrollmentStatus` to determine the specific state.
 * 2. If `isEnrolled === true` without a specific recognized status, treat as enrolled ("approved").
 * 3. Otherwise, treat as not enrolled ("not_enrolled").
 */
export function getEnrollmentState(
  course?: CourseEnrollmentSource | null
): EnrollmentState {
  if (!course) return "not_enrolled";

  // Check enrollmentStatus first (prefer enrollmentStatus to determine specific state)
  const rawStatus =
    typeof course.enrollmentStatus === "string"
      ? course.enrollmentStatus.trim().toLowerCase()
      : "";

  const recognizedState = rawStatus ? RECOGNIZED_STATUSES[rawStatus] : undefined;

  if (recognizedState) {
    return recognizedState;
  }

  // Fallback: If isEnrolled is true but no recognized status was supplied
  if (course.isEnrolled === true) {
    return "approved";
  }

  return "not_enrolled";
}

/**
 * Returns comprehensive enrollment UI metadata for a course.
 */
export function getEnrollmentInfo(
  course?: CourseEnrollmentSource | null
): EnrollmentInfo {
  const state = getEnrollmentState(course);

  switch (state) {
    case "pending":
      return {
        state,
        isEnrolled: true,
        canEnroll: false,
        badgeLabel: "Pending",
        cardActionLabel: "Awaiting Approval",
        modalActionLabel: "Awaiting Approval",
      };

    case "approved":
      return {
        state,
        isEnrolled: true,
        canEnroll: false,
        badgeLabel: "Approved",
        cardActionLabel: "Start Learning",
        modalActionLabel: "Start Learning",
      };

    case "rejected":
      return {
        state,
        isEnrolled: true,
        canEnroll: false,
        badgeLabel: "Rejected",
        cardActionLabel: "Explore",
        modalActionLabel: "Enroll Now",
      };

    case "cancelled":
      return {
        state,
        isEnrolled: true,
        canEnroll: false,
        badgeLabel: "Cancelled",
        cardActionLabel: "Explore",
        modalActionLabel: "Enroll Now",
      };

    case "completed":
      return {
        state,
        isEnrolled: true,
        canEnroll: false,
        badgeLabel: "Completed",
        cardActionLabel: "Completed",
        modalActionLabel: "Completed",
      };

    case "not_enrolled":
    default:
      return {
        state: "not_enrolled",
        isEnrolled: false,
        canEnroll: true,
        badgeLabel: "Available",
        cardActionLabel: "Explore",
        modalActionLabel: "Enroll Now",
      };
  }
}
