import type { Metadata } from "next";
import SuperAdminNotificationsView from "@/modules/notifications/templates/SuperAdminNotificationsView";

export const metadata: Metadata = {
  title: "Notifications",
  description:
    "Manage tenant notification access, send broadcasts, and inspect delivery logs.",
};

export default function SuperAdminNotificationsPage() {
  return <SuperAdminNotificationsView />;
}
