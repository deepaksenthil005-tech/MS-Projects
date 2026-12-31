import type { BadgeProps } from "@/components/ui";
import type { AttendanceStatusName } from "@/types/attendance";

export interface AttendanceStatusStyle {
  badgeVariant: NonNullable<BadgeProps["variant"]>;
  badge: string;
  activeButton: string;
  idleButton: string;
  checkboxChecked: string;
  checkboxUnchecked: string;
  checkboxRowTint: string;
  dot: string;
  shortLabel: string;
}

export function getAttendanceStatusStyle(
  statusName?: AttendanceStatusName | null,
): AttendanceStatusStyle {
  const normalized = (statusName ?? "").trim().toLowerCase();

  switch (normalized) {
    case "present":
      return {
        badgeVariant: "success",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        activeButton:
          "bg-emerald-600 text-white border-emerald-600 shadow-xs shadow-emerald-600/20",
        idleButton:
          "bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700",
        checkboxChecked:
          "bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-600/25",
        checkboxUnchecked:
          "bg-white border-slate-300 group-hover:border-emerald-500 group-hover:bg-emerald-50/60",
        checkboxRowTint:
          "bg-emerald-50/80 border-emerald-200 text-emerald-800",
        dot: "bg-emerald-500",
        shortLabel: "P",
      };
    case "late":
      return {
        badgeVariant: "warning",
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        activeButton:
          "bg-amber-500 text-white border-amber-500 shadow-xs shadow-amber-500/20",
        idleButton:
          "bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-700",
        checkboxChecked:
          "bg-amber-500 border-amber-500 text-white shadow-xs shadow-amber-500/25",
        checkboxUnchecked:
          "bg-white border-slate-300 group-hover:border-amber-500 group-hover:bg-amber-50/60",
        checkboxRowTint:
          "bg-amber-50/80 border-amber-200 text-amber-800",
        dot: "bg-amber-500",
        shortLabel: "L",
      };
    case "absent":
      return {
        badgeVariant: "danger",
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        activeButton:
          "bg-rose-600 text-white border-rose-600 shadow-xs shadow-rose-600/20",
        idleButton:
          "bg-white text-slate-600 border-slate-200 hover:border-rose-300 hover:bg-rose-50/70 hover:text-rose-700",
        checkboxChecked:
          "bg-rose-600 border-rose-600 text-white shadow-xs shadow-rose-600/25",
        checkboxUnchecked:
          "bg-white border-slate-300 group-hover:border-rose-500 group-hover:bg-rose-50/60",
        checkboxRowTint:
          "bg-rose-50/80 border-rose-200 text-rose-800",
        dot: "bg-rose-500",
        shortLabel: "A",
      };
    case "excused":
      return {
        badgeVariant: "primary",
        badge: "bg-sky-50 text-sky-700 border-sky-200",
        activeButton:
          "bg-sky-600 text-white border-sky-600 shadow-xs shadow-sky-600/20",
        idleButton:
          "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:bg-sky-50/70 hover:text-sky-700",
        checkboxChecked:
          "bg-sky-600 border-sky-600 text-white shadow-xs shadow-sky-600/25",
        checkboxUnchecked:
          "bg-white border-slate-300 group-hover:border-sky-500 group-hover:bg-sky-50/60",
        checkboxRowTint:
          "bg-sky-50/80 border-sky-200 text-sky-800",
        dot: "bg-sky-500",
        shortLabel: "E",
      };
    default:
      return {
        badgeVariant: "neutral",
        badge: "bg-slate-100 text-slate-600 border-slate-200",
        activeButton: "bg-indigo-600 text-white border-indigo-600",
        idleButton:
          "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60",
        checkboxChecked:
          "bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-600/25",
        checkboxUnchecked:
          "bg-white border-slate-300 group-hover:border-indigo-500 group-hover:bg-indigo-50/60",
        checkboxRowTint:
          "bg-indigo-50/80 border-indigo-200 text-indigo-800",
        dot: "bg-slate-400",
        shortLabel: "?",
      };
  }
}

export function getAttendancePercentageStyle(percentage: number): {
  text: string;
  barGradient: string;
  badgeVariant: NonNullable<BadgeProps["variant"]>;
} {
  if (percentage >= 85) {
    return {
      text: "text-emerald-700",
      barGradient: "from-emerald-500 to-teal-500",
      badgeVariant: "success",
    };
  }
  if (percentage >= 70) {
    return {
      text: "text-amber-700",
      barGradient: "from-amber-500 to-orange-500",
      badgeVariant: "warning",
    };
  }
  return {
    text: "text-rose-700",
    barGradient: "from-rose-500 to-pink-500",
    badgeVariant: "danger",
  };
}

export function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function formatAttendanceDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const isoDay = dateStr.slice(0, 10);
  const parsed = new Date(`${isoDay}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDay;
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime12h(timeStr?: string | null): string {
  if (!timeStr) return "—";
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${period}`;
}

export function formatDateTimeShort(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function toIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getCurrentWeekDateRange(): {
  fromDate: string;
  toDate: string;
} {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMonday,
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );
  return {
    fromDate: toIsoDateLocal(monday),
    toDate: toIsoDateLocal(sunday),
  };
}

export function getCurrentMonthDateRange(): {
  fromDate: string;
  toDate: string;
} {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    fromDate: toIsoDateLocal(firstDay),
    toDate: toIsoDateLocal(lastDay),
  };
}

export function getDateBadgeParts(dateStr?: string | null): {
  month: string;
  day: string;
  weekday: string;
} {
  if (!dateStr) return { month: "—", day: "—", weekday: "" };
  const isoDay = dateStr.slice(0, 10);
  const parsed = new Date(`${isoDay}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { month: isoDay.slice(5, 7), day: isoDay.slice(8, 10), weekday: "" };
  }
  return {
    month: parsed
      .toLocaleDateString("en-US", { month: "short" })
      .toUpperCase(),
    day: String(parsed.getDate()).padStart(2, "0"),
    weekday: parsed.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

export function getStatusAccentBorder(
  statusName?: AttendanceStatusName | null,
): string {
  switch ((statusName ?? "").trim().toLowerCase()) {
    case "present":
      return "border-l-4 border-l-emerald-500";
    case "late":
      return "border-l-4 border-l-amber-500";
    case "absent":
      return "border-l-4 border-l-rose-500";
    case "excused":
      return "border-l-4 border-l-sky-500";
    default:
      return "border-l-4 border-l-slate-300";
  }
}
