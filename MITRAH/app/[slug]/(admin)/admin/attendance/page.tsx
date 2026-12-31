import { Suspense } from "react";
import type { Metadata } from "next";
import ManageAttendanceView from "@/modules/attendance/templates/ManageAttendanceView";

export const metadata: Metadata = {
  title: "Attendance",
  description:
    "Manage batch-wise session attendance and track student attendance rates.",
};

export default function AdminAttendancePage() {
  return (
    <Suspense fallback={null}>
      <ManageAttendanceView />
    </Suspense>
  );
}
