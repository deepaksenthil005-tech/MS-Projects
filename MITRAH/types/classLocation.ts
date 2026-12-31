import { PagedResult } from "./api";

export interface ClassLocation {
  id: number;
  name: string;
  isActive: boolean;
  tenantId?: number | null;
  tenantName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface PublicClassLocation {
  id: number;
  code: string;
  name: string;
}

/** Query params for GET /api/v1/ClassLocation */
export interface GetClassLocationsParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
  isActive?: boolean;
  tenantId?: number;
  isDropdown?: boolean;
}

/** Request body for POST and PUT /api/v1/ClassLocation */
export interface ClassLocationPayload {
  name: string;
  isActive?: boolean;
}

export type ClassLocationsPagedResult = PagedResult<ClassLocation>;
