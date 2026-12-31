import { Suspense } from "react";
import BatchDetailPage, {
  BatchDetailSkeleton,
} from "@/modules/admin/templates/BatchDetailPage";

export const metadata = { title: "Batch Details — Mitrah Career Labs" };

async function BatchDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetailPage batchId={id} />;
}

export default function BatchDetailPageDynamic({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<BatchDetailSkeleton />}>
      <BatchDetailContent params={params} />
    </Suspense>
  );
}
