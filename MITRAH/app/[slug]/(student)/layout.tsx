import type { Metadata } from "next";
import SidebarLayout from "@/components/navigation/SidebarLayout";

export const metadata: Metadata = {
  title: {
    template: "%s — Mitrah Career Labs",
    default: "Mitrah Career Labs",
  },
};

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarLayout>{children}</SidebarLayout>;
}

