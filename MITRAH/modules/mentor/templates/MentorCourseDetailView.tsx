"use client";

import CourseDetailPage from "@/modules/admin/templates/CourseDetailPage";

export default function MentorCourseDetailView({
  courseId,
}: {
  courseId: string;
}) {
  return (
    <CourseDetailPage
      courseId={courseId}
      backHref="/mentor/courses"
      isMentorView
    />
  );
}
