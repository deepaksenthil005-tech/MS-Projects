"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { X, UserPlus, Info, Building } from "lucide-react";
import Input from "@/components/ui/Input";
import { PhoneInputWithCountry } from "@/components/ui/PhoneInputWithCountry";
import DatePicker from "@/components/ui/DatePicker";
import Button from "@/components/ui/Button";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { useCreateStudent } from "@/hooks/useStudents";
import { useTenants } from "@/hooks/useTenants";
import { getUserData } from "@/lib/utils/cookies";
import {
  useInfiniteClassLocations,
  useCreateMentor,
  useUpdateMentor,
} from "@/hooks/useMentors";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { ClassLocation } from "@/types/classLocation";
import type { Mentor } from "@/types/mentor";
import type { TenantDto } from "@/types/tenant";
import {
  calculateAgeFromDob,
  parseValidDobDate,
  validateDateOfBirth,
  validateMentorDateOfBirth,
} from "@/schemas/mentor.schema";
import { showToast } from "@/utils/toast";

const GENDER_OPTIONS: DropdownOption[] = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Prefer not to say", label: "Prefer not to say" },
];

const QUALIFICATION_OPTIONS: DropdownOption[] = [
  { value: "High School / SSC", label: "High School / SSC" },
  { value: "Higher Secondary / HSC", label: "Higher Secondary / HSC" },
  { value: "Diploma", label: "Diploma" },
  { value: "Bachelor's Degree", label: "Bachelor's Degree" },
  { value: "Master's Degree", label: "Master's Degree" },
  { value: "PhD / Doctorate", label: "PhD / Doctorate" },
  { value: "Other", label: "Other" },
];

interface AddStudentFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  countryId?: string;
  isWhatsAppNumber?: boolean;
  dateOfBirth: string;
  gender: string;
  qualification: string;
  address: string;
  locationId: string;
  designation: string;
  specialization: string;
  tenantId: string;
}

export interface AddStudentModalProps {
  entityType?: "student" | "mentor";
  mentor?: Mentor | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddStudentModal: React.FC<AddStudentModalProps> = ({
  entityType = "student",
  mentor = null,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const isMentor = entityType === "mentor";
  const isEditMentor = isMentor && Boolean(mentor);
  const [todayDate, setTodayDate] = useState<string | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayDate(new Date().toISOString().split("T")[0]);
  }, []);

