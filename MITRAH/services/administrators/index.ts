import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";
import {
  Administrator,
  AdministratorsPagedResult,
  CreateAdministratorPayload,
  GetAdministratorsParams,
} from "@/types/administrator";

export async function getAdministrators(
  params?: GetAdministratorsParams,
): Promise<ApiResponse<AdministratorsPagedResult>> {
  return api.get<AdministratorsPagedResult>(
    ApiEndpoints.Administrator.getAdministrators.url,
    {
      params,
    },
  );
}

export async function createAdministrator(
  payload: CreateAdministratorPayload,
): Promise<ApiResponse<Administrator>> {
  return api.post<Administrator>(
    ApiEndpoints.Administrator.createAdministrator.url,
    payload,
  );
}

export const administratorService = {
  getAdministrators,
  createAdministrator,
};

export default administratorService;
