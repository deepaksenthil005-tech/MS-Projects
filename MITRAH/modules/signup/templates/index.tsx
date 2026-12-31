"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Input from "@/components/ui/Input";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import DatePicker from "@/components/ui/DatePicker";
import Button from "@/components/ui/Button";
import FormDropdown from "@/components/ui/FormDropdown";
import type { DropdownOption } from "@/components/ui/Dropdown";
import SocialAuthButtons, { OrDivider } from "@/components/Socialauth";
import { TenantNotFoundCard } from "@/components/TenantBrandBanner";
import { usePublicTenant } from "@/hooks/useTenants";
import { usePublicClassLocations } from "@/hooks/useClassLocations";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { signupService } from "@/src/services/signup";
import { ApiError } from "@/src/services/api";
import { showToast } from "@/src/utils/toast";
import { dateOfBirthSchema } from "@/schemas/mentor.schema";

/* ── Schema ── */
const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Required")
      .min(2, "Min 2 characters")
      .regex(/^[A-Za-z\s'-]+$/, "Letters only"),
    email: z
      .string()
      .min(1, "Required")
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"),
    password: z.string().min(1, "Required").min(8, "Min 8 characters"),
    confirmPassword: z.string().min(1, "Required"),
    phoneNumber: z
      .string()
      .min(1, "Required")
      .regex(
        /^\+?[0-9\s\-()]+$/,
        "Phone number can only contain digits, spaces, hyphens, parentheses, and an optional leading +",
      )
      .refine((v) => {
        const digits = v.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 16;
      }, "Phone number must contain between 7 and 16 digits"),
    isWhatsappNumber: z.boolean(),
    dateOfBirth: dateOfBirthSchema,
    address: z
      .string()
      .min(1, "Address is required")
      .min(5, "Enter a complete address"),
    gender: z.string().min(1, "Required"),
    qualification: z.string().min(1, "Required"),
    locationId: z.string().min(1, "Required"),
    countryId: z.string().optional(),
    agreeToTerms: z
      .boolean()
      .refine((v) => v === true, "Please accept the terms"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

/* ── Icons ── */
const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg
      className="w-4.5 h-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
    <svg
      className="w-4.5 h-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );

const UserIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const MailIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const LockIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const PhoneIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

const MapPinIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const AcademicCapIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 14l9-5-9-5-9 5 9 5z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
    />
  </svg>
);

/* ── Password strength meter ── */
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase letter", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Special character", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][score];
  const barColor = [
    "",
    "bg-rose-400",
    "bg-amber-400",
    "bg-emerald-400",
    "bg-emerald-500",
  ][score];
  const labelColor = [
    "",
    "text-rose-500",
    "text-amber-500",
    "text-emerald-500",
    "text-emerald-600",
  ][score];

  if (!password) return null;

  return (
    <div className="mt-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= score ? barColor : "bg-slate-200"}`}
            />
          ))}
        </div>
        {score > 0 && (
          <span
            className={`text-[11px] font-bold w-12 text-right ${labelColor}`}
          >
            {strengthLabel}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1.5 text-[11px] transition-colors ${c.pass ? "text-emerald-600 font-medium" : "text-slate-400"}`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] ${c.pass ? "bg-emerald-100 text-emerald-600" : "bg-slate-200/70"}`}
            >
              {c.pass ? "✓" : ""}
            </span>
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Dropdown options (values kept identical to the existing register payload) ── */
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

/* ── Main form ── */
export default function RegisterForm({
  tenantSlug,
}: {
  tenantSlug?: string;
} = {}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    data: publicTenantRes,
    isLoading: isTenantLoading,
    error: tenantError,
    isFetched: isTenantFetched,
  } = usePublicTenant(tenantSlug);
  const resolvedTenant = publicTenantRes?.data;
  const isTenantNotFound = Boolean(
    tenantSlug &&
    !isTenantLoading &&
    (tenantError?.statusCode === 404 ||
      (isTenantFetched && !tenantError && !resolvedTenant)),
  );

  const { data: publicLocationsRes, isLoading: isLocationsLoading } =
    usePublicClassLocations(resolvedTenant?.tenantId, {
      enabled: !tenantSlug || Boolean(resolvedTenant?.tenantId),
    });
  const locationOptions: DropdownOption[] = (
    publicLocationsRes?.data ?? []
  ).map((loc) => ({
    value: String(loc.id),
    label: loc.code ? `${loc.name} (${loc.code})` : loc.name,
  }));

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      isWhatsappNumber: false,
      dateOfBirth: "",
      address: "",
      gender: "",
      qualification: "",
      locationId: "",
      countryId: "",
      agreeToTerms: false,
    },
  });

  const passwordValue = watch("password");
  const confirmValue = watch("confirmPassword");
  const passwordsMatch = !!confirmValue && confirmValue === passwordValue;

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    try {
      const response = await signupService.register({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phoneNumber: data.phoneNumber,
        isWhatsappNumber: data.isWhatsappNumber,
        dateOfBirth: data.dateOfBirth,
        address: data.address,
        gender: data.gender,
        qualification: data.qualification,
        locationId: Number(data.locationId),
        countryId: data.countryId ? Number(data.countryId) : undefined,
        ...(tenantSlug ? { tenantSlug } : {}),
        ...(resolvedTenant?.tenantId
          ? { tenantId: resolvedTenant.tenantId }
          : {}),
      });

      showToast.success(response.message);
      router.push(
        tenantSlug
          ? `/${tenantSlug}/sign-in?registered=pending`
          : "/sign-in?registered=pending",
      );
      reset();
    } catch (error) {
      if (error instanceof ApiError) {
        showToast.error(error.message);
      } else {
        showToast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isTenantNotFound) {
    return <TenantNotFoundCard message={tenantError?.message} />;
  }

  return (
    <div className="animate-[fadeSlideIn_0.4s_ease_both]">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30">
          <svg
            className="w-4.5 h-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
            />
          </svg>
        </div>
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-indigo-600 leading-none mb-1">
            Get started free
          </p>
          <h2 className="text-xl font-extrabold text-slate-900 leading-tight tracking-tight">
            Create your{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              account
            </span>
          </h2>
          <p className="text-slate-500 text-xs leading-relaxed mt-0.5">
            Join <span className="text-indigo-600 font-semibold">2,400+</span>{" "}
            learners already growing with{" "}
            {resolvedTenant?.academyName || "Mitrah Career Labs"}.
          </p>
        </div>
      </div>

      {/* Social OAuth */}
      <SocialAuthButtons
        mode="signup"
        tenantSlug={tenantSlug}
        tenantId={resolvedTenant?.tenantId}
      />
      <OrDivider text="or register with email" className="my-3" />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-2.5"
      >
        {/* Row 1: Full name + Email */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 min-w-0">
          <Input
            label="Full name"
            type="text"
            id="register-fullname"
            placeholder="Anika Sharma"
            autoComplete="name"
            required
            leftIcon={<UserIcon />}
            error={errors.fullName?.message}
            registration={register("fullName")}
          />
          <Input
            label="Email address"
            type="email"
            id="register-email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            leftIcon={<MailIcon />}
            error={errors.email?.message}
            registration={register("email")}
          />
        </div>

        {/* Row 2: Phone + Date of birth */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 min-w-0">
          <div className="min-w-0">
            <PhoneInputWithCountry
              control={control}
              name="phoneNumber"
              countryName="countryId"
              label="Phone number"
              required
              error={errors.phoneNumber?.message}
            />

            {/* WhatsApp checkbox */}
            <label className="mt-1.5 inline-flex items-center gap-1.5 cursor-pointer select-none text-[11px] sm:text-xs text-slate-600 hover:text-slate-800 transition-colors w-fit">
              <input
                type="checkbox"
                {...register("isWhatsappNumber")}
                className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20 accent-emerald-600 cursor-pointer shrink-0"
              />

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 text-emerald-500 shrink-0"
              >
                <path d="M20.52 3.48A11.82 11.82 0 0012.04 0C5.5 0 .18 5.32.18 11.86c0 2.09.55 4.13 1.6 5.93L.08 24l6.36-1.67a11.85 11.85 0 005.6 1.42h.01c6.54 0 11.86-5.32 11.86-11.86a11.8 11.8 0 00-3.39-8.41zM12.05 21.73h-.01a9.85 9.85 0 01-5.02-1.37l-.36-.21-3.77.99 1.01-3.67-.24-.38a9.83 9.83 0 01-1.51-5.23c0-5.46 4.44-9.9 9.91-9.9a9.82 9.82 0 016.99 2.9 9.82 9.82 0 012.9 7c0 5.46-4.44 9.9-9.9 9.9zm5.43-7.41c-.3-.15-1.77-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.79-1.68-2.09-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.27.48 1.7.62.72.23 1.37.2 1.89.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35z" />
              </svg>

              <span className="font-medium text-slate-600">
                Available on WhatsApp?
              </span>
            </label>
          </div>

          <DatePicker
            label="Date of birth"
            placeholder="Select date of birth"
            direction="down"
            id="register-dob"
            required
            error={errors.dateOfBirth?.message}
            registration={register("dateOfBirth")}
          />
        </div>

        {/* Row 3: Gender + Qualification */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 min-w-0">
          <FormDropdown
            control={control}
            name="gender"
            label="Gender"
            required
            options={GENDER_OPTIONS}
            placeholder="Select…"
            error={errors.gender?.message}
          />
          <FormDropdown
            control={control}
            name="qualification"
            label="Qualification"
            required
            options={QUALIFICATION_OPTIONS}
            placeholder="Select…"
            leftIcon={<AcademicCapIcon />}
            error={errors.qualification?.message}
          />
        </div>

        {/* Row 4: Class Location + Address */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 min-w-0">
          <FormDropdown
            name="locationId"
            control={control}
            label="Class location"
            required
            options={locationOptions}
            placeholder={
              isLocationsLoading
                ? "Loading locations…"
                : locationOptions.length === 0
                  ? "No active locations available"
                  : "Select class location…"
            }
            leftIcon={<MapPinIcon />}
            error={errors.locationId?.message}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-address"
              className="text-sm font-medium text-slate-700 select-none"
            >
              Address{" "}
              <span className="text-rose-500" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-3 text-slate-400 pointer-events-none">
                <MapPinIcon />
              </div>
              <textarea
                id="register-address"
                rows={1}
                placeholder="Street, City, State, PIN"
                autoComplete="street-address"
                className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm transition-all duration-200 outline-none resize-none
                placeholder:text-slate-400 text-slate-800
                focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500
                ${errors.address ? "border-rose-400 bg-rose-50/50" : "border-slate-200 bg-white hover:border-slate-300"}`}
                {...register("address")}
              />
            </div>
            {errors.address && (
              <p className="flex items-center gap-1.5 text-xs text-rose-500 font-medium animate-[fadeIn_0.2s_ease]">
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
            )}
          </div>
        </div>

        {/* Row 5: Password + Confirm password (separate full-width lines) */}
        <div>
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            id="register-password"
            placeholder="Min. 8 characters"
            autoComplete="new-password"
            required
            leftIcon={<LockIcon />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <EyeIcon open={showPassword} />
              </button>
            }
            error={errors.password?.message}
            registration={register("password")}
          />
          <PasswordStrength password={passwordValue} />
        </div>
        <div>
          <Input
            label="Confirm password"
            type={showConfirm ? "text" : "password"}
            id="register-confirm-password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            required
            leftIcon={<LockIcon />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <EyeIcon open={showConfirm} />
              </button>
            }
            error={errors.confirmPassword?.message}
            registration={register("confirmPassword")}
          />
          {passwordsMatch && !errors.confirmPassword && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <svg
                className="w-3.5 h-3.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Passwords match
            </p>
          )}
        </div>

        {/* Terms */}
        <div>
          <label
            className={`flex items-center gap-2.5 cursor-pointer select-none rounded-xl border px-3 py-2.5 transition-colors ${errors.agreeToTerms ? "border-rose-200 bg-rose-50/50" : "border-slate-200 bg-slate-50/60 hover:bg-slate-50"}`}
          >
            <input
              type="checkbox"
              id="agree-to-terms"
              {...register("agreeToTerms")}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/30 cursor-pointer accent-indigo-600 shrink-0"
            />
            <span className="text-xs text-slate-600 leading-snug">
              I agree to the{" "}
              <Link
                href={withTenantSlug("/terms", tenantSlug)}
                className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href={withTenantSlug("/privacy", tenantSlug)}
                className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                Privacy Policy
              </Link>
            </span>
          </label>
          {errors.agreeToTerms && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-500 font-medium">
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
              {errors.agreeToTerms.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isLoading}
          id="register-submit-btn"
          rightIcon={
            !isLoading && (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            )
          }
        >
          Create Account
        </Button>
      </form>

      <p className="mt-2 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link
          href={tenantSlug ? `/${tenantSlug}/sign-in` : "/sign-in"}
          className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
