import StudentDetailPage from "@/modules/admin/templates/StudentDetailPage";

export const metadata = { title: "Mentor Profile — Mitrah Career Labs" };

export const instant = false;

export default async function SuperAdminMentorDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudentDetailPage studentId={id} entityType="mentor" />;
}
