import { PagedResult } from "./api";

/**
 * Mentor response shape returned by GET /api/v1/Mentor and GET /api/v1/Mentor/{id}.
 * Fields reflect the POST/PATCH request body, which is the canonical data shape.
 */
export interface Mentor {
  id: number;
  mentorCode?: string | null;
  fullName: string;
  email: string;
  countryId?: number | null;
  countryDialCode?: string | null;
  phoneNumber?: string | null;
  dateOfBirth?: string | null;
  designation?: string | null;
  specialization?: string | null;
  isActive: boolean;
  locationId?: number | null;
  locationCode?: string | null;
  locationName?: string | null;
  tenantId?: number | null;
  tenantName?: string | null;
  createdByName?: string | null;
  updatedByName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Query params for GET /api/v1/Mentor */
export interface GetMentorsParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  isActive?: boolean;
  locationId?: number;
  tenantId?: number;
}

/** Query params for GET /api/v1/Mentor/by-location */
export interface GetMentorsByLocationParams {
  isActive?: boolean;
  locationId?: number;
  search?: string;
  tenantId?: number;
}

/**
 * Request body for POST /api/v1/Mentor and PATCH /api/v1/Mentor/{id}.
 * tenantId is passed as a query param (not in the body) on POST — see createMentor().
 */
export interface MentorPayload {
  locationId: number;
  fullName: string;
  email: string;
  countryId?: number | null;
  phoneNumber?: string | null;
  dateOfBirth?: string | null;
  designation?: string | null;
  specialization?: string | null;
  isActive?: boolean;
  tenantId?: number | null;
}

export type MentorsPagedResult = PagedResult<Mentor>;
