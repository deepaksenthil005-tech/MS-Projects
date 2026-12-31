import { API_BASE_URL } from "@/lib/config";
import type { TenantDto } from "@/types/tenant";

/** Resolves an optional API base origin without the trailing `/api/v1` suffix. */
function getApiOrigin(): string {
  return API_BASE_URL.replace(/\/api\/v1\/?$/i, "");
}

/** Resolves a tenant logo path or URL so only valid image URLs/data URIs render. */
export function resolveTenantLogoUrl(logo?: string | null): string | undefined {
  const trimmed = logo?.trim();
  if (
    !trimmed ||
    trimmed.toLowerCase() === "string" ||
    trimmed.toLowerCase() === "null" ||
    trimmed.toLowerCase() === "undefined" ||
    /[<>]/.test(trimmed)
  ) {
    return undefined;
  }

  if (/^data:/i.test(trimmed)) {
    const compact = trimmed.replace(/\s+/g, "");
    if (
      /^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{16,}$/i.test(compact)
    ) {
      return compact;
    }
    return undefined;
  }

  if (/^(https?:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${getApiOrigin()}${normalizedPath}`;
}

/** Returns a human-readable label for a tenant logo without exposing raw Base64 data. */
export function getTenantLogoLabel(logo?: string | null): string {
  const trimmed = logo?.trim();
  if (!trimmed) return "Tenant logo";

  const dataMatch = /^data:image\/([a-z0-9.+-]+)/i.exec(trimmed);
  if (dataMatch) {
    return `${dataMatch[1].toUpperCase()} image uploaded`;
  }

  const fileName = trimmed.split("/").pop()?.split("?")[0];
  return fileName || "Uploaded tenant logo";
}

/** Builds 2-letter uppercase initials for a tenant name. */
export function getTenantInitials(name?: string | null): string {
  if (!name) return "TN";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/** Joins the primary contact first and last name cleanly. */
export function getTenantContactName(
  tenant: Pick<TenantDto, "primaryContactFirstName" | "primaryContactLastName">,
): string {
  const full = [tenant.primaryContactFirstName, tenant.primaryContactLastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return full || "—";
}

/** Formats city, state, and country into a single readable location string. */
export function getTenantLocation(
  tenant: Pick<TenantDto, "city" | "state" | "country">,
): string {
  const parts = [tenant.city, tenant.state, tenant.country]
    .map((part) => part?.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

/** Formats an ISO timestamp into a readable date string. */
export function formatTenantDate(
  dateStr?: string | null,
  withTime = false,
): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  return parsed.toLocaleDateString(
    "en-IN",
    withTime
      ? {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }
      : {
          day: "numeric",
          month: "short",
          year: "numeric",
        },
  );
}

/** Formats an ISO timestamp into a compact relative label relative to `referenceMs`. */
export function formatTenantRelativeTime(
  dateStr?: string | null,
  referenceMs?: number,
): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "—";

  if (!referenceMs) {
    return formatTenantDate(dateStr);
  }

  const diffSeconds = Math.max(
    0,
    Math.floor((referenceMs - parsed.getTime()) / 1000),
  );
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatTenantDate(dateStr);
}

export interface MonthlyTenantPoint {
  key: string;
  label: string;
  total: number;
  active: number;
  inactive: number;
}

/** Aggregates fetched tenant records into chronological monthly buckets for charting. */
export function buildMonthlyTenantSeries(
  tenants: TenantDto[],
  monthsCount: number,
  referenceDate: Date,
): MonthlyTenantPoint[] {
  const buckets = new Map<string, MonthlyTenantPoint>();
  const orderedKeys: string[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - i,
      1,
    );
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    orderedKeys.push(key);
    buckets.set(key, { key, label, total: 0, active: 0, inactive: 0 });
  }

  for (const tenant of tenants) {
    if (!tenant.createdDate) continue;
    const created = new Date(tenant.createdDate);
    if (Number.isNaN(created.getTime())) continue;
    const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (tenant.isActive) {
      bucket.active += 1;
    } else {
      bucket.inactive += 1;
    }
  }

  return orderedKeys.map((k) => buckets.get(k)!);
}
