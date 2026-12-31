import React from "react";
import ChangePasswordView from "@/modules/change-password/templates/ChangePasswordView";

export const metadata = {
  title: "Change Password | Mentor Portal",
};

export default function MentorChangePasswordPage() {
  return <ChangePasswordView profileHref="/mentor/profile" />;
}
