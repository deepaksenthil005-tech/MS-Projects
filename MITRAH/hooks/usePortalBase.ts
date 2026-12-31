"use client";

import { usePathname } from "next/navigation";

/**
 * Portal base path for the current route.
 * Returns "/superadmin" when rendering inside the Super Admin portal
 * (e.g. /superadmin/approve-students, /superadmin/mentors) and "/admin"
 * for the regular Administrator portal.
 */
export function usePortalBase(): "/admin" | "/superadmin" {
  const pathname = usePathname() ?? "";
  return pathname.startsWith("/superadmin") ? "/superadmin" : "/admin";
}
