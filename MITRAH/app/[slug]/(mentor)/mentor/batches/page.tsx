import React, { Suspense } from "react";
import MentorBatchesView from "@/modules/mentor/templates/MentorBatchesView";

export const metadata = {
  title: "Approved Batches | Mentor Portal",
};

export default function MentorBatchesPage() {
  return (
    <Suspense fallback={null}>
      <MentorBatchesView />
    </Suspense>
  );
}
