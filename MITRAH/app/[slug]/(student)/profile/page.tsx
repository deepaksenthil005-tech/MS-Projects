import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileView from "@/modules/profile/templates/ProfileView";

export const metadata: Metadata = {
  title: "My Profile | Mitrah Career Labs",
  description:
    "View and manage your student profile, certificates, achievements, and account settings.",
};

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfileView />
    </Suspense>
  );
}
