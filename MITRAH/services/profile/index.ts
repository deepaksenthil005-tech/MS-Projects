import { api } from "@/services/api";
import { ApiResponse } from "@/types/api";
import { UpdateProfilePayload, UserProfileDto } from "@/types/profile";
import { ApiEndpoints } from "@/constants/endpoints";

/**
 * Fetches the current authenticated user's profile.
 * GET /api/v1/Dashboard/me
 */
export async function getMyProfile(): Promise<ApiResponse<UserProfileDto>> {
  return api.get<UserProfileDto>(ApiEndpoints.Dashboard.getMe.url);
}

/**
 * Updates the current authenticated user's profile.
 * PUT /api/v1/Dashboard/me (multipart/form-data)
 */
export async function updateMyProfile(
  payload: UpdateProfilePayload | FormData,
): Promise<ApiResponse<UserProfileDto>> {
  let formData: FormData;

  if (payload instanceof FormData) {
    formData = payload;
  } else {
    formData = new FormData();
    if (payload.fullName != null && payload.fullName !== "") {
      formData.append("FullName", payload.fullName);
    }
    if (payload.phoneNumber != null && payload.phoneNumber !== "") {
      formData.append("PhoneNumber", payload.phoneNumber);
    }
    if (payload.isWhatsAppNumber !== undefined) {
      formData.append("IsWhatsAppNumber", String(payload.isWhatsAppNumber));
    }
    if (payload.dateOfBirth != null && payload.dateOfBirth !== "") {
      formData.append("DateOfBirth", payload.dateOfBirth);
    }
    if (payload.address != null && payload.address !== "") {
      formData.append("Address", payload.address);
    }
    if (payload.gender != null && payload.gender !== "") {
      formData.append("Gender", payload.gender);
    }
    if (payload.qualification != null && payload.qualification !== "") {
      formData.append("Qualification", payload.qualification);
    }
    if (payload.locationId != null) {
      formData.append("LocationId", String(payload.locationId));
    }
    if (payload.countryId != null) {
      formData.append("CountryId", String(payload.countryId));
    }
    if (payload.stateId != null) {
      formData.append("StateId", String(payload.stateId));
    }
    if (payload.cityId != null) {
      formData.append("CityId", String(payload.cityId));
    }
    if (payload.profileImage != null) {
      if (typeof payload.profileImage === "string") {
        formData.append("ProfileImage", payload.profileImage);
      } else if (payload.profileImage instanceof Blob) {
        const fileName = (payload.profileImage as File).name || "profile.jpg";
        formData.append("ProfileImage", payload.profileImage, fileName);
      } else {
        formData.append("ProfileImage", payload.profileImage as string | Blob);
      }
    }
  }

  return api.put<UserProfileDto>(ApiEndpoints.Dashboard.updateMe.url, formData);
}

export const profileService = {
  getMyProfile,
  updateMyProfile,
};

export default profileService;
