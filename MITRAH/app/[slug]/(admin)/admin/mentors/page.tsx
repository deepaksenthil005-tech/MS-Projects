import ApproveStudentsPage from "@/modules/admin/templates/ApproveStudentsPage";

export const metadata = { title: "Mentors" };

export default function AdminMentorsRoute() {
  return <ApproveStudentsPage entityType="mentor" />;
}
