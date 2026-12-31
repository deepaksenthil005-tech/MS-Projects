import { api, ApiEndpoints } from "@/services/api";
import { ApiResponse } from "@/types/api";
import { CountryDto, StateDto, CityDto } from "@/types/lookup";

/**
 * Retrieves the list of countries.
 * GET /api/v1/Lookup/countries
 */
export async function getCountries(): Promise<ApiResponse<CountryDto[]>> {
  return api.get<CountryDto[]>(ApiEndpoints.Lookup.getCountries.url);
}

/**
 * Retrieves states for a given country.
 * GET /api/v1/Lookup/states/{countryId}
 */
export async function getStates(
  countryId: number | string,
): Promise<ApiResponse<StateDto[]>> {
  return api.get<StateDto[]>(ApiEndpoints.Lookup.getStates(countryId));
}

/**
 * Retrieves cities for a given state.
 * GET /api/v1/Lookup/cities/{stateId}
 */
export async function getCities(
  stateId: number | string,
): Promise<ApiResponse<CityDto[]>> {
  return api.get<CityDto[]>(ApiEndpoints.Lookup.getCities(stateId));
}

export const lookupService = {
  getCountries,
  getStates,
  getCities,
};

export default lookupService;
