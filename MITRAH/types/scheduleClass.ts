import { PagedResult } from "./api";
import { DeliveryModeEnum, type DeliveryMode } from "./mode";

export type ClassSessionStatus = "Scheduled" | "Live" | "Completed" | "Cancelled";

export interface ScheduleClassStatusDto {
  id: number;
  name: string;
}

export { DeliveryModeEnum as ClassModeEnum };

export type ClassMode = DeliveryMode;

export interface ScheduledClass {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  courseSyllabusId?: string | null;
  courseSyllabusTitle?: string | null;
  courseSyllabusDurationMinutes?: number | null;
  courseSyllabusIsCompleted?: boolean | null;
  courseSyllabusIds?: string[];
  courseSyllabi?: { id: string; title: string; durationMinutes?: number }[];
  batchId: string;
  batchName: string;
  mentorId: string | number;
  mentorCode?: string | null;
  mentorName?: string | null;
  classDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  mode: ClassMode;
  myAttendanceMode?: ClassMode | null;
  onlineCount?: number;
  offlineCount?: number;
  availableOfflineSeats?: number | null;
  meetingLink?: string;
  meetingUrl?: string | null;
  locationId?: number | null;
  classLocationId?: number | null;
  location?: string;
  classLocationName?: string | null;
  description?: string;
  scheduleStatusId?: number | null;
  status: ClassSessionStatus;
  cancellationReason?: string | null;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduledClassPayload {
  title: string;
  courseId: string;
  courseTitle: string;
  courseSyllabusId?: string | null;
  courseSyllabusIds?: string[];
  batchId: string;
  batchName: string;
  mentorId: string;
  mentorName: string;
  classDate: string;
  startTime: string;
  endTime: string;
  mode: ClassMode;
  myAttendanceMode?: ClassMode | null;
  onlineCount?: number;
  offlineCount?: number;
  availableOfflineSeats?: number | null;
  meetingLink?: string;
  meetingUrl?: string | null;
  locationId?: number | null;
  classLocationId?: number | null;
  location?: string;
  description?: string;
  status?: ClassSessionStatus;
}

export type UpdateScheduledClassPayload = Omit<
  Partial<CreateScheduledClassPayload>,
  "mentorId"
> & {
  mentorId?: string | number;
  scheduleStatusId?: number | null;
  cancellationReason?: string | null;
  isActive?: boolean;
};

export type UpdateScheduledClassModePayload = {
  mode: "Online" | "Offline";
};

export interface GetScheduleClassesParams {
  start?: number;
  length?: number;
  search?: string;
  statusId?: number;
  status?: ClassSessionStatus | string;
  batchId?: string;
  courseId?: string;
  classLocationId?: number;
  mentorId?: number;
  mode?: string;
  fromDate?: string;
  toDate?: string;
  isActive?: boolean;
  tenantId?: number;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
}

export type ScheduleClassesPagedResult = PagedResult<ScheduledClass>;
