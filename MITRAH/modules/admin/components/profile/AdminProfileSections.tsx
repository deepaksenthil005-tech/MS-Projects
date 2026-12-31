"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ElementType, ReactNode } from "react";
import {
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import {
  Building2,
  CalendarDays,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import { validateDateOfBirth } from "@/schemas/mentor.schema";
import type { PersonalDetailsFormData } from "@/schemas/profile.schema";
import { lookupService } from "@/services/lookup";
import type { CountryDto, StateDto, CityDto } from "@/types/lookup";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import DatePicker from "@/components/ui/DatePicker";
import FormDropdown from "@/components/ui/FormDropdown";
import type { DropdownOption } from "@/components/ui/Dropdown";

export interface AdminEmploymentDetails {
  designation: string;
  department: string;
  employeeId: string;
  joiningDate: string;
  experience: string;
}

const GENDER_OPTIONS: DropdownOption[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

const QUALIFICATION_OPTIONS: DropdownOption[] = [
  { value: "high-school", label: "High School / SSC" },
  { value: "higher-secondary", label: "Higher Secondary / HSC" },
  { value: "diploma", label: "Diploma" },
  { value: "bachelors", label: "Bachelor's Degree" },
  { value: "masters", label: "Master's Degree" },
  { value: "phd", label: "PhD / Doctorate" },
  { value: "other", label: "Other" },
];

interface SectionProps {
  title: string;
  description: string;
  icon: ElementType;
  children: ReactNode;
  className?: string;
}

function Section({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}: SectionProps) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 ${className}`}
    >
      <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

interface FieldProps {
  label: string;
  value?: string | null;
  readOnly?: boolean;
  type?: string;
  placeholder?: string;
  registration?: ReturnType<UseFormRegister<PersonalDetailsFormData>>;
  error?: string;
  wide?: boolean;
  phoneOnly?: boolean;
  required?: boolean;
}

export function ProfileField({
  label,
  value,
  readOnly = true,
  type = "text",
  placeholder,
  registration,
  error,
  wide,
  phoneOnly = false,
  required = false,
}: FieldProps) {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phoneOnly) {
      const raw = e.target.value;
      const hasLeadingPlus = raw.startsWith("+");
      const digits = raw.replace(/\D/g, "");
      e.target.value = hasLeadingPlus ? `+${digits}` : digits;
    }
    registration?.onChange?.(e);
  };
  return (
    <label className={`block min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="text-rose-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <input
        type={type}
        readOnly={readOnly}
        value={readOnly ? (value ?? "") : undefined}
        placeholder={placeholder}
        {...registration}
        onChange={onChange}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 ${readOnly ? "cursor-default border-slate-200 bg-slate-50 text-slate-600" : "border-slate-200 bg-white text-slate-900"}`}
        aria-invalid={Boolean(error)}
      />
      {error && (
        <span className="mt-1 block text-xs text-rose-600">{error}</span>
      )}
    </label>
  );
}

interface PersonalSectionProps {
  register: UseFormRegister<PersonalDetailsFormData>;
  control: Control<PersonalDetailsFormData>;
  email: string;
  dialCode?: string | null;
  locationName?: string | null;
  isAdmin?: boolean;
  setValue?: UseFormSetValue<PersonalDetailsFormData>;
  errors: Partial<Record<keyof PersonalDetailsFormData, { message?: string }>>;
}

export function AdminPersonalSection({
  register,
  control,
  email,
  dialCode,
  locationName,
  isAdmin = false,
  setValue,
  errors,
}: PersonalSectionProps) {
  const dateOfBirth = useWatch({
    control,
    name: "dateOfBirth",
    defaultValue: "",
  });

  const countryValue = useWatch({
    control,
    name: "countryId",
    defaultValue: "",
  });
  const stateValue = useWatch({
    control,
    name: "stateId",
    defaultValue: "",
  });
  const cityValue = useWatch({
    control,
    name: "cityId",
    defaultValue: "",
  });

  const stateValueRef = useRef(stateValue);
  const cityValueRef = useRef(cityValue);

  useEffect(() => {
    stateValueRef.current = stateValue;
  }, [stateValue]);

  useEffect(() => {
    cityValueRef.current = cityValue;
  }, [cityValue]);

  const [countries, setCountries] = useState<CountryDto[]>([]);
  const [states, setStates] = useState<StateDto[]>([]);
  const [cities, setCities] = useState<CityDto[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    lookupService
      .getCountries()
      .then((res) => {
        if (!cancelled) {
          setCountries(res?.data ?? []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    if (!countryValue) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setStates([]);
        setCities([]);
        if (stateValueRef.current) setValue?.("stateId", "");
        if (cityValueRef.current) setValue?.("cityId", "");
      });
      return () => {
        cancelled = true;
      };
    }
    lookupService
      .getStates(countryValue)
      .then((res) => {
        if (cancelled) return;
        const nextStates = res?.data ?? [];
        setStates(nextStates);
        const currentStateId = stateValueRef.current;
        if (
          currentStateId &&
          !nextStates.some((s) => String(s.id) === currentStateId)
        ) {
          setCities([]);
          setValue?.("stateId", "");
          if (cityValueRef.current) setValue?.("cityId", "");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin, countryValue, setValue]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    if (!stateValue) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setCities([]);
        if (cityValueRef.current) setValue?.("cityId", "");
      });
      return () => {
        cancelled = true;
      };
    }
    lookupService
      .getCities(stateValue)
      .then((res) => {
        if (cancelled) return;
        const nextCities = res?.data ?? [];
        setCities(nextCities);
        const currentCityId = cityValueRef.current;
        if (
          currentCityId &&
          !nextCities.some((c) => String(c.id) === currentCityId)
        ) {
          setValue?.("cityId", "");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin, stateValue, setValue]);

  const countryOptions: DropdownOption<string>[] = useMemo(
    () =>
      countries.map((c: CountryDto) => ({
        value: String(c.id),
        label: c.countryName,
      })),
    [countries],
  );
  const stateOptions: DropdownOption<string>[] = useMemo(
    () =>
      states.map((s: StateDto) => ({
        value: String(s.id),
        label: s.stateName,
      })),
    [states],
  );
  const cityOptions: DropdownOption<string>[] = useMemo(
    () =>
      cities.map((c: CityDto) => ({
        value: String(c.id),
        label: c.cityName,
      })),
    [cities],
  );

  return (
    <Section
      title="Personal details"
      description="Your contact information and personal details."
      icon={UserRound}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ProfileField
          label="Full name"
          readOnly={false}
          placeholder="Your full name"
          registration={register("fullName")}
          error={errors.fullName?.message}
          required
        />
        <ProfileField label="Email address" value={email} />
        <div className="min-w-0">
          <PhoneInputWithCountry
            control={control}
            setValue={setValue}
            name="phoneNumber"
            countryName={isAdmin ? "phoneCountryId" : "countryId"}
            dialCode={dialCode}
            label="Phone number"
            required
            error={errors.phoneNumber?.message}
          />
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-violet-600"
              {...register("isWhatsAppNumber")}
            />
            WhatsApp available on this number
          </label>
        </div>
        <DatePicker
          label="Date of birth"
          id="admin-date-of-birth"
          placeholder="Select date of birth"
          value={dateOfBirth}
          required
          error={errors.dateOfBirth?.message}
          registration={register("dateOfBirth", {
            validate: (value) =>
              validateDateOfBirth(String(value ?? "")) ?? true,
          })}
        />
        <FormDropdown
          control={control}
          name="gender"
          label="Gender"
          options={GENDER_OPTIONS}
          placeholder="Select gender"
          required
          error={errors.gender?.message}
        />
        <FormDropdown
          control={control}
          name="qualification"
          label="Highest qualification"
          options={QUALIFICATION_OPTIONS}
          placeholder="Select qualification"
          required
          error={errors.qualification?.message}
        />
        {isAdmin ? (
          <>
            <FormDropdown
              control={control}
              name="countryId"
              required
              label="Country"
              options={countryOptions}
              placeholder="Select country"
              error={errors.countryId?.message}
            />
            <FormDropdown
              control={control}
              name="stateId"
              label="State"
              options={stateOptions}
              placeholder="Select state"
              error={errors.stateId?.message}
            />
            <FormDropdown
              control={control}
              name="cityId"
              label="City"
              options={cityOptions}
              placeholder="Select city"
              error={errors.cityId?.message}
            />
          </>
        ) : (
          <ProfileField
            label="Location"
            value={locationName || "Not assigned"}
          />
        )}
        <ProfileField
          label="Address"
          readOnly={false}
          placeholder="Street, city, state"
          registration={register("address")}
          error={errors.address?.message}
          wide
          required
        />
      </div>
    </Section>
  );
}

interface ProfessionalSectionProps {
  details: AdminEmploymentDetails;
  onChange: (key: keyof AdminEmploymentDetails, value: string) => void;
  adminId: string;
  idLabel?: string;
  roleLabel?: string;
}

export function AdminProfessionalSection({
  details,
  onChange,
  adminId,
  idLabel = "Admin ID",
  roleLabel = "administrator",
}: ProfessionalSectionProps) {
  return (
    <Section
      title="Professional details"
      description={`Employment details for your ${roleLabel} account.`}
      icon={BriefcaseBusiness}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ProfileField label={idLabel} value={adminId} />
        {(
          [
            ["designation", "Designation", "e.g. Administrator"],
            ["department", "Department", "e.g. Academy operations"],
            ["employeeId", "Employee ID", "Enter employee ID"],
            ["joiningDate", "Joining date", ""],
            ["experience", "Experience", "e.g. 5 years"],
          ] as const
        ).map(([key, label, placeholder]) =>
          key === "joiningDate" ? (
            <DatePicker
              key={key}
              label={label}
              placeholder="Select joining date"
              value={details.joiningDate}
              onChange={(value) => onChange(key, value)}
            />
          ) : (
            <label key={key} className="block min-w-0">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
              </span>
              <input
                type="text"
                value={details[key]}
                placeholder={placeholder}
                onChange={(event) => onChange(key, event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </label>
          ),
        )}
      </div>
      <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800">
        Employment fields are saved in this browser. The current profile API
        does not provide an employment details endpoint.
      </p>
    </Section>
  );
}

interface AcademySectionProps {
  tenantId?: number | null;
  locationName?: string | null;
}

export function AcademySection({
  tenantId,
  locationName,
}: AcademySectionProps) {
  return (
    <Section
      title="Academy details"
      description="Organization information managed by the academy."
      icon={Building2}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:col-span-2">
          <img
            src="/mitrah-logo.png"
            alt="Mitrah Career Labs logo"
            className="h-12 w-12 rounded-lg bg-white object-contain p-1"
          />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Mitrah Career Labs
            </p>
            <p className="text-xs text-slate-500">Academy name and logo</p>
          </div>
        </div>
        <ProfileField
          label="Academy ID"
          value={tenantId != null ? String(tenantId) : "Not provided"}
        />
        <ProfileField
          label="Assigned location"
          value={locationName || "Not assigned"}
        />
        <ProfileField label="Academy email" value="Not provided" />
        <ProfileField label="Contact number" value="Not provided" />
      </div>
    </Section>
  );
}

interface SecuritySectionProps {
  status: string;
  approvalStatus?: string;
  authProvider?: string;
  createdAt: string;
  updatedAt?: string;
  changePasswordHref?: string;
}

export function AccountSecuritySection({
  status,
  approvalStatus,
  authProvider,
  createdAt,
  updatedAt,
  changePasswordHref = "/admin/change-password",
}: SecuritySectionProps) {
  return (
    <Section
      title="Account & security"
      description="Account status, sign-in activity, and security options."
      icon={ShieldCheck}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Account status</p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <span
              className={`h-2 w-2 rounded-full ${status === "Active" ? "bg-emerald-500" : "bg-amber-500"}`}
            />
            {status}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Account created</p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            {createdAt}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Auth provider</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-800">
            {authProvider || "Email"}
            {approvalStatus ? ` · ${approvalStatus}` : ""}
          </p>
        </div>
        {updatedAt && (
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-xs font-medium text-slate-500">Last updated</p>
            <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              {updatedAt}
            </p>
          </div>
        )}
        <Link
          href={changePasswordHref}
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-violet-300 hover:bg-violet-50/50 sm:col-span-2"
        >
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <KeyRound className="h-4 w-4 text-violet-600" />
              Change password
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Update your sign-in password
            </span>
          </span>
          <LockKeyhole className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
      </div>
    </Section>
  );
}

interface TenantDetailsSectionProps {
  tenantName?: string;
  tenantLogo?: string;
  tenantSlug?: string;
  tab?: boolean;
}

export function TenantDetailsSection({
  tenantName,
  tenantLogo,
  tenantSlug,
  tab,
}: TenantDetailsSectionProps) {
  return (
    <Section
      title={tab ? "Tenant Details" : "Academy Details"}
      description="Organization and location information for your account."
      icon={Building2}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tenantName && (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:col-span-2">
            {tenantLogo && (
              <img
                src={tenantLogo}
                alt={`${tenantName} logo`}
                className="h-12 w-12 rounded-lg bg-white object-contain p-1"
              />
            )}
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {toPascalCase(tenantName)}
              </p>
              {tenantSlug && (
                <p className="text-xs text-slate-500">/{tenantSlug}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
