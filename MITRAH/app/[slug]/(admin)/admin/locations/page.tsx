import { Suspense } from "react";
import type { Metadata } from "next";
import LocationsPage from "@/modules/admin/templates/LocationsPage";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Manage classrooms, campuses, and venues for offline class sessions.",
};

export default function LocationsAdminPage() {
  return (
    <Suspense fallback={null}>
      <LocationsPage />
    </Suspense>
  );
}
