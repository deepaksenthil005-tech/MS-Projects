import React, { Suspense } from "react";
import MentorBatchDetailView from "@/modules/mentor/templates/MentorBatchDetailView";

export const metadata = {
  title: "Batch Details | Mentor Portal",
};

async function MentorBatchDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MentorBatchDetailView batchId={id} />;
}

export default function MentorBatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm font-medium text-slate-500">
          Loading batch details...
        </div>
      }
    >
      <MentorBatchDetailContent params={params} />
    </Suspense>
  );
}
