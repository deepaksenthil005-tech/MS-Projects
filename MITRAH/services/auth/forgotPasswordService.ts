import { api } from "@/services/api";
import { ApiResponse } from "@/types/api";

export interface ForgotPasswordRequest {
  email: string;
}

export const forgotPasswordService = {
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse<string>> => {
    return api.post<string>("/Auth/forgot-password", data);
  },
};

export default forgotPasswordService;
