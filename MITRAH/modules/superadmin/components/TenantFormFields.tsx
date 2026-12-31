"use client";

import React, { useEffect, useState } from "react";
import {
  useWatch,
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import {
  Building2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import Input from "@/components/ui/Input";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import { TenantLogoField } from "./TenantLogoField";
import { lookupService } from "@/services/lookup";
import type { CountryDto, StateDto, CityDto } from "@/types/lookup";
import type { TenantFormValues } from "./tenantFormSchema";

interface TenantFormFieldsProps {
  isEdit: boolean;
  isSubmitting: boolean;
  tenantName?: string;
  dialCode?: string | null;
  logoFile: File | null;
  logoPreviewUrl?: string;
  onLogoChange: (file: File | null) => void;
  register: UseFormRegister<TenantFormValues>;
  control: Control<TenantFormValues>;
  setValue: UseFormSetValue<TenantFormValues>;
  errors: FieldErrors<TenantFormValues>;
}

const LOCATION_FIELDS: Array<{
  name: "country" | "state" | "city";
  label: string;
  placeholder: string;
  icon: "globe" | "pin";
  required: boolean;
}> = [
  {
    name: "country",
    label: "Country",
    placeholder: "Select country",
    icon: "globe",
    required: true,
  },
  {
    name: "state",
    label: "State",
    placeholder: "Select state",
    icon: "pin",
    required: true,
  },
  {
    name: "city",
    label: "City",
    placeholder: "Select city",
    icon: "pin",
    required: true,
  },
];

export const TenantFormFields: React.FC<TenantFormFieldsProps> = ({
  isEdit,
  isSubmitting,
  tenantName,
  dialCode,
  logoFile,
  logoPreviewUrl,
  onLogoChange,
  register,
  control,
  setValue,
  errors,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [countries, setCountries] = useState<CountryDto[]>([]);
  const [states, setStates] = useState<StateDto[]>([]);
  const [cities, setCities] = useState<CityDto[]>([]);
  const [isCountriesLoading, setIsCountriesLoading] = useState(false);
  const [isStatesLoading, setIsStatesLoading] = useState(false);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);

  const watchedTenantName = useWatch({ control, name: "tenantName" }) ?? "";
  const watchedMobile =
    useWatch({ control, name: "primaryContactMobileNumber" }) ?? "";
  const watchedAddress = useWatch({ control, name: "address" }) ?? "";

  const watchedCountry = useWatch({ control, name: "country" }) ?? "";
  const watchedState = useWatch({ control, name: "state" }) ?? "";
  const watchedCity = useWatch({ control, name: "city" }) ?? "";

  // Fetch countries on mount
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsCountriesLoading(true);
    lookupService
      .getCountries()
      .then((res) => {
        if (!cancelled) {
          setCountries(res.data ?? []);
          setIsCountriesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsCountriesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    if (!watchedCountry) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStates([]);
      setCities([]);
      return;
    }
    let cancelled = false;
    setIsStatesLoading(true);
    lookupService
      .getStates(watchedCountry)
      .then((res) => {
        if (!cancelled) {
          setStates(res.data ?? []);
          setCities([]);
          setIsStatesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsStatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [watchedCountry]);

  // Fetch cities when state changes
  useEffect(() => {
    if (!watchedState) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCities([]);
      return;
    }
    let cancelled = false;
    setIsCitiesLoading(true);
    lookupService
      .getCities(watchedState)
      .then((res) => {
        if (!cancelled) {
          setCities(res.data ?? []);
          setIsCitiesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsCitiesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [watchedState]);

  // Resolve country ID from name on edit mode once countries load
  useEffect(() => {
    if (!isEdit || !watchedCountry || countries.length === 0) return;
    const alreadyId = countries.some((c) => String(c.id) === watchedCountry);
    if (alreadyId) return;
    const match = countries.find((c) => c.countryName === watchedCountry);
    if (match) {
      setValue("country", String(match.id));
    }
  }, [isEdit, watchedCountry, countries, setValue]);

  // Resolve state ID from name on edit mode once states load
  useEffect(() => {
    if (!isEdit || !watchedState || states.length === 0) return;
    const alreadyId = states.some((s) => String(s.id) === watchedState);
    if (alreadyId) return;
    const match = states.find((s) => s.stateName === watchedState);
    if (match) {
      setValue("state", String(match.id));
    }
  }, [isEdit, watchedState, states, setValue]);

  // Resolve city ID from name on edit mode once cities load
  useEffect(() => {
    if (!isEdit || !watchedCity || cities.length === 0) return;
    const alreadyId = cities.some((ci) => String(ci.id) === watchedCity);
    if (alreadyId) return;
    const match = cities.find((ci) => ci.cityName === watchedCity);
    if (match) {
      setValue("city", String(match.id));
    }
  }, [isEdit, watchedCity, cities, setValue]);

  const countryOptions = React.useMemo(
    () =>
      countries.map((c) => ({
        value: String(c.id),
        label: c.countryName,
      })),
    [countries],
  );

  const stateOptions = React.useMemo(
    () =>
      states.map((s) => ({
        value: String(s.id),
        label: s.stateName,
      })),
    [states],
  );

  const cityOptions = React.useMemo(
    () =>
      cities.map((ci) => ({
        value: String(ci.id),
        label: ci.cityName,
      })),
    [cities],
  );

  interface FieldConfig {
    options: DropdownOption<string>[];
    isLoading: boolean;
    placeholder: string;
  }

  const fieldConfig: Record<string, FieldConfig> = {
    country: {
      options: countryOptions,
      isLoading: isCountriesLoading,
      placeholder: "Select country",
    },
    state: {
      options: stateOptions,
      isLoading: isStatesLoading,
      placeholder: "Select state",
    },
    city: {
      options: cityOptions,
      isLoading: isCitiesLoading,
      placeholder: "Select city",
    },
  };

  return (
    <div className="flex-1 min-h-0 p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 overflow-y-auto overscroll-contain">
      {/* Info banner for create mode */}
      {!isEdit && (
        <div className="rounded-lg border border-indigo-200/70 bg-indigo-50/40 px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-start sm:items-center gap-2 sm:gap-2.5">
          <Lock
            className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <p className="text-xs text-indigo-900/90 leading-snug">
            <span className="sr-only">Security notice: </span>
            <span className="font-medium">Auto-generated credentials:</span> A
            temporary password and academy URLs will be emailed to the primary
            contact.
          </p>
        </div>
      )}

      {/* Row 1: Tenant Name (full width in create mode, or with password in edit mode) */}
      <div
        className={`grid grid-cols-1 ${isEdit ? "lg:grid-cols-2" : ""} gap-4`}
      >
        <div>
          <Input
            label="Tenant name"
            placeholder="e.g. Mitrah Academy"
            required
            maxLength={150}
            disabled={isSubmitting}
            leftIcon={<Building2 className="w-4 h-4" />}
            error={errors.tenantName?.message}
            registration={register("tenantName")}
          />
          <p
            className={`text-[11px] text-right mt-0.5 ${watchedTenantName.length > 140 ? "text-rose-500 font-medium" : "text-slate-400"}`}
          >
            {watchedTenantName.length} / 150
          </p>
        </div>

        {isEdit && (
          <Input
            label="New password (optional)"
            type={showPassword ? "text" : "password"}
            placeholder="Leave blank to keep current password"
            disabled={isSubmitting}
            autoComplete="new-password"
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            }
            error={errors.password?.message}
            registration={register("password")}
          />
        )}
      </div>

      {/* Row 2: First Name (Left) & Last Name (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Primary contact first name"
          placeholder="First name"
          required
          disabled={isSubmitting}
          leftIcon={<User className="w-4 h-4" />}
          error={errors.primaryContactFirstName?.message}
          registration={register("primaryContactFirstName")}
        />
        <Input
          label="Primary contact last name"
          placeholder="Last name"
          required
          disabled={isSubmitting}
          leftIcon={<User className="w-4 h-4" />}
          error={errors.primaryContactLastName?.message}
          registration={register("primaryContactLastName")}
        />
      </div>

      {/* Row 3: Mobile + Available on WhatsApp (Left) & Email (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <PhoneInputWithCountry
            control={control}
            setValue={setValue}
            name="primaryContactMobileNumber"
            countryName="primaryContactMobileCountryId"
            dialCode={dialCode}
            label="Primary contact mobile number"
            required
            error={errors.primaryContactMobileNumber?.message}
            disabled={isSubmitting}
          />
          <div className="flex items-center justify-end mt-1.5">
            <p
              className={`text-[11px] ${watchedMobile.length > 16 ? "text-rose-500 font-medium" : "text-slate-400"}`}
            >
              {watchedMobile.length} / 16
            </p>
          </div>
        </div>

        <Input
          label="Primary contact email"
          type="email"
          required
          placeholder="admin@academy.com"
          disabled={isSubmitting}
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.primaryContactEmailId?.message}
          registration={register("primaryContactEmailId")}
        />
      </div>

      {/* Row 4: Country / State / City (searchable dropdowns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LOCATION_FIELDS.map((field) => {
          const cfg = fieldConfig[field.name];
          const fieldError = errors[field.name]?.message;
          return (
            <Controller
              key={field.name}
              name={field.name}
              control={control}
              rules={{
                required: `${field.label} is required`,
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block">
                    {field.label}
                    {field.required && (
                      <span className="text-rose-500 ml-1" aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>
                  <Dropdown<string>
                    options={cfg.options}
                    value={value}
                    onChange={onChange}
                    placeholder={cfg.placeholder}
                    leftIcon={
                      field.icon === "globe" ? (
                        <Globe className="w-4 h-4 text-slate-400" />
                      ) : (
                        <MapPin className="w-4 h-4 text-slate-400" />
                      )
                    }
                    fullWidth
                    searchable
                    searchValue=""
                    isOptionsLoading={cfg.isLoading}
                    disabled={isSubmitting}
                    error={fieldError}
                  />
                </div>
              )}
            />
          );
        })}
      </div>

      {/* Row 5: Address (Left) & Tenant Logo (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="tenant-address"
            className="text-sm font-medium text-slate-700 select-none"
          >
            Address
            <span className="text-rose-500 ml-1" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="tenant-address"
            rows={5}
            maxLength={500}
            disabled={isSubmitting}
            placeholder="Street, City, State, PIN"
            className={`w-full px-4 py-2.5 rounded-xl border bg-white hover:border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:ring-2 resize-none disabled:opacity-50 ${
              errors.address
                ? "border-rose-400 bg-rose-50/50 focus:border-rose-500 focus:ring-rose-500/20 ring-1 ring-rose-500/20"
                : "border-slate-200 focus:ring-indigo-500/30 focus:border-indigo-500"
            }`}
            {...register("address")}
          />
          <div className="flex items-center justify-between mt-0.5">
            {errors.address?.message ? (
              <p
                id="tenant-address-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-rose-500 font-medium animate-[fadeIn_0.2s_ease]"
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {errors.address.message}
              </p>
            ) : (
              <span />
            )}
            <p
              className={`text-[11px] ml-auto ${watchedAddress.length > 450 ? "text-rose-500 font-medium" : "text-slate-400"}`}
            >
              {watchedAddress.length} / 500
            </p>
          </div>
        </div>

        <TenantLogoField
          tenantName={tenantName}
          logoFile={logoFile}
          logoPreviewUrl={logoPreviewUrl}
          isSubmitting={isSubmitting}
          onLogoChange={onLogoChange}
        />
      </div>
    </div>
  );
};
