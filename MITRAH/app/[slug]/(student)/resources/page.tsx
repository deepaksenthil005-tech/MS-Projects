import { Suspense } from "react";
import type { Metadata } from "next";
import ResourcesView, {
  CourseFolderSkeleton,
} from "@/modules/resources/templates/ResourcesView";

export const metadata: Metadata = {
  title: "Resources | Mitrah Career Labs",
  description:
    "Explore, preview, and download course starter kits, cheatsheets, slide decks, datasets, and project repositories.",
};

export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Page Header Skeleton */}
          <div className="animate-pulse space-y-3 pb-2 border-b border-slate-200/60">
            <div className="h-8 w-60 bg-slate-200 rounded-xl" />
            <div className="h-4 w-96 max-w-full bg-slate-100 rounded-md" />
          </div>

          {/* Search & Sort Toolbar Skeleton */}
          <div className="animate-pulse flex items-center justify-between gap-4">
            <div className="h-10 w-72 max-w-[60%] bg-slate-100 rounded-xl" />
            <div className="h-10 w-36 bg-slate-100 rounded-xl" />
          </div>

          {/* Folder Grid Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6 pt-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <CourseFolderSkeleton key={i} viewMode="grid" />
            ))}
          </div>
        </div>
      }
    >
      <ResourcesView />
    </Suspense>
  );
}
