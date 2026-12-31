import type { Metadata } from "next";
import AdminNotificationsView from "@/modules/notifications/templates/AdminNotificationsView";

export const metadata: Metadata = {
  title: "Notifications",
  description:
    "Send announcements and view enabled notification channels for your academy.",
};

export default function AdminNotificationsPage() {
  return <AdminNotificationsView />;
}
