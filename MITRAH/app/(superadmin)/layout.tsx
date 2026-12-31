import type { Metadata } from "next";
import AdminShell from "@/components/navigation/AdminShell";

export const metadata: Metadata = {
  title: {
    template: "Super Admin - Mitrah Career Labs",
    default: "Super Admin - Mitrah Career Labs",
  },
};

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell defaultRole="superadmin">{children}</AdminShell>;
}
