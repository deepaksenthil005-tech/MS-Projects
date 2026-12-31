import type { Metadata } from "next";
import AdminShell from "@/components/navigation/AdminShell";

export const metadata: Metadata = {
  title: {
    template: "Mentor — Mitrah Career Labs",
    default: "Mentor Portal — Mitrah Career Labs",
  },
};

export default function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell defaultRole="mentor">{children}</AdminShell>;
}
