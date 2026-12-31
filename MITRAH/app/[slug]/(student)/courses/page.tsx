import { Suspense } from "react";
import type { Metadata } from "next";
import ExploreCoursesView from "@/modules/courses/templates/ExploreCoursesView";

export const metadata: Metadata = {
  title: "Mitrah Career Labs",
  description: "Your learning and placement academy.",
};

export default function CoursesPage() {
  return (
    <Suspense fallback={null}>
      <ExploreCoursesView />
    </Suspense>
  );
}
