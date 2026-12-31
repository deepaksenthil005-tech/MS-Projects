"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import SidebarLayout from "@/components/navigation/SidebarLayout";
import { getUserData } from "@/lib/utils/cookies";
import { stripTenantSlug, withTenantSlug } from "@/lib/utils/tenantUrl";

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "MA";

function PathnameObserver({
  onChange,
}: {
  onChange: (pathname: string) => void;
}) {
  const pathname = usePathname();
  useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);
  return null;
}

export default function AdminShell({
  children,
  defaultRole = "admin",
}: {
  children: React.ReactNode;
  defaultRole?: "superadmin" | "admin" | "mentor";
}) {
  const [pathname, setPathname] = useState("");
  const [storedUser, setStoredUser] =
    useState<ReturnType<typeof getUserData>>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStoredUser(getUserData());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const normalizedPathname = stripTenantSlug(pathname, storedUser?.tenantSlug);
  const isSuperAdminPath =
    normalizedPathname.startsWith("/superadmin") ||
    normalizedPathname.startsWith("/admin/administrators");
  const isMentorPath = normalizedPathname.startsWith("/mentor");
  const normalizedRole = storedUser?.role
    ?.toLowerCase()
    .replace(/[\s_-]+/g, "");
  const isSuperAdmin = storedUser
    ? normalizedRole === "superadmin"
    : pathname
      ? isSuperAdminPath
      : defaultRole === "superadmin";
  const isMentor = storedUser
    ? normalizedRole === "mentor"
    : pathname
      ? isMentorPath
      : defaultRole === "mentor";

  const name =
    storedUser?.fullName ||
    (isSuperAdmin ? "Super Admin" : isMentor ? "Mentor" : "Admin");

  return (
    <>
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      <SidebarLayout
        user={{
          name,
          initials: getInitials(name),
          role: isSuperAdmin
            ? "Super Admin"
            : isMentor
              ? "Mentor"
              : "Administrator",
          avatarUrl: storedUser?.avatarUrl || storedUser?.profileImage,
          profileImage: storedUser?.profileImage || storedUser?.avatarUrl,
        }}
        badge={isSuperAdmin ? "Super Admin" : isMentor ? "Mentor" : "Admin"}
        homeHref={
          isSuperAdmin
            ? "/superadmin"
            : withTenantSlug(
                isMentor ? "/mentor" : "/admin",
                storedUser?.tenantSlug,
              )
        }
        sectionTitle={
          isSuperAdmin
            ? "Super Admin Menu"
            : isMentor
              ? "Mentor Menu"
              : "Admin Menu"
        }
      >
        {children}
      </SidebarLayout>
    </>
  );
}
