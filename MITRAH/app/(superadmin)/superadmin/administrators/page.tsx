import type { Metadata } from "next";
import AdministratorsPageView from "@/modules/superadmin/templates/AdministratorsPageView";

export const metadata: Metadata = {
  title: "Administrators",
  description: "Manage administrator accounts.",
};

export default function SuperAdminAdministratorsPage() {
  return <AdministratorsPageView />;
}
