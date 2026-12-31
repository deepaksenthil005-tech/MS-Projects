import type { Metadata } from "next";
import ChangePasswordView from "@/modules/change-password/templates/ChangePasswordView";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Update your administrator account password.",
};

export default function AdminChangePasswordPage() {
  return <ChangePasswordView profileHref="/admin/profile" />;
}
