import { Suspense } from "react";
import CourseDetailPage, {
  CourseDetailSkeleton,
} from "@/modules/admin/templates/CourseDetailPage";

export const metadata = { title: "Course Details — Mitrah Career Labs" };

async function CourseDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CourseDetailPage courseId={id} />;
}

export default function CourseDetailPageDynamic({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<CourseDetailSkeleton />}>
      <CourseDetailContent params={params} />
    </Suspense>
  );
}
