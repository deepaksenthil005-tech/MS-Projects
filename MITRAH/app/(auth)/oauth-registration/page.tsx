"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import Image from "next/image";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import DatePicker from "@/components/ui/DatePicker";
import Button from "@/components/ui/Button";
import FormDropdown from "@/components/ui/FormDropdown";
import type { DropdownOption } from "@/components/ui/Dropdown";
import { usePublicClassLocations } from "@/hooks/useClassLocations";
import { oauthService } from "@/services/auth/oauthService";
import { showToast } from "@/utils/toast";
import { dateOfBirthSchema } from "@/schemas/mentor.schema";

interface OAuthNewUserData {
  email: string;
  fullName: string;
  profileImage: string;
  provider: string;
  registrationToken: string;
  tenantSlug?: string;
  tenantId?: number;
}

/* ── Icons ── */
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
      d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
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

/* ── Options ── */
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

/* ── Provider badge ── */
function ProviderBadge({ provider }: { provider: string }) {
  const isGoogle = provider.toLowerCase() === "google";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        isGoogle
          ? "bg-blue-50 text-blue-700 border border-blue-200"
          : "bg-sky-50 text-sky-700 border border-sky-200"
      }`}
    >
      {provider}
    </span>
  );
}

const oauthRegistrationSchema = z.object({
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
  isWhatsAppNumber: z.boolean(),
  dateOfBirth: dateOfBirthSchema,
  gender: z.string().min(1, "Required"),
  address: z
    .string()
    .min(1, "Address is required")
    .min(5, "Enter a complete address"),
  qualification: z.string().min(1, "Required"),
  locationId: z.string().min(1, "Required"),
  countryId: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof oauthRegistrationSchema>;

/* ── Main page ── */
export default function OAuthRegistrationPage() {
  const router = useRouter();
  const [oauthUser, setOauthUser] = useState<OAuthNewUserData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { data: publicLocationsRes, isLoading: isLocationsLoading } =
    usePublicClassLocations(oauthUser?.tenantId, {
      enabled: Boolean(oauthUser),
    });
  const locationOptions: DropdownOption[] = (
    publicLocationsRes?.data ?? []
  ).map((loc) => ({
    value: String(loc.id),
    label: loc.code ? `${loc.name} (${loc.code})` : loc.name,
  }));

  useEffect(() => {
    let cancelled = false;
    // Read the new-user data saved by the callback/Socialauth component
    const raw = sessionStorage.getItem("oauth_new_user");
    if (!raw) {
      showToast.error("Session expired. Please sign in again.");
      router.replace("/sign-in");
      return;
    }

    try {
      const parsed = JSON.parse(raw) as OAuthNewUserData;
      if (!parsed.registrationToken) {
        throw new Error("Missing registration token.");
      }
      Promise.resolve().then(() => {
        if (!cancelled) {
          setOauthUser(parsed);
        }
      });
    } catch {
      showToast.error("Session data is invalid. Please sign in again.");
      router.replace("/sign-in");
    }

    return () => {
      cancelled = true;
    };
  }, [router]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(oauthRegistrationSchema),
    defaultValues: {
      phoneNumber: "",
      isWhatsAppNumber: false,
      dateOfBirth: "",
      gender: "",
      address: "",
      qualification: "",
      locationId: "",
      countryId: "",
    },
  });

  const onSubmit = async (data: RegistrationFormData) => {
    if (!oauthUser) return;
    setIsLoading(true);

    try {
      const response = await oauthService.socialLogin({
        provider: oauthUser.provider,
        // Per backend docs: on registration re-submission, use registrationToken as `token`
        token: oauthUser.registrationToken,
        fullName: oauthUser.fullName,
        email: oauthUser.email,
        profileImage: oauthUser.profileImage,
        phoneNumber: data.phoneNumber,
        countryId: data.countryId ? Number(data.countryId) : undefined,
        isWhatsAppNumber: data.isWhatsAppNumber,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        address: data.address,
        qualification: data.qualification,
        locationId: Number(data.locationId),
        ...(oauthUser.tenantSlug ? { tenantSlug: oauthUser.tenantSlug } : {}),
        ...(oauthUser.tenantId !== undefined
          ? { tenantId: oauthUser.tenantId }
          : {}),
        isRegistration: true,
      });

      const result = response.data;

      if (!result) {
        throw new Error(response.message || "Registration failed.");
      }

      // Clear session storage
      sessionStorage.removeItem("oauth_new_user");

      showToast.success(
        response.message ||
          "Registration request received. Your account is awaiting administrator approval.",
      );

      // Redirect to sign-in with a note that approval is pending
      router.replace(
        oauthUser.tenantSlug
          ? `/${oauthUser.tenantSlug}/sign-in?registered=pending`
          : "/sign-in?registered=pending",
      );
    } catch (err: unknown) {
      let message = "Registration failed. Please try again.";
      if (err instanceof Error) {
        message = err.message;
      } else if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        message = axiosErr.response?.data?.message ?? message;
      }
      showToast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!oauthUser) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="animate-[fadeSlideIn_0.4s_ease_both]">
      {/* Header */}
      <div className="mb-5">
        <div className="mb-4 flex items-center gap-3">
          {oauthUser.profileImage ? (
            <Image
              src={oauthUser.profileImage}
              alt={oauthUser.fullName}
              width={44}
              height={44}
              className="rounded-2xl object-cover shrink-0 ring-2 ring-indigo-100"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <UserIcon />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-[11px] font-semibold tracking-widest uppercase text-indigo-600 leading-none">
                One more step
              </p>
              <ProviderBadge provider={oauthUser.provider} />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Complete your{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                profile
              </span>
            </h2>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600">
          Signed in as{" "}
          <span className="font-semibold text-slate-800">
            {oauthUser.fullName}
          </span>{" "}
          (<span className="font-medium text-slate-700">{oauthUser.email}</span>
          ) via <span className="font-semibold">{oauthUser.provider}</span>.
          Please fill in the remaining details to create your account.
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        {/* Phone + DoB */}
        <div className="grid grid-cols-2 gap-3 min-w-0">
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
            <label className="mt-1.5 inline-flex items-center gap-1.5 cursor-pointer select-none text-[11px] text-slate-600 hover:text-slate-800 transition-colors w-fit">
              <input
                type="checkbox"
                {...register("isWhatsAppNumber")}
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
              <span className="font-medium">Available on WhatsApp?</span>
            </label>
          </div>

          <DatePicker
            label="Date of birth"
            placeholder="Select date of birth"
            id="oauth-reg-dob"
            required
            error={errors.dateOfBirth?.message}
            registration={register("dateOfBirth")}
          />
        </div>

        {/* Gender + Qualification */}
        <div className="grid grid-cols-2 gap-3 min-w-0">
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

        {/* Class Location */}
        <FormDropdown
          control={control}
          name="locationId"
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

        {/* Address */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="oauth-reg-address"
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
              id="oauth-reg-address"
              rows={1}
              placeholder="Street, City, State, PIN"
              autoComplete="street-address"
              className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm transition-all duration-200 outline-none resize-none
                placeholder:text-slate-400 text-slate-800
                focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500
                ${errors.address ? "border-rose-400 bg-rose-50/50" : "border-slate-200 bg-white hover:border-slate-300"}`}
              {...register("address", {
                required: "Address is required",
                minLength: { value: 5, message: "Enter a complete address" },
              })}
            />
          </div>
          {errors.address && (
            <p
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
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          id="oauth-reg-submit-btn"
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
          Complete Registration
        </Button>
      </form>

      <p className="mt-3 text-center text-xs text-slate-500">
        Wrong account?{" "}
        <button
          type="button"
          onClick={() => {
            const targetSignIn = oauthUser.tenantSlug
              ? `/${oauthUser.tenantSlug}/sign-in`
              : "/sign-in";
            sessionStorage.removeItem("oauth_new_user");
            router.push(targetSignIn);
          }}
          className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors cursor-pointer"
        >
          Sign in with a different account
        </button>
      </p>
    </div>
  );
}
