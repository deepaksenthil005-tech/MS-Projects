import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  CreateTenantPayload,
  GetTenantsParams,
  PublicTenantDto,
  TenantDto,
  TenantStatusAction,
  TenantsPagedResult,
  UpdateTenantPayload,
} from "@/types/tenant";

function toTenantFormData(payload: CreateTenantPayload | UpdateTenantPayload) {
  const formData = new FormData();
  const textFields = [
    ["TenantName", payload.tenantName],
    ["PrimaryContactFirstName", payload.primaryContactFirstName],
    ["PrimaryContactLastName", payload.primaryContactLastName],
    ["PrimaryContactMobileNumber", payload.primaryContactMobileNumber],
    ["PrimaryContactEmailId", payload.primaryContactEmailId],
    ["CountryId", payload.CountryId],
    ["StateId", payload.StateId],
    ["CityId", payload.CityId],
    ["Address", payload.address],
    ["Password", payload.password],
  ] as const;

  textFields.forEach(([key, value]) => {
    if (value !== undefined) formData.append(key, value ?? "");
  });
  if (payload.isActive !== undefined) {
    formData.append("IsActive", String(payload.isActive));
  }
  if (payload.tenantLogo) {
    formData.append("TenantLogo", payload.tenantLogo);
  }
  return formData;
}

/**
 * Loads the authenticated super admin's tenant list.
 * GET /api/v1/Tenant?start=&length=&search=&sortCol=&sortDir=&isActive=
 * The shared axios client adds the current login token as a Bearer token.
 */
export function getTenants(
  params: GetTenantsParams = {},
): Promise<ApiResponse<TenantsPagedResult>> {
  return api.get<TenantsPagedResult>(ApiEndpoints.Tenant.getTenants.url, {
    params,
  });
}

/** Creates a tenant using the API's multipart/form-data contract. */
export function createTenant(
  payload: CreateTenantPayload,
): Promise<ApiResponse<TenantDto>> {
  return api.post<TenantDto>(
    ApiEndpoints.Tenant.createTenant.url,
    toTenantFormData(payload),
  );
}

/** Retrieves a tenant by its numeric ID. */
export function getTenantById(id: number): Promise<ApiResponse<TenantDto>> {
  return api.get<TenantDto>(ApiEndpoints.Tenant.getTenantById(id));
}

/** Retrieves active public tenant details by URL slug (anonymous). */
export function getPublicTenantBySlug(
  slug: string,
): Promise<ApiResponse<PublicTenantDto>> {
  return api.get<PublicTenantDto>(
    ApiEndpoints.Tenant.getPublicTenantBySlug(encodeURIComponent(slug.trim())),
  );
}

/** Updates tenant fields by ID using multipart/form-data. */
export function updateTenant(
  id: number,
  payload: UpdateTenantPayload,
): Promise<ApiResponse<TenantDto>> {
  return api.put<TenantDto>(
    ApiEndpoints.Tenant.updateTenant(id),
    toTenantFormData(payload),
  );
}

/** Deletes a tenant by ID. */
export function deleteTenant(id: number): Promise<ApiResponse<unknown>> {
  return api.delete<unknown>(ApiEndpoints.Tenant.deleteTenant(id));
}

/** Toggles tenant status. The API requires an action query parameter. */
export function toggleTenantStatus(
  id: number,
  action: TenantStatusAction,
): Promise<ApiResponse<TenantDto>> {
  const url = ApiEndpoints.Tenant.toggleStatus.withParams(id).withQuery({
    action,
  });
  return api.put<TenantDto>(url);
}

export const tenantService = {
  getTenants,
  createTenant,
  getTenantById,
  getPublicTenantBySlug,
  updateTenant,
  deleteTenant,
  toggleTenantStatus,
};

export default tenantService;
