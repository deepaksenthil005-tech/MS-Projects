import { Suspense } from "react";
import ApproveEnrollmentsPage from "@/modules/admin/templates/ApproveEnrollmentsPage";

export const metadata = { title: "Approve Enrollments" };

export default function EnrollmentsRoute() {
  return (
    <Suspense fallback={null}>
      <ApproveEnrollmentsPage />
    </Suspense>
  );
}
