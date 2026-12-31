import React, { Suspense } from "react";
import MentorScheduledClassesView from "@/modules/mentor/templates/MentorScheduledClassesView";

export const metadata = {
  title: "Scheduled Classes | Mentor Portal",
};

export default function MentorScheduleClassesPage() {
  return (
    <Suspense fallback={null}>
      <MentorScheduledClassesView />
    </Suspense>
  );
}
