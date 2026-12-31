import { Suspense } from "react";
import type { Metadata } from "next";
import StudentAttendanceView from "@/modules/attendance/templates/StudentAttendanceView";

export const metadata: Metadata = {
  title: "My Attendance",
  description: "View your class attendance history across enrolled batches.",
};

export default function StudentAttendancePage() {
  return (
    <Suspense fallback={null}>
      <StudentAttendanceView />
    </Suspense>
  );
}
