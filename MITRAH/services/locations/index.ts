import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse, PagedResult } from "@/types/api";
import type { GetLocationsParams, LocationDto } from "@/types/location";

export async function getLocations(
  params?: GetLocationsParams,
): Promise<ApiResponse<LocationDto[] | PagedResult<LocationDto>>> {
  return api.get<LocationDto[] | PagedResult<LocationDto>>(
    ApiEndpoints.ClassLocation.getClassLocations.url,
    { params },
  );
}

export const locationService = {
  getLocations,
};

export default locationService;
