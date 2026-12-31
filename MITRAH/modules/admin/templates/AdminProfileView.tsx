"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Building2,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import { useMyProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useTenantBranding } from "@/hooks/useTenantBranding";
import {
  personalDetailsSchema,
  type PersonalDetailsFormData,
} from "@/schemas/profile.schema";
import type { UpdateProfilePayload } from "@/types/profile";
import { ApiError } from "@/services/api";
import { showToast } from "@/utils/toast";
import ProfileHeader from "@/modules/profile/components/ProfileHeader";
import ProfileImageModal from "@/modules/profile/components/ProfileImageModal";
import {
  AccountSecuritySection,
  AdminPersonalSection,
  TenantDetailsSection,
} from "@/modules/admin/components/profile/AdminProfileSections";
import { toPascalCase } from "@/utils/formatters";

type AdminProfileTab = "personal" | "tenant" | "security";

const ADMIN_PROFILE_TABS: TabItem<AdminProfileTab>[] = [
  {
    id: "personal",
    label: "Personal details",
    icon: <UserRound className="h-4 w-4" />,
  },
  {
    id: "tenant",
    label: "Tenant details",
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    id: "security",
    label: "Account & security",
    icon: <ShieldCheck className="h-4 w-4" />,
  },
];

function normalizeGender(value?: string | null) {
  const normalized = value?.toLowerCase().trim();
  if (normalized === "prefer not to say") return "prefer-not-to-say";
  return normalized ?? "";
}

function normalizeQualification(value?: string | null) {
  const normalized = value?.toLowerCase().trim();
  const aliases: Record<string, string> = {
    "high school / ssc": "high-school",
    "high school": "high-school",
    "higher secondary / hsc": "higher-secondary",
    "higher secondary": "higher-secondary",
    "bachelor's degree": "bachelors",
    bachelors: "bachelors",
    "master's degree": "masters",
    masters: "masters",
    "phd / doctorate": "phd",
    phd: "phd",
  };
  return normalized ? (aliases[normalized] ?? normalized) : "";
}

function dateValue(value?: string | null) {
  return value ? value.slice(0, 10) : "";
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "A"
  );
}

