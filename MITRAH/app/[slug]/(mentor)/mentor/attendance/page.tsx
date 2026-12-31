import { Suspense } from "react";
import type { Metadata } from "next";
import ManageAttendanceView from "@/modules/attendance/templates/ManageAttendanceView";

export const metadata: Metadata = {
  title: "Attendance | Mentor Portal",
  description:
    "Mark class attendance sheets and monitor student attendance across your batches.",
};

export default function MentorAttendancePage() {
  return (
    <Suspense fallback={null}>
      <ManageAttendanceView description="Mark attendance for your scheduled sessions and track batch attendance." />
    </Suspense>
  );
}
