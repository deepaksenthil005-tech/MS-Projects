import React, { Suspense } from "react";
import MentorCourseDetailView from "@/modules/mentor/templates/MentorCourseDetailView";

export const metadata = {
  title: "Course Details | Mentor Portal",
};

async function MentorCourseDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MentorCourseDetailView courseId={id} />;
}

export default function MentorCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm font-medium text-slate-500">
          Loading course details...
        </div>
      }
    >
      <MentorCourseDetailContent params={params} />
    </Suspense>
  );
}
