"use client";

import React from "react";
import {
  UseFormRegister,
  UseFormSetValue,
  FieldErrors,
  Control,
  useWatch,
} from "react-hook-form";
import { PersonalDetailsFormData } from "@/schemas/profile.schema";
import { validateDateOfBirth } from "@/schemas/mentor.schema";
import Input from "@/components/ui/Input";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import DatePicker from "@/components/ui/DatePicker";
import FormDropdown from "@/components/ui/FormDropdown";
import type { DropdownOption } from "@/components/ui/Dropdown";
import { Save, Loader2, MapPin } from "lucide-react";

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

interface PersonalDetailsFormProps {
  register: UseFormRegister<PersonalDetailsFormData>;
  errors: FieldErrors<PersonalDetailsFormData>;
  control: Control<PersonalDetailsFormData>;
  setValue?: UseFormSetValue<PersonalDetailsFormData>;
  isSubmitting: boolean;
  isDirty?: boolean;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  email?: string;
  dialCode?: string | null;
  initialLocationName?: string | null;
}

export const PersonalDetailsForm: React.FC<PersonalDetailsFormProps> = ({
  register,
  errors,
  control,
  setValue,
  isSubmitting,
  isDirty = false,
  onSubmit,
  email,
  dialCode,
  initialLocationName,
}) => {
  const watchedFullName =
    useWatch({ control, name: "fullName", defaultValue: "" }) ?? "";
  const watchedPhone =
    useWatch({ control, name: "phoneNumber", defaultValue: "" }) ?? "";
  const watchedAddress =
    useWatch({ control, name: "address", defaultValue: "" }) ?? "";
  const watchedDob =
    useWatch({ control, name: "dateOfBirth", defaultValue: "" }) ?? "";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* General Info */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            General Information
          </h2>
          <p className="text-xs text-slate-500">
            Update your personal and contact details
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <Input
              id="fullName"
              label="Full Name"
              required
              maxLength={150}
              placeholder="e.g. Alex Johnson"
              error={errors.fullName?.message}
              registration={register("fullName", {
                required: "Full name is required",
                minLength: {
                  value: 2,
                  message: "Full name must be at least 2 characters",
                },
                maxLength: {
                  value: 150,
                  message: "Full name cannot exceed 150 characters",
                },
              })}
            />
            <p
              className={`text-[11px] text-right mt-1 ${
                watchedFullName.length > 140
                  ? "text-rose-500 font-medium"
                  : "text-slate-400"
              }`}
            >
              {watchedFullName.length} / 150
            </p>
          </div>

          {/* Email — Read Only */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 select-none">
              Email Address
            </label>
            <input
              type="email"
              readOnly
              value={email ?? ""}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              tabIndex={-1}
            />
            <p className="text-[11px] text-slate-400">
              Email cannot be changed from here.
            </p>
          </div>

          {/* Phone */}
          <div className="min-w-0">
            <PhoneInputWithCountry
              control={control}
              setValue={setValue}
              name="phoneNumber"
              countryName="countryId"
              dialCode={dialCode}
              label="Phone Number"
              required
              error={errors.phoneNumber?.message}
            />
            <div className="flex items-center justify-between mt-1.5">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 rounded accent-indigo-600 border-slate-300 cursor-pointer"
                  {...register("isWhatsAppNumber")}
                />
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 shrink-0"
                  aria-label="WhatsApp"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="#25D366"
                >
                  <title>WhatsApp</title>
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.37c.01-4.54 3.7-8.24 8.25-8.24zM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.07-.1-.23-.16-.48-.27-.25-.11-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.82-.79 1-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43l-.47-.01z" />
                </svg>
                <span>Available on WhatsApp</span>
              </label>
              <p
                className={`text-[11px] ${
                  watchedPhone.length > 16
                    ? "text-rose-500 font-medium"
                    : "text-slate-400"
                }`}
              >
                {watchedPhone.length} / 16
              </p>
            </div>
          </div>

          {/* Date of Birth */}
          <DatePicker
            label="Date of birth"
            placeholder="Select date of birth"
            id="dateOfBirth"
            required
            error={errors.dateOfBirth?.message}
            value={watchedDob}
            registration={register("dateOfBirth", {
              required: "Date of birth is required",
              validate: (value) =>
                validateDateOfBirth(String(value ?? "")) ?? true,
            })}
          />

          {/* Address */}
          <div>
            <Input
              id="address"
              label="Address"
              required
              maxLength={500}
              placeholder="City, State, Country"
              error={errors.address?.message}
              registration={register("address", {
                required: "Address is required",
                maxLength: {
                  value: 500,
                  message: "Address cannot exceed 500 characters",
                },
              })}
            />
            <p
              className={`text-[11px] text-right mt-1 ${
                watchedAddress.length > 450
                  ? "text-rose-500 font-medium"
                  : "text-slate-400"
              }`}
            >
              {watchedAddress.length} / 500
            </p>
          </div>
        </div>

        {/* Gender + Qualification */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormDropdown
            control={control}
            name="gender"
            label="Gender"
            required
            options={GENDER_OPTIONS}
            placeholder="Select gender…"
            error={errors.gender?.message}
          />

          <FormDropdown
            control={control}
            name="qualification"
            label="Highest Qualification"
            required
            options={QUALIFICATION_OPTIONS}
            placeholder="Select qualification…"
            error={errors.qualification?.message}
          />
        </div>

        {/* Class Location (Campus / Venue) — Read Only */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Class Location{" "}
            <span className="text-slate-400 font-normal text-xs">
              (Campus / Venue)
            </span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              readOnly
              value={initialLocationName || "Not assigned"}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              tabIndex={-1}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Class location cannot be changed from here.
          </p>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default PersonalDetailsForm;
