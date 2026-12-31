import {
  extractTenantSlug,
  stripTenantSlug,
  withTenantSlug,
} from "@/lib/utils/tenantUrl";

export type PortalRoleScope = "admin" | "mentor" | "student";

const ROUTE_BY_ROLE: Record<
  PortalRoleScope,
  { attendance: string; calendar: string }
> = {
  admin: { attendance: "/admin/attendance", calendar: "/admin/calendar" },
  mentor: { attendance: "/mentor/attendance", calendar: "/mentor/calendar" },
  student: { attendance: "/attendance", calendar: "/calendar" },
};

/**
 * Infers the active portal role scope from the current pathname, stripping
 * any leading tenant slug first.
 */
export function detectPortalRole(pathname?: string | null): PortalRoleScope {
  if (!pathname) return "student";
  const slug = extractTenantSlug(pathname);
  const normalized = stripTenantSlug(pathname, slug);
  if (normalized.startsWith("/admin") || normalized.startsWith("/superadmin")) {
    return "admin";
  }
  if (normalized.startsWith("/mentor")) {
    return "mentor";
  }
  return "student";
}

function buildPortalPath(
  target: "attendance" | "calendar",
  pathname?: string | null,
  query?: Record<string, string | null | undefined>,
  roleOverride?: PortalRoleScope,
): string {
  const slug = extractTenantSlug(pathname);
  const role = roleOverride ?? detectPortalRole(pathname);
  const scopedPath = withTenantSlug(ROUTE_BY_ROLE[role][target], slug);

  if (!query) return scopedPath;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    const trimmed = value?.trim();
    if (trimmed) {
      search.set(key, trimmed);
    }
  }
  const qs = search.toString();
  return qs ? `${scopedPath}?${qs}` : scopedPath;
}

/**
 * Builds the tenant- and role-aware Calendar route, optionally focusing a
 * `YYYY-MM-DD` date via `?date=` and a specific session via `?classId=`.
 */
export function getCalendarPath(
  pathname?: string | null,
  params?: { date?: string | null; classId?: string | null },
  roleOverride?: PortalRoleScope,
): string {
  const isoDate = params?.date?.slice(0, 10);
  const validDate =
    isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : undefined;
  const cleanClassId = params?.classId?.trim() || undefined;
  return buildPortalPath(
    "calendar",
    pathname,
    validDate || cleanClassId
      ? { date: validDate, classId: cleanClassId }
      : undefined,
    roleOverride,
  );
}

/**
 * Builds the tenant- and role-aware Attendance route, optionally pre-selecting
 * a batch via `?batchId=`, a `YYYY-MM-DD` date via `?date=`, and a specific
 * session via `?classId=`.
 */
export function getAttendancePath(
  pathname?: string | null,
  params?: {
    batchId?: string | null;
    date?: string | null;
    classId?: string | null;
  },
  roleOverride?: PortalRoleScope,
): string {
  const cleanBatchId = params?.batchId?.trim() || undefined;
  const isoDate = params?.date?.slice(0, 10);
  const validDate =
    isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : undefined;
  const cleanClassId = params?.classId?.trim() || undefined;
  return buildPortalPath(
    "attendance",
    pathname,
    cleanBatchId || validDate || cleanClassId
      ? { batchId: cleanBatchId, date: validDate, classId: cleanClassId }
      : undefined,
    roleOverride,
  );
}
