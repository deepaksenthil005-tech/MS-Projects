import { api } from "@/services/api";
import { ApiResponse, LoginResponseData } from "@/types/api";

export interface LoginRequest {
  email: string;
  password: string;
  tenantSlug?: string;
  tenantId?: number;
}

export const loginService = {
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponseData>> => {
    return api.post<LoginResponseData>(
      "/Auth/login",
      data
    );
  },
};

export default loginService;
