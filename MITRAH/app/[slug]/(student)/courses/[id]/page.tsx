import type { Metadata } from "next";
import CourseLearningView from "@/modules/courses/templates/CourseLearningView";

export const metadata: Metadata = {
  title: "Course Learning Hub | Mitrah Career Labs",
  description: "View course materials, curriculum, and lecture details.",
};

export const instant = false;

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CourseLearningView courseId={id} />;
}

