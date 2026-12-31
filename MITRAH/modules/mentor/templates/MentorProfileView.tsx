"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Building2,
  Loader2,
  RotateCcw,
  Save,
  UserRound,
} from "lucide-react";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import { useMyProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useMentorOverview } from "@/hooks/useDashboard";
import {
  personalDetailsSchema,
  type PersonalDetailsFormData,
} from "@/schemas/profile.schema";
import { ApiError } from "@/services/api";
import { useAppDispatch } from "@/store/hooks";
import { useParams } from "next/navigation";
import { useTenantBranding } from "@/hooks/useTenantBranding";
import { showToast } from "@/utils/toast";
import ProfileHeader from "@/modules/profile/components/ProfileHeader";
import ProfileImageModal from "@/modules/profile/components/ProfileImageModal";
import {
  AdminPersonalSection,
  TenantDetailsSection,
} from "@/modules/admin/components/profile/AdminProfileSections";
import {
  getProfileInitials,
  mapProfileToFormValues,
  syncMentorAuthProfile,
} from "../utils/formatters";

type MentorProfileTab = "personal" | "academy";

const MENTOR_PROFILE_TABS: TabItem<MentorProfileTab>[] = [
  {
    id: "personal",
    label: "Personal details",
    icon: <UserRound className="h-4 w-4" />,
  },
  {
    id: "academy",
    label: "Academy details",
    icon: <Building2 className="h-4 w-4" />,
  },
];

const EMPTY_FORM_DEFAULTS: PersonalDetailsFormData = {
  fullName: "",
  phoneNumber: "",
  countryId: "",
  isWhatsAppNumber: false,
  dateOfBirth: "",
  address: "",
  gender: "",
  qualification: "",
};

function getErrorMessage(cause: unknown, fallback: string) {
  return cause instanceof ApiError ? cause.message : fallback;
}

export default function MentorProfileView() {
  const dispatch = useAppDispatch();
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { brandName, brandLogo, tenant } = useTenantBranding();
  const { data, isLoading, isError, error, refetch } = useMyProfile();
  const profile = data?.data;
  const { data: overviewRes } = useMentorOverview(
    { upcomingLimit: 10 },
    { staleTime: 300_000, retry: false },
  );
  const mentorOverview = overviewRes?.data;
  const updateProfile = useUpdateProfile();

  const [activeTab, setActiveTab] = useState<MentorProfileTab>("personal");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoSaving, setPhotoSaving] = useState(false);

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PersonalDetailsFormData>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: EMPTY_FORM_DEFAULTS,
  });

  const watchedFullName = useWatch({ control, name: "fullName" });
  const watchedAddress = useWatch({ control, name: "address" });

  useEffect(() => {
    if (!profile) return;
    syncMentorAuthProfile(dispatch, profile);
    reset({
      ...mapProfileToFormValues(profile),
      countryId: "",
    });
  }, [profile, reset, dispatch]);

  const saveProfile = async (values: PersonalDetailsFormData) => {
    if (!profile) return;
    try {
      const response = await updateProfile.mutateAsync({
        fullName: values.fullName.trim(),
        phoneNumber: values.phoneNumber.trim(),
        countryId: values.countryId ? Number(values.countryId) : null,
        isWhatsAppNumber: values.isWhatsAppNumber,
        dateOfBirth: values.dateOfBirth
          ? `${values.dateOfBirth}T00:00:00.000Z`
          : null,
        address: values.address.trim(),
        gender: values.gender,
        qualification: values.qualification,
      });
      syncMentorAuthProfile(dispatch, {
        fullName: values.fullName.trim(),
        email: profile.email,
        profileImage: response?.data?.profileImage ?? profile.profileImage,
      });
      reset(values);
      showToast.success(response?.message || "Profile changes saved.");
    } catch (cause) {
      showToast.error(
        getErrorMessage(cause, "Unable to save your profile changes."),
      );
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    void handleSubmit(saveProfile, () => setActiveTab("personal"))(event);
  };

  const savePhoto = async (file: File) => {
    if (!profile) return;
    setPhotoSaving(true);
    try {
      const response = await updateProfile.mutateAsync({
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber,
        isWhatsAppNumber: Boolean(profile.isWhatsAppNumber),
        dateOfBirth: profile.dateOfBirth,
        address: profile.address,
        gender: profile.gender,
        qualification: profile.qualification,
        profileImage: file,
      });
      const newImage = response?.data?.profileImage || profile.profileImage;
      if (newImage) {
        syncMentorAuthProfile(dispatch, {
          fullName: profile.fullName,
          email: profile.email,
          profileImage: newImage,
        });
      }
      showToast.success("Profile photo updated.");
      setPhotoModalOpen(false);
      setSelectedPhoto(null);
    } catch (cause) {
      showToast.error(
        getErrorMessage(cause, "Unable to update your profile photo."),
      );
    } finally {
      setPhotoSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading profile...</p>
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
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const displayName = watchedFullName?.trim() || profile.fullName || "Mentor";
  const displayLocation =
    watchedAddress?.trim() ||
    profile.address ||
    mentorOverview?.locationName ||
    profile.locationName ||
    null;
  const mentorId =
    mentorOverview?.mentorCode ||
    profile.mentorCode ||
    (profile.userId
      ? profile.userId.slice(0, 8).toUpperCase()
      : "Not available");
  const hasUnsavedChanges = isDirty;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-violet-700">
          Account settings
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Mentor profile
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          Manage your personal details and account information.
        </p>
      </div>

      <ProfileHeader
        fullName={displayName}
        initials={getProfileInitials(displayName)}
        role={profile.roleName || "Mentor"}
        email={profile.email}
        location={displayLocation}
        studentId={mentorId}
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
        tabs={MENTOR_PROFILE_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="underline"
        className="overflow-x-auto [&>button]:whitespace-nowrap"
      />

      <form onSubmit={handleFormSubmit} className="space-y-6">
        {activeTab === "personal" && (
          <AdminPersonalSection
            register={register}
            control={control}
            setValue={setValue}
            email={profile.email}
            dialCode={profile.countryDialCode}
            errors={
              errors as Partial<
                Record<keyof PersonalDetailsFormData, { message?: string }>
              >
            }
          />
        )}
        {activeTab === "academy" && (
          <TenantDetailsSection
            tenantName={tenant?.academyName || brandName}
            tenantLogo={brandLogo}
            tenantSlug={tenant?.slug || slug}
          />
        )}
        {activeTab === "personal" && (
          <div className="sticky bottom-3 z-10 flex justify-end rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
            <button
              type="submit"
              disabled={
                isSubmitting || updateProfile.isPending || !hasUnsavedChanges
              }
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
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
