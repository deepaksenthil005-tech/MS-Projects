import React, { Suspense } from "react";
import type { Metadata } from "next";
import MentorCalendarView from "@/modules/mentor/templates/MentorCalendarView";

export const metadata: Metadata = {
  title: "Calendar",
  description: "View and filter your scheduled classes.",
};

export default function StudentCalendarPage() {
  return (
    <Suspense fallback={null}>
      <MentorCalendarView readOnly />
    </Suspense>
  );
}
