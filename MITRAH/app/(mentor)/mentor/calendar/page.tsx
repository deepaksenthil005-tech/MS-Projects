import React, { Suspense } from "react";
import MentorCalendarView from "@/modules/mentor/templates/MentorCalendarView";

export const metadata = {
  title: "Calendar | Mentor Portal",
};

export default function MentorCalendarPage() {
  return (
    <Suspense fallback={null}>
      <MentorCalendarView />
    </Suspense>
  );
}
