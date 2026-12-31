import type { Metadata } from "next";
import ChangePasswordView from "@/modules/change-password/templates/ChangePasswordView";

export const metadata: Metadata = {
  title: "Change Password | Mitrah Career Labs",
  description: "Update your Mitrah Career Labs account password.",
};

export default function ChangePasswordPage() {
  return <ChangePasswordView />;
}
