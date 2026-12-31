import React, { Suspense } from "react";
import MentorProfileView from "@/modules/mentor/templates/MentorProfileView";

export const metadata = {
  title: "My Profile | Mentor Portal",
};

export default function MentorProfilePage() {
  return (
    <Suspense fallback={null}>
      <MentorProfileView />
    </Suspense>
  );
}
