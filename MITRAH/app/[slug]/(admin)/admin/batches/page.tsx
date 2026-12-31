import { Suspense } from "react";
import type { Metadata } from "next";
import BatchesPage from "@/modules/admin/templates/BatchesPage";

export const metadata: Metadata = {
  title: "Batches",
  description: "Create, organize, and manage course batches and student rosters.",
};

export default function BatchesAdminPage() {
  return (
    <Suspense fallback={null}>
      <BatchesPage />
    </Suspense>
  );
}
