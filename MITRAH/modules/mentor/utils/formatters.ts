import { useMemo, useSyncExternalStore } from "react";
import { getUserData, updateStoredUser } from "@/lib/utils/cookies";
import type { AdminEmploymentDetails } from "@/modules/admin/components/profile/AdminProfileSections";
import type { PersonalDetailsFormData } from "@/schemas/profile.schema";
import { updateUser } from "@/store/slices/authSlice";
import type { AppDispatch } from "@/store";
import type { UserProfileDto } from "@/types/profile";
import type { ScheduledClass } from "@/types/scheduleClass";

const emptySubscribe = () => () => {};
const getServerEmptyUser = () => "";

function getCookieUserSnapshot(): string {
  const user = getUserData();
  if (!user) return "";
  return JSON.stringify({
    fullName: user.fullName ?? "",
    email: user.email ?? "",
  });
}

/**
 * Safely reads cookie user details after SSR hydration without causing hydration mismatches.
 */
export function useMentorCookieUser(): {
  fullName?: string;
  email?: string;
} | null {
  const snapshot = useSyncExternalStore(
    emptySubscribe,
    getCookieUserSnapshot,
    getServerEmptyUser,
  );
  return useMemo(() => {
    if (!snapshot) return null;
    try {
      return JSON.parse(snapshot) as { fullName?: string; email?: string };
    } catch {
      return null;
    }
  }, [snapshot]);
}

/**
 * Formats an HH:mm 24-hour string into a 12-hour AM/PM label.
 */
export function formatTime12h(timeStr?: string | null): string {
  if (!timeStr) return "—";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr ?? "00"} ${period}`;
}

/**
 * Formats an ISO date string into a readable short label.
 */
export function formatDateLabel(
  dateStr?: string | null,
  includeYear = false,
): string {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

/**
 * Formats a date into a compact `DD MMM YYYY` display label.
 */
export function formatCompactDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr.slice(0, 10);
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const QUALIFICATION_ALIASES: Record<string, string> = {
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

/**
 * Normalizes backend gender labels into form option values.
 */
export function normalizeProfileGender(value?: string | null): string {
  const normalized = value?.toLowerCase().trim();
  if (normalized === "prefer not to say") return "prefer-not-to-say";
  return normalized ?? "";
}

/**
 * Normalizes backend qualification labels into form option values.
 */
export function normalizeProfileQualification(value?: string | null): string {
  const normalized = value?.toLowerCase().trim();
  return normalized ? (QUALIFICATION_ALIASES[normalized] ?? normalized) : "";
}

export const MENTOR_EMPLOYMENT_STORAGE_KEY = "mitrah.mentor-employment-profile";

export const EMPTY_MENTOR_EMPLOYMENT: AdminEmploymentDetails = {
  designation: "",
  department: "",
  employeeId: "",
  joiningDate: "",
  experience: "",
};

/**
 * Loads mentor browser-stored employment details with optional joining date default.
 */
export function loadMentorEmployment(
  defaultJoining = "",
): AdminEmploymentDetails {
  try {
    const saved = localStorage.getItem(MENTOR_EMPLOYMENT_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      ...EMPTY_MENTOR_EMPLOYMENT,
      joiningDate: defaultJoining,
      ...parsed,
    };
  } catch {
    return { ...EMPTY_MENTOR_EMPLOYMENT, joiningDate: defaultJoining };
  }
}

/**
 * Maps GET /Dashboard/me profile response to PersonalDetailsFormData values.
 */
export function mapProfileToFormValues(
  profile: UserProfileDto,
): PersonalDetailsFormData {
  return {
    fullName: profile.fullName ?? "",
    phoneNumber: profile.phoneNumber ?? "",
    isWhatsAppNumber: Boolean(profile.isWhatsAppNumber),
    dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : "",
    address: profile.address ?? profile.locationName ?? "",
    gender: normalizeProfileGender(profile.gender),
    qualification: normalizeProfileQualification(profile.qualification),
  };
}

/**
 * Syncs fetched /me profile details into Redux auth state and persisted cookies.
 */
export function syncMentorAuthProfile(
  dispatch: AppDispatch,
  profile: Pick<UserProfileDto, "fullName" | "email" | "profileImage">,
) {
  dispatch(
    updateUser({
      name: profile.fullName ?? "",
      email: profile.email ?? "",
      avatarUrl: profile.profileImage ?? "",
    }),
  );
  updateStoredUser({
    fullName: profile.fullName ?? "",
    email: profile.email ?? "",
    avatarUrl: profile.profileImage ?? "",
    profileImage: profile.profileImage ?? "",
  });
}

const getServerToday = () => "";
const getLocalTodayIso = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

/**
 * Safely resolves today's local YYYY-MM-DD date on the client without SSR prerender issues.
 */
export function useClientTodayIso(): string {
  return useSyncExternalStore(emptySubscribe, getLocalTodayIso, getServerToday);
}

/**
 * Normalizes backend ScheduledClass DTO fields to UI-friendly location/meetingLink/mentorName fields.
 */
export function normalizeScheduledClass(cls: ScheduledClass): ScheduledClass {
  return {
    ...cls,
    meetingLink: cls.meetingLink ?? cls.meetingUrl ?? undefined,
    location: cls.location ?? cls.classLocationName ?? undefined,
    mentorName: cls.mentorName || "Mentor",
  };
}

/**
 * Builds up-to-two-letter initials from a display name.
 */
export function getProfileInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "M"
  );
}

/**
 * Maps ScheduledClass status to Mentor Portal display label and badge classes.
 */
export function getScheduleStatusStyle(status: ScheduledClass["status"]) {
  switch (status) {
    case "Scheduled":
      return {
        label: "Scheduled",
        className: "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    case "Live":
      return {
        label: "Live",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "Completed":
      return {
        label: "Completed",
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "Cancelled":
      return {
        label: "Cancelled",
        className: "bg-rose-50 text-rose-700 border-rose-200",
      };
  }
}
