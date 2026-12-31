import StudentDetailPage from "@/modules/admin/templates/StudentDetailPage";

export const metadata = { title: "Student Profile — Mitrah Career Labs" };

export const instant = false;

export default async function SuperAdminStudentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudentDetailPage studentId={id} />;
}
