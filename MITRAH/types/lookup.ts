export interface CountryDto {
  id: number;
  countryCode: string;
  countryName: string;
  dialCode: string;
}

export interface StateDto {
  id: number;
  countryId: number;
  stateCode: string;
  stateName: string;
}

export interface CityDto {
  id: number;
  stateId: number;
  cityCode: string;
  cityName: string;
}
