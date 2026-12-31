import { PagedResult } from "./api";

export interface ScheduledClass {
  id: string;
  tenantId?: number | null;
  tenantName?: string | null;
  batchId: string;
  batchName?: string | null;
  title: string;
  description?: string | null;
  mode?: string | null;
  classLocationId?: number | null;
  classLocationName?: string | null;
  meetingUrl?: string | null;
  mentorId?: string | null;
  mentorName?: string | null;
  classDate: string; // date string YYYY-MM-DD
  startTime?: string | null;
  endTime?: string | null;
  scheduleStatusId?: number | null;
  scheduleStatus?: string | null;
  cancellationReason?: string | null;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ScheduledClassStatus {
  id: number;
  statusName: string;
}

/** Query params for GET /api/v1/ScheduledClass */
export interface GetScheduledClassesParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  batchId?: string;
  courseId?: string;
  classLocationId?: number;
  mentorId?: string;
  statusId?: number;
  mode?: string;
  fromDate?: string; // YYYY-MM-DD
  toDate?: string;   // YYYY-MM-DD
  isActive?: boolean;
  tenantId?: number;
}

/**
 * Request body for POST /api/v1/ScheduledClass.
 * tenantId is also accepted as a query param on POST — see createScheduledClass().
 */
export interface CreateScheduledClassPayload {
  tenantId?: number;
  batchId: string;
  title: string;
  description?: string | null;
  mode?: string | null;
  classLocationId?: number | null;
  meetingUrl?: string | null;
  mentorId?: string | null;
  classDate: string; // YYYY-MM-DD
  startTime?: string | null;
  endTime?: string | null;
  scheduleStatusId?: number | null;
}

/** Request body for PUT /api/v1/ScheduledClass/{id} */
export interface UpdateScheduledClassPayload {
  batchId?: string;
  title?: string;
  description?: string | null;
  mode?: string | null;
  classLocationId?: number | null;
  meetingUrl?: string | null;
  mentorId?: string | null;
  classDate?: string; // YYYY-MM-DD
  startTime?: string | null;
  endTime?: string | null;
  scheduleStatusId?: number | null;
  cancellationReason?: string | null;
  isActive?: boolean;
}

export type ScheduledClassesPagedResult = PagedResult<ScheduledClass>;

export interface CreateGoogleMeetPayload {
  meetName: string;
  description?: string | null;
  classDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm:ss
  endTime: string;   // HH:mm:ss
}

export interface GoogleMeetResponse {
  meetingUrl: string;
  eventId: string;
  htmlLink?: string | null;
  meetName: string;
  hostEmail?: string | null;
  classDate: string;
  startTime: string;
  endTime: string;
}
