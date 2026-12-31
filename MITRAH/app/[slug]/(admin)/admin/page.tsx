"use client";

import { useEffect, useState } from "react";
import { getUserData } from "@/lib/utils/cookies";
import AdminOverview from "@/modules/admin/templates/AdminOverview";
import SuperAdminOverview from "@/modules/superadmin/templates/SuperAdminOverview";

export default function AdminPage() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(getUserData()?.role ?? null);
  }, []);

  if (role?.toLowerCase() === "superadmin") {
    return <SuperAdminOverview />;
  }

  return <AdminOverview />;
}
