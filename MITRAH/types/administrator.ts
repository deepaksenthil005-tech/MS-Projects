import { PagedResult } from "./api";

export interface Administrator {
  userId: string;
  fullName: string;
  email: string;
  roleId?: number;
  roleName?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  phoneNumber?: string | null;
}

export interface GetAdministratorsParams {
  start?: number;
  length?: number;
  search?: string;
  sortCol?: string;
  sortDir?: "asc" | "desc" | string;
}

export interface CreateAdministratorPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string | null;
  countryId?: number | null;
}

export type AdministratorsPagedResult = PagedResult<Administrator>;
