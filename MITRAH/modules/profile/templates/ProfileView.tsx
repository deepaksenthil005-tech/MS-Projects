"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, RotateCcw } from "lucide-react";
import { useParams } from "next/navigation";
import {
  personalDetailsSchema,
  PersonalDetailsFormData,
} from "@/schemas/profile.schema";
import { useMyProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useAppDispatch } from "@/store/hooks";
import { updateUser } from "@/store/slices/authSlice";
import { updateStoredUser } from "@/lib/utils/cookies";
import { UpdateProfilePayload } from "@/types/profile";
import { ApiError } from "@/services/api";
import { showToast } from "@/utils/toast";
import { useTenantBranding } from "@/hooks/useTenantBranding";
import { TenantDetailsSection } from "@/modules/admin/components/profile/AdminProfileSections";

import ProfileHeader from "../components/ProfileHeader";
import ProfileTabs from "../components/ProfileTabs";
import PersonalDetailsForm from "../components/PersonalDetailsForm";
import ProfileImageModal from "../components/ProfileImageModal";

/** Convert a "YYYY-MM-DD" (DateOnly) or full ISO string to "YYYY-MM-DD" for <input type="date">. */
function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  const v = value.trim();
  if (v.includes("T")) return v.split("T")[0];
  return v.slice(0, 10);
}

function normalizeGender(val?: string | null): string {
  if (!val) return "";
  const v = val.toLowerCase().trim();
  if (v === "male") return "male";
  if (v === "female") return "female";
  if (v === "prefer not to say" || v === "prefer-not-to-say")
    return "prefer-not-to-say";
  return val;
}

function normalizeQualification(val?: string | null): string {
  if (!val) return "";
  const v = val.toLowerCase().trim();
  if (
    v === "high school / ssc" ||
    v === "high school" ||
    v === "high-school" ||
    v === "below secondary / 10th"
  ) {
    return "high-school";
  }
  if (
    v === "higher secondary / hsc" ||
    v === "higher secondary" ||
    v === "higher-secondary"
  ) {
    return "higher-secondary";
  }
  if (v === "diploma") return "diploma";
  if (v === "bachelor's degree" || v === "bachelors") return "bachelors";
  if (v === "master's degree" || v === "masters") return "masters";
  if (v === "phd / doctorate" || v === "phd") return "phd";
  if (v === "other") return "other";
  return val;
}

