import { Suspense } from "react";
import type { Metadata } from "next";
import ScheduleClassesPage from "@/modules/admin/templates/ScheduleClassesPage";

export const metadata: Metadata = {
  title: "Schedule Classes",
  description: "Plan, manage, and track live and in-person class sessions.",
};

export default function ScheduleClassesAdminPage() {
  return (
    <Suspense fallback={null}>
      <ScheduleClassesPage />
    </Suspense>
  );
}
