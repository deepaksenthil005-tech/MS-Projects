import ApproveStudentsPage from "@/modules/admin/templates/ApproveStudentsPage";

export const metadata = { title: "Mentors" };

export default function SuperAdminMentorsRoute() {
  return <ApproveStudentsPage entityType="mentor" />;
}
