import type { PagedResult } from "@/types/api";

export interface TenantDto {
  id: number;
  tenantName: string;
  slug: string;
  primaryContactFirstName: string | null;
  primaryContactLastName: string | null;
  primaryContactDialCode?: string | null;
  primaryContactMobileNumber: string | null;
  primaryContactEmailId: string | null;
  tenantLogo: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  address: string | null;
  isActive: boolean;
  createdBy: string;
  createdDate: string;
  updatedBy: string | null;
  updatedDate: string | null;
}

export interface PublicTenantDto {
  tenantId: number;
  academyName: string;
  slug: string;
  logo: string | null;
}

export interface GetTenantsParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc";
  isActive?: boolean;
}

export type TenantStatusAction = "enable" | "disable";

/** Multipart form fields accepted by POST /api/v1/Tenant. */
export interface CreateTenantPayload {
  tenantName: string;
  primaryContactFirstName: string;
  primaryContactLastName?: string | null;
  primaryContactMobileNumber?: string | null;
  primaryContactEmailId?: string | null;
  tenantLogo?: Blob | null;
  CountryId?: string | null;
  StateId?: string | null;
  CityId?: string | null;
  address?: string | null;
  isActive?: boolean;
  password?: string;
}

/** Fields editable by PUT /api/v1/Tenant/{id}; password is optional. */
export type UpdateTenantPayload = CreateTenantPayload;

export type TenantsPagedResult = PagedResult<TenantDto>;
