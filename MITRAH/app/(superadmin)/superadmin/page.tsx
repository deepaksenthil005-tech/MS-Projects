import type { Metadata } from "next";
import SuperAdminOverview from "@/modules/superadmin/templates/SuperAdminOverview";

export const metadata: Metadata = {
  title: "Super Admin Dashboard",
  description: "Manage administrators for Mitrah Career Labs.",
};

export default function SuperAdminPage() {
  return <SuperAdminOverview />;
}