export default function AdminProfileView() {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { brandName, brandLogo, tenant } = useTenantBranding();
  const { data, isLoading, isError, error, refetch } = useMyProfile();
  const profile = data?.data;
  const updateProfile = useUpdateProfile();
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminProfileTab>("personal");
  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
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
      phoneCountryId: "",
      stateId: "",
      cityId: "",
    },
  });

  useEffect(() => {
    if (!profile) return;
    reset({
      fullName: profile.fullName ?? "",
      phoneNumber: profile.phoneNumber ?? "",
      isWhatsAppNumber: Boolean(profile.isWhatsAppNumber),
      dateOfBirth: dateValue(profile.dateOfBirth),
      address: profile.address ?? "",
      gender: normalizeGender(profile.gender),
      qualification: normalizeQualification(profile.qualification),
      locationId: profile.locationId != null ? String(profile.locationId) : "",
      countryId: profile.countryId != null ? String(profile.countryId) : "",
      phoneCountryId: "",
      stateId: profile.stateId != null ? String(profile.stateId) : "",
      cityId: profile.cityId != null ? String(profile.cityId) : "",
    });
  }, [profile, reset]);

  const saveProfile = async (values: PersonalDetailsFormData) => {
    if (!profile) return;
    try {
      const payload: UpdateProfilePayload = {
        fullName: values.fullName.trim(),
        phoneNumber: values.phoneNumber.trim(),
        isWhatsAppNumber: values.isWhatsAppNumber,
        dateOfBirth: values.dateOfBirth
          ? `${values.dateOfBirth}T00:00:00.000Z`
          : null,
        address: values.address.trim(),
        gender: values.gender,
        qualification: values.qualification,
        locationId: values.locationId
          ? Number(values.locationId)
          : (profile.locationId ?? null),
        countryId: values.countryId ? Number(values.countryId) : null,
        stateId: values.stateId ? Number(values.stateId) : null,
        cityId: values.cityId ? Number(values.cityId) : null,
      };
      const response = await updateProfile.mutateAsync(payload);
      reset(values);
      showToast.success(response?.message || "Profile changes saved.");
    } catch (cause) {
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Unable to save your profile changes.";
      showToast.error(message);
    }
  };

  const savePhoto = async (file: File) => {
    if (!profile) return;
    setPhotoSaving(true);
    try {
      await updateProfile.mutateAsync({
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber,
        isWhatsAppNumber: Boolean(profile.isWhatsAppNumber),
        dateOfBirth: profile.dateOfBirth,
        address: profile.address,
        gender: profile.gender,
        qualification: profile.qualification,
        locationId: profile.locationId ?? null,
        profileImage: file,
      });
      showToast.success("Profile photo updated.");
      setPhotoModalOpen(false);
      setSelectedPhoto(null);
    } catch (cause) {
      showToast.error(
        cause instanceof ApiError
          ? cause.message
          : "Unable to update your profile photo.",
      );
    } finally {
      setPhotoSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-48 rounded-3xl bg-slate-200" />
        <div className="h-80 rounded-2xl bg-white" />
        <div className="h-64 rounded-2xl bg-white" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 font-bold text-slate-900">
            Could not load your profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {error?.message || "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const displayName = toPascalCase(profile.fullName) || "Administrator";
  const adminId = profile.userId
    ? profile.userId.slice(0, 8).toUpperCase()
    : "Not available";
  const errorsByField = errors as Partial<
    Record<keyof PersonalDetailsFormData, { message?: string }>
  >;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-violet-700">
          Account settings
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Admin profile
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          Manage your profile, employment information, and account security.
        </p>
      </div>

      <ProfileHeader
        fullName={displayName}
        initials={initials(displayName)}
        role={profile.roleName || "Administrator"}
        email={profile.email}
        location={profile.address}
        studentId={adminId}
        profileImage={profile.profileImage}
        onImageSelect={(file) => {
          setSelectedPhoto(file);
          setPhotoModalOpen(true);
        }}
        isUploadingImage={photoSaving}
      />
      <ProfileImageModal
        isOpen={photoModalOpen}
        onClose={() => {
          if (!photoSaving) {
            setPhotoModalOpen(false);
            setSelectedPhoto(null);
          }
        }}
        file={selectedPhoto}
        onSave={savePhoto}
        isSaving={photoSaving}
        onFileChange={setSelectedPhoto}
      />

      <Tabs
        tabs={ADMIN_PROFILE_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="underline"
        className="overflow-x-auto [&>button]:whitespace-nowrap"
      />

      <form onSubmit={handleSubmit(saveProfile)} className="space-y-6">
        {activeTab === "personal" && (
          <AdminPersonalSection
            register={register}
            control={control}
            setValue={setValue}
            email={profile.email}
            dialCode={profile.countryDialCode}
            locationName={profile.locationName || profile.locationCode}
            isAdmin={true}
            errors={errorsByField}
          />
        )}
        {activeTab === "tenant" && (
          <TenantDetailsSection
            tenantName={tenant?.academyName || brandName}
            tenantLogo={brandLogo}
            tenantSlug={tenant?.slug || slug}
            tab={activeTab === "tenant"}
          />
        )}
        {activeTab === "security" && (
          <AccountSecuritySection
            status={profile.isActive ? "Active" : "Inactive"}
            approvalStatus={profile.approvalStatus}
            authProvider={profile.authProvider}
            createdAt={formatDate(profile.createdAt)}
            updatedAt={formatDate(profile.updatedAt)}
            changePasswordHref={
              slug ? `/${slug}/admin/change-password` : "/admin/change-password"
            }
          />
        )}
        {activeTab === "personal" && (
          <div className="sticky bottom-3 z-10 flex justify-end rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
            <button
              type="submit"
              disabled={isSubmitting || updateProfile.isPending || !isDirty}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting || updateProfile.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving changes…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save changes
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
