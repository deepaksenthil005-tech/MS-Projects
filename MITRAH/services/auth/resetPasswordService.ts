import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse, ResetPasswordRequest } from "@/types/api";

export const resetPasswordService = {
  validateResetToken: async (token: string): Promise<ApiResponse<boolean>> => {
    return api.get<boolean>(ApiEndpoints.Auth.validateResetToken.url, {
      params: { token },
    });
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse<string>> => {
    return api.post<string>(ApiEndpoints.Auth.resetPassword.url, data);
  },
};

export default resetPasswordService;
