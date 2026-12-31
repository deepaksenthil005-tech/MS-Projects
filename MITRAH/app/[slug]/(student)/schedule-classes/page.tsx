import React, { Suspense } from "react";
import StudentScheduledClassesView from "@/modules/learning/templates/StudentScheduledClassesView";

export const metadata = {
  title: "Scheduled Classes",
  description: "View your upcoming live and in-person class sessions.",
};

export default function StudentScheduleClassesPage() {
  return (
    <Suspense fallback={null}>
      <StudentScheduledClassesView />
    </Suspense>
  );
}
