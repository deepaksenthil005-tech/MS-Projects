export interface LocationDto {
  locationId?: number;
  id?: number;
  locationName?: string;
  name?: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  isActive?: boolean;
}

export interface GetLocationsParams {
  isActive?: boolean;
  search?: string;
  tenantId?: number;
  isDropdown?: boolean;
}
