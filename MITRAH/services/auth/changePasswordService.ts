import { api } from "@/services/api";
import { ApiResponse, ChangePasswordRequest } from "@/types/api";
import { ApiEndpoints } from "@/constants/endpoints";

/**
 * Changes the authenticated user's password.
 *
 * Requires a valid JWT (injected automatically by the axios request interceptor).
 *
 * Backend route: POST /api/v1/Auth/change-password
 * Body: { currentPassword, newPassword }
 * Returns: ApiResponse<string> where `data` is a confirmation message.
 */
export const changePasswordService = {
  changePassword: async (
    data: ChangePasswordRequest,
  ): Promise<ApiResponse<string>> => {
    return api.put<string>(ApiEndpoints.Auth.changePassword.url, data);
  },
};

export default changePasswordService;
