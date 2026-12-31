"use client";

import BatchDetailPage from "@/modules/admin/templates/BatchDetailPage";

export default function MentorBatchDetailView({
  batchId,
}: {
  batchId: string;
}) {
  return <BatchDetailPage batchId={batchId} readOnly basePath="/mentor" />;
}
