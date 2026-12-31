import type { Metadata } from "next";
import AdminShell from "@/components/navigation/AdminShell";

export const metadata: Metadata = {
  title: {
    template: "Admin — Mitrah Career Labs",
    default: "Admin — Mitrah Career Labs",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