/** Derive up-to-two-letter initials from a full name. */
function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function ProfileSkeleton() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
      {/* Header skeleton */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
        <div className="w-24 h-24 rounded-full bg-slate-200 shrink-0" />
        <div className="space-y-3 flex-1 text-center sm:text-left">
          <div className="h-6 w-48 rounded bg-slate-200 mx-auto sm:mx-0" />
          <div className="h-4 w-32 rounded bg-slate-100 mx-auto sm:mx-0" />
          <div className="flex flex-wrap gap-3 justify-center sm:justify-start pt-1">
            <div className="h-4 w-24 rounded bg-slate-100" />
            <div className="h-4 w-28 rounded bg-slate-100" />
          </div>
        </div>
      </div>

      {/* Form skeleton */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="h-6 w-40 rounded bg-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="h-10 w-full rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const ProfileView: React.FC = () => {
  const dispatch = useAppDispatch();
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { brandName, brandLogo, tenant } = useTenantBranding();

  // ── Fetch profile ──────────────────────────────────────────────────────────
  const {
    data: profileRes,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyProfile();
  const profile = profileRes?.data;
  const [activeTab, setActiveTab] = useState<"personal" | "academy">(
    "personal",
  );

  // ── Update mutation ────────────────────────────────────────────────────────
  const updateProfile = useUpdateProfile();

  // ── Personal details form ──────────────────────────────────────────────────
  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting: isSaving, isDirty },
  } = useForm<PersonalDetailsFormData>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      isWhatsAppNumber: false,
      dateOfBirth: "",
      address: "",
      gender: "",
      qualification: "",
      locationId: "",
      countryId: "",
    },
  });

  // ── Profile image state ──────────────────────────────────────────────────
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Populate form once the profile loads (or re-loads after an update).
  useEffect(() => {
    if (!profile) return;
    dispatch(
      updateUser({
        name: profile.fullName ?? "",
        avatarUrl: profile.profileImage ?? "",
      }),
    );
    if (profile.fullName || profile.profileImage) {
      updateStoredUser({
        fullName: profile.fullName ?? "",
        avatarUrl: profile.profileImage ?? "",
      });
    }
    reset({
      fullName: profile.fullName ?? "",
      phoneNumber: profile.phoneNumber ?? "",
      isWhatsAppNumber: Boolean(profile.isWhatsAppNumber),
      dateOfBirth: toDateInputValue(profile.dateOfBirth),
      address: profile.address ?? "",
      gender: normalizeGender(profile.gender),
      qualification: normalizeQualification(profile.qualification),
      locationId: profile.locationId != null ? String(profile.locationId) : "",
      countryId: "",
    });
  }, [profile, reset, dispatch]);

  // ── Derived display values ─────────────────────────────────────────────────
  const displayName = profile?.fullName?.trim() || "User";
  const initials = getInitials(displayName);

  // ── Profile image handlers ────────────────────────────────────────────────
  const handleImageSelect = (file: File) => {
    setSelectedImageFile(file);
    setIsImageModalOpen(true);
  };

  const handleSaveProfileImage = async (file: File) => {
    if (!profile) return;
    setIsUploadingImage(true);
    try {
      const payload: UpdateProfilePayload = {
        fullName: profile.fullName || displayName,
        phoneNumber: profile.phoneNumber,
        isWhatsAppNumber: profile.isWhatsAppNumber ?? false,
        dateOfBirth: profile.dateOfBirth,
        address: profile.address,
        gender: profile.gender,
        qualification: profile.qualification,
        profileImage: file,
      };

      const res = await updateProfile.mutateAsync(payload);
      const newImage = res?.data?.profileImage || profile.profileImage;

      if (newImage) {
        dispatch(
          updateUser({
            avatarUrl: newImage,
          }),
        );
        updateStoredUser({
          avatarUrl: newImage,
          profileImage: newImage,
        });
      }

      showToast.success(
        res?.message || "Profile picture updated successfully!",
      );
      setIsImageModalOpen(false);
      setSelectedImageFile(null);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to update profile picture. Please try again.";
      showToast.error(message);
    } finally {
      setIsUploadingImage(false);
    }
  };

  // ── Submit handler ─────────────────────────────────────────────────────────
  const onPersonalSubmit = async (data: PersonalDetailsFormData) => {
    try {
      const payload: UpdateProfilePayload = {
        fullName: data.fullName.trim(),
        phoneNumber: data.phoneNumber.trim(),
        isWhatsAppNumber: Boolean(data.isWhatsAppNumber),
        dateOfBirth: data.dateOfBirth
          ? `${data.dateOfBirth}T00:00:00.000Z`
          : null,
        address: data.address.trim(),
        gender: data.gender,
        qualification: data.qualification,
        locationId: data.locationId ? Number(data.locationId) : null,
        countryId: data.countryId ? Number(data.countryId) : null,
      };

      // Debug API payload
      console.log("Profile Update Payload:", payload);

      const res = await updateProfile.mutateAsync(payload);

      dispatch(updateUser({ name: data.fullName }));
      updateStoredUser({ fullName: data.fullName });
      reset(data);

      showToast.success(res?.message || "Profile updated successfully!");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to update profile. Please try again.";

      showToast.error(message);
    }
  };
  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return <ProfileSkeleton />;
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (isError || !profile) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-rose-500" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">
              Couldn&apos;t load your profile
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {error?.message ?? "Something went wrong. Please try again."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ProfileHeader
        fullName={displayName}
        initials={initials}
        role={profile.roleName || "Learner"}
        email={profile.email}
        location={profile.address ?? null}
        profileImage={profile.profileImage}
        studentId={profile.userId.slice(0, 8).toUpperCase()}
        onImageSelect={handleImageSelect}
        isUploadingImage={isUploadingImage}
      />

      {/* Profile picture preview & confirmation modal */}
      <ProfileImageModal
        isOpen={isImageModalOpen}
        onClose={() => {
          if (!isUploadingImage) {
            setIsImageModalOpen(false);
            setSelectedImageFile(null);
          }
        }}
        file={selectedImageFile}
        onSave={handleSaveProfileImage}
        isSaving={isUploadingImage}
        onFileChange={(newFile) => setSelectedImageFile(newFile)}
      />

      {/* Single tab — personal only */}
      <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "personal" ? (
        <PersonalDetailsForm
          register={register}
          errors={errors}
          control={control}
          setValue={setValue}
          isSubmitting={isSaving || updateProfile.isPending}
          isDirty={isDirty}
          onSubmit={handleSubmit(onPersonalSubmit)}
          email={profile.email}
          dialCode={profile.countryDialCode}
          initialLocationName={profile.locationName}
        />
      ) : (
        <TenantDetailsSection
          tenantName={tenant?.academyName || brandName}
          tenantLogo={brandLogo}
          tenantSlug={tenant?.slug || slug}
        />
      )}
    </div>
  );
};

export default ProfileView;
