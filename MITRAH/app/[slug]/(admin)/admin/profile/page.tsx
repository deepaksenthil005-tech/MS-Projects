import React, { Suspense } from "react";
import type { Metadata } from "next";
import AdminProfileView from "@/modules/admin/templates/AdminProfileView";

export const metadata: Metadata = {
  title: "Admin Profile",
  description: "Manage your Mitrah Academy administrator profile.",
};

export default function AdminProfilePage() {
  return (
    <Suspense fallback={null}>
      <AdminProfileView />
    </Suspense>
  );
}
