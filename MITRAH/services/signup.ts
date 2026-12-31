import axios from "axios";
import { api } from "@/src/services/api";
import { ApiResponse, TokenData } from "@/types/api";
import { API_BASE_URL } from "@/src/lib/config";

/**
 * Request body for POST /api/v1/auth/register.
 * Matches the backend RegisterRequestDto
 * (MitrahAcademy.BAL/Modules/Auth/DTOs/RegisterRequestDto.cs).
 */
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  countryId?: number;
  isWhatsappNumber?: boolean;
  dateOfBirth?: string; // YYYY-MM-DD (DateOnly on the backend)
  address?: string;
  gender?: string;
  qualification?: string;
  tenantId?: number;
  tenantSlug?: string;
  locationId?: number;
}

export const signupService = {
  /**
   * Refreshes access token using refresh token.
   * NOTE: The backend does not currently expose a dedicated refresh endpoint.
   * This method is used by the axios response interceptor for token refresh.
   */
  refreshToken: async (refreshToken: string): Promise<{ data: TokenData }> => {
    const response = await axios.post<ApiResponse<TokenData> | TokenData>(
      `${API_BASE_URL}/auth/refresh`,
      { refresh_token: refreshToken },
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      },
    );

    const payload = response.data;
    // Check if payload is wrapped in standard API response structure
    const tokenData: TokenData =
      payload &&
      typeof payload === "object" &&
      "data" in payload &&
      (payload as ApiResponse<TokenData>).data?.access_token
        ? (payload as ApiResponse<TokenData>).data
        : (payload as TokenData);

    return { data: tokenData };
  },

  /**
   * Register a new student account.
   *
   * The account is created with the 'Student' role and 'Pending' login approval
   * status. An administrator must approve the account before the user can sign in.
   *
   * @returns ApiResponse<string> where `data` is the new user's GUID
   * @throws {ApiError} on failure (e.g. EMAIL_ALREADY_EXISTS, validation errors)
   */
  register: async (data: RegisterRequest): Promise<ApiResponse<string>> => {
    return api.post<string>("/Auth/register", data);
  },
};

export default signupService;