  // Lock body scroll while modal is active
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  const [locationSearch, setLocationSearch] = useState("");
  const debouncedLocationSearch = useDebouncedValue(locationSearch, 300);
  const [pickedLocation, setPickedLocation] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const isSuperAdmin = getUserData()?.role?.toLowerCase() === "superadmin";

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AddStudentFormData>({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      countryId: "",
      isWhatsAppNumber: false,
      dateOfBirth: "",
      gender: "",
      qualification: "",
      address: "",
      locationId: "",
      designation: "",
      specialization: "",
      tenantId: "",
    },
  });

  const watchedTenantId = useWatch({
    control,
    name: "tenantId",
    defaultValue: "",
  });
  const parsedTenantId = Number(watchedTenantId);
  const hasValidTenantId =
    Boolean(watchedTenantId) &&
    Number.isInteger(parsedTenantId) &&
    parsedTenantId > 0;
  const effectiveLocationSearch = locationSearch.trim()
    ? debouncedLocationSearch.trim() || undefined
    : undefined;

  const {
    data: locationsPages,
    isLoading: isLocationsLoading,
    isFetching: isLocationsFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteClassLocations(
    {
      isActive: true,
      search: effectiveLocationSearch,
      isDropdown: true,
      ...(isSuperAdmin && hasValidTenantId ? { tenantId: parsedTenantId } : {}),
    },
    4,
    { enabled: isOpen && (!isSuperAdmin || hasValidTenantId) },
  );

  const locationsList = useMemo(() => {
    const unique = new Map<number, ClassLocation>();
    for (const page of locationsPages?.pages ?? []) {
      for (const loc of page?.data?.items ?? []) {
        if (!unique.has(loc.id)) {
          unique.set(loc.id, loc);
        }
      }
    }
    return Array.from(unique.values());
  }, [locationsPages]);

  const tenantsQuery = useTenants(
    {
      start: 0,
      length: 100,
      search: undefined,
      sortCol: "createdDate",
      sortDir: "desc",
    },
    { enabled: isOpen && isSuperAdmin },
  );
  const tenants = useMemo(
    () => tenantsQuery.data?.data?.items ?? [],
    [tenantsQuery.data?.data?.items],
  );
  const tenantOptions: DropdownOption[] = useMemo(
    () =>
      tenants.map((t: TenantDto) => ({
        value: String(t.id),
        label: t.tenantName,
      })),
    [tenants],
  );

  const locationOptions: DropdownOption[] = useMemo(
    () =>
      locationsList.map((loc: ClassLocation) => ({
        value: String(loc.id),
        label: loc.name,
      })),
    [locationsList],
  );

  const isLocationsDropdownLoading =
    isLocationsLoading ||
    (isLocationsFetching && !isFetchingNextPage && locationsList.length === 0);

  const renderTenantAndLocationFields = () => (
    <>
      {/* Tenant (SuperAdmin only) */}
      {isSuperAdmin && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">
            Tenant <span className="text-rose-500">*</span>
          </label>
          <Controller
            control={control}
            name="tenantId"
            rules={{ required: "Tenant is required" }}
            render={({ field }) => (
              <Dropdown
                fullWidth
                align="left"
                placeholder="Select tenant…"
                disabled={isPending}
                options={tenantOptions}
                value={field.value}
                selectedLabel={
                  tenants.find((t) => String(t.id) === field.value)
                    ?.tenantName ??
                  (isMentor && mentor && String(mentor.tenantId) === field.value
                    ? (mentor.tenantName ?? undefined)
                    : undefined)
                }
                onChange={(val) => {
                  if (val !== field.value) {
                    setValue("locationId", "", {
                      shouldDirty: true,
                      shouldValidate: false,
                    });
                    setPickedLocation(null);
                    setLocationSearch("");
                  }
                  field.onChange(val);
                }}
                searchable
                searchValue=""
                searchPlaceholder="Search tenants..."
                isOptionsLoading={tenantsQuery.isFetching}
                buttonClassName={`py-2.5 px-4 text-sm ${
                  errors.tenantId
                    ? "border border-rose-500 focus:ring-rose-500"
                    : ""
                }`}
                direction="auto"
                leftIcon={<Building className="w-4 h-4 text-slate-400" />}
                error={errors.tenantId?.message}
              />
            )}
          />
        </div>
      )}

      {/* Class Location */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700">
          Class location <span className="text-rose-500">*</span>
        </label>
        <Controller
          control={control}
          name="locationId"
          rules={{ required: "Class location is required" }}
          render={({ field }) => {
            const selectedLocationLabel =
              locationsList.find((loc) => String(loc.id) === field.value)
                ?.name ??
              (pickedLocation && pickedLocation.id === field.value
                ? pickedLocation.name
                : isMentor &&
                    mentor &&
                    String(mentor.locationId) === field.value
                  ? (mentor.locationName ?? undefined)
                  : undefined);

            const locationPlaceholder =
              isSuperAdmin && !hasValidTenantId
                ? "Select a tenant first…"
                : isLocationsDropdownLoading && !field.value
                  ? "Loading class locations…"
                  : "Select class location…";

            const locationEmptyMessage = locationSearch.trim()
              ? "No class locations found"
              : isSuperAdmin && hasValidTenantId
                ? "No class locations available for selected tenant"
                : "No class locations found";

            return (
              <Dropdown
                fullWidth
                align="left"
                placeholder={locationPlaceholder}
                disabled={isPending || (isSuperAdmin && !hasValidTenantId)}
                options={locationOptions}
                value={field.value}
                selectedLabel={selectedLocationLabel}
                onChange={(val) => {
                  const match = locationsList.find(
                    (loc) => String(loc.id) === val,
                  );
                  setPickedLocation(
                    match ? { id: String(match.id), name: match.name } : null,
                  );
                  setLocationSearch("");
                  field.onChange(val);
                }}
                searchable
                searchValue={locationSearch}
                onSearchChange={setLocationSearch}
                searchPlaceholder="Search class location..."
                isOptionsLoading={isLocationsDropdownLoading}
                hasMore={Boolean(hasNextPage)}
                isLoadingMore={isFetchingNextPage}
                onLoadMore={() => fetchNextPage()}
                emptyMessage={locationEmptyMessage}
                buttonClassName="py-2.5 px-4 text-sm"
                direction="auto"
                error={errors.locationId?.message}
              />
            );
          }}
        />
      </div>
    </>
  );

  const watchedFullName = useWatch({
    control,
    name: "fullName",
    defaultValue: "",
  });
  const watchedPhone = useWatch({
    control,
    name: "phoneNumber",
    defaultValue: "",
  });
  const watchedDob = useWatch({
    control,
    name: "dateOfBirth",
    defaultValue: "",
  });
  const watchedAddress = useWatch({
    control,
    name: "address",
    defaultValue: "",
  });
  const mentorAge =
    isMentor && todayDate ? calculateAgeFromDob(watchedDob, todayDate) : null;

  const handleClose = useCallback(() => {
    setLocationSearch("");
    setPickedLocation(null);
    onClose();
  }, [onClose]);

  const createStudentMutation = useCreateStudent({
    onSuccess: () => {
      showToast.success("Student created successfully!");
      reset();
      handleClose();
      onSuccess?.();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to create student");
    },
  });

  const createMentorMutation = useCreateMentor({
    onSuccess: (res) => {
      showToast.success(res.message || "Mentor created successfully!");
      reset();
      handleClose();
      onSuccess?.();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to create mentor");
    },
  });

  const updateMentorMutation = useUpdateMentor({
    onSuccess: (res) => {
      showToast.success(res.message || "Mentor updated successfully!");
      reset();
      handleClose();
      onSuccess?.();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to update mentor");
    },
  });

  const isPending =
    createStudentMutation.isPending ||
    createMentorMutation.isPending ||
    updateMentorMutation.isPending;

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isPending) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPending, handleClose]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset(
        isMentor && mentor
          ? {
              fullName: mentor.fullName ?? "",
              email: mentor.email ?? "",
              phoneNumber: mentor.phoneNumber ?? "",
              countryId: mentor.countryId ? String(mentor.countryId) : "",
              isWhatsAppNumber: false,
              dateOfBirth: mentor.dateOfBirth
                ? mentor.dateOfBirth.slice(0, 10)
                : "",
              gender: "",
              qualification: "",
              address: "",
              locationId: mentor.locationId ? String(mentor.locationId) : "",
              designation: mentor.designation ?? "",
              specialization: mentor.specialization ?? "",
              tenantId: mentor.tenantId ? String(mentor.tenantId) : "",
            }
          : {
              fullName: "",
              email: "",
              phoneNumber: "",
              countryId: "",
              isWhatsAppNumber: false,
              dateOfBirth: "",
              gender: "",
              qualification: "",
              address: "",
              locationId: "",
              designation: "",
              specialization: "",
              tenantId: "",
            },
      );
    }
  }, [isOpen, isMentor, mentor, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data: AddStudentFormData) => {
    try {
      if (isMentor) {
        const parsedDob = parseValidDobDate(data.dateOfBirth);
        const mentorPayload = {
          locationId: Number(data.locationId),
          fullName: data.fullName.trim(),
          email: data.email.trim(),
          phoneNumber: data.phoneNumber.trim() || null,
          countryId: data.countryId ? Number(data.countryId) : null,
          dateOfBirth: parsedDob?.iso ?? data.dateOfBirth.trim(),
          designation: data.designation.trim() || null,
          specialization: data.specialization.trim() || null,
          tenantId: data.tenantId ? Number(data.tenantId) : null,
        };
        if (isEditMentor && mentor) {
          await updateMentorMutation.mutateAsync({
            id: mentor.id,
            payload: mentorPayload,
          });
        } else {
          await createMentorMutation.mutateAsync({
            ...mentorPayload,
            isActive: true,
          });
        }
        return;
      }

      await createStudentMutation.mutateAsync({
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phoneNumber: data.phoneNumber.trim(),
        countryId: data.countryId ? Number(data.countryId) : null,
        isWhatsAppNumber: Boolean(data.isWhatsAppNumber),
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        qualification: data.qualification,
        address: data.address.trim(),
        locationId: data.locationId ? Number(data.locationId) : null,
        tenantId: data.tenantId ? Number(data.tenantId) : null,
      });
    } catch {
      // Error handled by mutation onError callback
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl max-h-[calc(80dvh-2rem)] sm:max-h-[calc(80dvh-3rem)] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden my-auto">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-700 px-6 py-5 text-white flex items-center justify-between rounded-t-2xl sm:rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shrink-0">
              <UserPlus className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                {isEditMentor
                  ? "Edit Mentor"
                  : isMentor
                    ? "Add New Mentor"
                    : "Add New Student"}
              </h2>
              <p className="text-xs text-indigo-200 mt-0.5">
                {isEditMentor
                  ? `Update details and class location for ${mentor?.fullName}.`
                  : isMentor
                    ? "Required fields are marked. A sequential mentor code will be generated automatically."
                    : "All fields are mandatory. A welcome email will be sent automatically."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            aria-label="Close"
            className="w-8 h-8 min-w-8 min-h-8 shrink-0 ml-3 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* Modal Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex-1 min-h-0 p-4 sm:p-6 space-y-4 overflow-y-auto"
        >
          {/* Full Name & Email row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Input
                label="Full name"
                id="modal-fullName"
                placeholder={
                  isMentor ? "e.g. Dr. Priya Menon" : "e.g. Anika Sharma"
                }
                required
                disabled={isPending}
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
                className={`text-[11px] text-right mt-0.5 ${watchedFullName.length > 140 ? "text-rose-500 font-medium" : "text-slate-400"}`}
              >
                {watchedFullName.length} / 150
              </p>
            </div>
            <Input
              label="Email address"
              type="email"
              id="modal-email"
              placeholder={
                isMentor ? "mentor@example.com" : "student@example.com"
              }
              required
              disabled={isPending}
              error={errors.email?.message}
              registration={register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email",
                },
                maxLength: {
                  value: 255,
                  message: "Email cannot exceed 255 characters",
                },
              })}
            />
          </div>

          {/* Phone & Date of Birth row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <PhoneInputWithCountry
                control={control}
                setValue={setValue}
                name="phoneNumber"
                countryName="countryId"
                dialCode={isMentor ? mentor?.countryDialCode : undefined}
                label="Phone number"
                required
                error={errors.phoneNumber?.message}
                disabled={isPending}
              />
              <div className="flex items-center justify-between mt-1.5">
                {!isMentor ? (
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
                ) : (
                  <span />
                )}
                <p
                  className={`text-[11px] ${watchedPhone.length > 16 ? "text-rose-500 font-medium" : "text-slate-400"}`}
                >
                  {watchedPhone.length} / 16
                </p>
              </div>
            </div>
            <Controller
              control={control}
              name="dateOfBirth"
              rules={{
                validate: (val) => {
                  if (isMentor) {
                    return validateMentorDateOfBirth(val);
                  }
                  return validateDateOfBirth(val) ?? true;
                },
              }}
              render={({ field }) => (
                <DatePicker
                  label="Date of birth"
                  id="modal-dateOfBirth"
                  placeholder="Select date of birth"
                  required
                  disabled={isPending}
                  allowInvalidInput={isMentor}
                  hint={
                    isMentor && mentorAge !== null && !errors.dateOfBirth
                      ? `Age: ${mentorAge} years`
                      : undefined
                  }
                  error={errors.dateOfBirth?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  direction="down"
                />
              )}
            />
          </div>

          {isMentor ? (
            <>
              {renderTenantAndLocationFields()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Designation"
                  id="modal-designation"
                  placeholder="e.g. Senior Mentor"
                  disabled={isPending}
                  error={errors.designation?.message}
                  registration={register("designation", {
                    maxLength: {
                      value: 100,
                      message: "Designation cannot exceed 100 characters",
                    },
                  })}
                />
                <Input
                  label="Specialization"
                  id="modal-specialization"
                  placeholder="e.g. React Native & Cloud"
                  disabled={isPending}
                  error={errors.specialization?.message}
                  registration={register("specialization", {
                    maxLength: {
                      value: 150,
                      message: "Specialization cannot exceed 150 characters",
                    },
                  })}
                />
              </div>
            </>
          ) : (
            <>
              {/* Gender & Qualification row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="modal-gender"
                    className="text-sm font-medium text-slate-700"
                  >
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <Controller
                    control={control}
                    name="gender"
                    rules={{
                      required: !isMentor ? "Gender is required" : false,
                    }}
                    render={({ field }) => (
                      <Dropdown
                        fullWidth
                        align="left"
                        placeholder="Select gender…"
                        disabled={isPending}
                        options={GENDER_OPTIONS}
                        value={field.value}
                        onChange={field.onChange}
                        buttonClassName="py-2.5 px-4 text-sm"
                        direction="auto"
                        error={Boolean(errors.gender)}
                      />
                    )}
                  />
                  {errors.gender?.message && (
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
                      {errors.gender.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="modal-qualification"
                    className="text-sm font-medium text-slate-700"
                  >
                    Qualification <span className="text-rose-500">*</span>
                  </label>
                  <Controller
                    control={control}
                    name="qualification"
                    rules={{
                      required: !isMentor ? "Qualification is required" : false,
                    }}
                    render={({ field }) => (
                      <Dropdown
                        fullWidth
                        align="left"
                        placeholder="Select qualification…"
                        disabled={isPending}
                        options={QUALIFICATION_OPTIONS}
                        value={field.value}
                        onChange={field.onChange}
                        buttonClassName="py-2.5 px-4 text-sm"
                        direction="auto"
                        error={Boolean(errors.qualification)}
                      />
                    )}
                  />
                  {errors.qualification?.message && (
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
                      {errors.qualification.message}
                    </p>
                  )}
                </div>
              </div>

              {renderTenantAndLocationFields()}

              {/* Address */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="modal-address"
                  className="text-sm font-medium text-slate-700 select-none"
                >
                  Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="modal-address"
                  rows={2}
                  placeholder="Street, City, State, PIN"
                  disabled={isPending}
                  className={`w-full px-4 py-2.5 rounded-xl border bg-white hover:border-slate-300 text-sm transition-all duration-200 outline-none placeholder:text-slate-400 text-slate-800 focus:ring-2 resize-none disabled:opacity-50 ${
                    errors.address
                      ? "border-rose-400 bg-rose-50/50 focus:border-rose-500 focus:ring-rose-500/20 ring-1 ring-rose-500/20"
                      : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30"
                  }`}
                  {...register("address", {
                    required: !isMentor ? "Address is required" : false,
                    minLength: {
                      value: 5,
                      message: "Address must be at least 5 characters",
                    },
                    maxLength: {
                      value: 500,
                      message: "Address cannot exceed 500 characters",
                    },
                  })}
                />
                <div className="flex items-center justify-between mt-0.5">
                  {errors.address?.message ? (
                    <p
                      id="modal-address-error"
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
            </>
          )}

          {/* Actions & Info Footer */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>
                {isEditMentor
                  ? "Changes will be updated on the mentor profile."
                  : isMentor
                    ? "A sequential mentor code will be generated automatically."
                    : "An invitation email with credentials will be sent to the student."}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleClose}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isPending}
              >
                {isEditMentor
                  ? "Save Changes"
                  : isMentor
                    ? "Add Mentor"
                    : "Add Student"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudentModal;
