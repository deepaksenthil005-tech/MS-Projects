/**
 * Profile DTO returned by GET /api/v1/Dashboard/me.
 * Mirrors the backend `UserProfileResponseDto`
 * (MitrahAcademy.BAL/Modules/Users/DTOs/UserProfileResponseDto.cs).
 */
export interface UserProfileDto {
  userId: string;
  tenantId?: number | null;
  locationId?: number | null;
  locationCode?: string | null;
  locationName?: string | null;
  countryId?: number | null;
  country?: string | null;
  stateId?: number | null;
  state?: string | null;
  cityId?: number | null;
  city?: string | null;
  fullName: string;
  email: string;
  roleId: number;
  roleName: string;
  loginApprovalStatusId: number;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  authProvider: string;
  mustChangePassword?: boolean;
  profileImage: string | null;
  countryDialCode?: string | null;
  phoneNumber: string | null;
  isWhatsAppNumber?: boolean;
  /** ISO 8601 date string: "YYYY-MM-DD" (DateOnly on the backend). */
  dateOfBirth: string | null;
  address: string | null;
  gender: string | null;
  qualification: string | null;
  referralSource?: string | null;
  referralDetails?: string | null;
  mentorId?: number | null;
  mentorCode?: string | null;
  designation?: string | null;
  specialization?: string | null;
}

/**
 * Payload for PUT /api/v1/Dashboard/me.
 * Mirrors the backend `UpdateProfileRequestDto`.
 * `fullName` is required; all other fields are optional.
 */
export interface UpdateProfilePayload {
  fullName: string;
  phoneNumber?: string | null;
  isWhatsAppNumber?: boolean;
  /** ISO 8601 date-time string (the backend accepts DateTime?). */
  dateOfBirth?: string | null;
  address?: string | null;
  gender?: string | null;
  qualification?: string | null;
  locationId?: number | null;
  countryId?: number | null;
  stateId?: number | null;
  cityId?: number | null;
  profileImage?: string | File | Blob | null;
}
