import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";

export interface LogoutRequest {
  token: string;
}

export const logoutService = {
  logout: async (token: string): Promise<ApiResponse<string>> => {
    return api.post<string>(ApiEndpoints.Auth.logout.url, {
      token,
    } satisfies LogoutRequest);
  },
};

export default logoutService;
