import { Suspense } from "react";
import type { Metadata } from "next";
import AdminCoursesPage from "@/modules/admin/templates/AdminCoursesPage";

export const metadata: Metadata = {
  title: "Course Management",
  description:
    "Manage learning curriculums, organize modules, and upload study materials.",
};

export default function CoursesAdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminCoursesPage />
    </Suspense>
  );
}
