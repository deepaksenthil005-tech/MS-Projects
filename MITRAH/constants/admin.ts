export enum AdminStatusEnum {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  DISABLED = "disabled",
  CANCELLED = "cancelled",
  COMPLETED = "completed",
}

export type AdminStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "disabled"
  | "cancelled"
  | "completed";

export const ADMIN_STATUS_LIST: AdminStatus[] = [
  "pending",
  "approved",
  "rejected",
];

export const ADMIN_FILTER_OPTIONS: { label: string; value: AdminStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export const STUDENT_BATCHES: string[] = [
  "Batch A — Jan 2026",
  "Batch B — Mar 2026",
  "Batch C — Jun 2026",
];

export const ADMIN_COURSES: string[] = [
  "React Essentials",
  "Next.js in Production",
  "Data Science Foundations",
  "Python for Beginners",
  "UI/UX Design Fundamentals",
  "Node.js & Express",
];
