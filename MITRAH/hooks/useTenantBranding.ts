"use client";

import { useEffect, useState } from "react";
import { getUserData } from "@/lib/utils/cookies";
import { usePublicTenant } from "@/hooks/useTenants";
import {
  getTenantInitials,
  resolveTenantLogoUrl,
} from "@/modules/superadmin/utils/tenantDisplay";
import type { PublicTenantDto } from "@/types/tenant";

const NON_TENANT_SEGMENTS = new Set([
  "api",
  "admin",
  "superadmin",
  "mentor",
  "sign-in",
  "signin",
  "login",
  "register",
  "signup",
  "forgot-password",
  "reset-password",
  "dashboard",
  "courses",
  "profile",
  "resources",
  "explore",
  "my-learning",
  "schedule-classes",
  "change-password",
  "terms",
  "privacy",
  "tenant-not-found",
  "oauth-registration",
  "oauth",
  "auth",
  "unauthorized",
]);

function extractSlugFromPath(pathname: string | null): string | undefined {
  if (!pathname) return undefined;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return undefined;
  const first = segments[0].toLowerCase();
  if (NON_TENANT_SEGMENTS.has(first)) return undefined;
  return segments[0];
}

export interface TenantBranding {
  brandName: string;
  brandLogo: string | undefined;
  brandInitials: string;
  isTenantBranded: boolean;
  isLoading: boolean;
  tenant: PublicTenantDto | null;
}

export function useTenantBranding(pathname?: string): TenantBranding {
  const [clientPathname, setClientPathname] = useState<string>("");
  const [storedSlug, setStoredSlug] = useState<string | undefined>(undefined);
  const [hasResolvedContext, setHasResolvedContext] = useState<boolean>(false);

  const resolvedPathname = pathname || clientPathname;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const currentPath =
        pathname ||
        (typeof window !== "undefined" ? window.location.pathname : "");
      if (!pathname && currentPath) {
        setClientPathname(currentPath);
      }

      const user = getUserData();
      const isSuperAdmin = user?.role?.toLowerCase() === "superadmin";
      setStoredSlug(!isSuperAdmin && user?.tenantSlug ? user.tenantSlug : undefined);
      setHasResolvedContext(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const isSuperAdminPath =
    resolvedPathname.startsWith("/superadmin") ||
    resolvedPathname.startsWith("/admin/administrators");

  const pathSlug = isSuperAdminPath
    ? undefined
    : extractSlugFromPath(resolvedPathname);
  const effectiveSlug = isSuperAdminPath ? undefined : (pathSlug ?? storedSlug);

  const {
    data: publicTenantRes,
    isLoading: isQueryLoading,
    error: queryError,
  } = usePublicTenant(effectiveSlug);
  const tenant = publicTenantRes?.data ?? null;
  const isNotFoundError = queryError?.statusCode === 404;

  // Before the client pathname/session context has resolved, avoid flashing
  // platform branding ("Mitrah Career Labs") on tenant routes.
  if (!hasResolvedContext && !effectiveSlug) {
    return {
      brandName: "",
      brandLogo: undefined,
      brandInitials: "",
      isTenantBranded: false,
      isLoading: true,
      tenant: null,
    };
  }

  if (effectiveSlug && !isNotFoundError) {
    if (!tenant) {
      return {
        brandName: isQueryLoading ? "" : effectiveSlug,
        brandLogo: undefined,
        brandInitials: isQueryLoading ? "" : getTenantInitials(effectiveSlug),
        isTenantBranded: true,
        isLoading: isQueryLoading,
        tenant: null,
      };
    }

    return {
      brandName: tenant.academyName,
      brandLogo: resolveTenantLogoUrl(tenant.logo),
      brandInitials: getTenantInitials(tenant.academyName),
      isTenantBranded: true,
      isLoading: false,
      tenant,
    };
  }

  return {
    brandName: "Mitrah Career Labs",
    brandLogo: "/mitrah-logo.png",
    brandInitials: "MC",
    isTenantBranded: false,
    isLoading: false,
    tenant: null,
  };
}
