"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { MaterialResponseDto } from "@/types/material";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "../../../../../public/animations/No History.json";
import emptyAnimation from "../../../../../public/animations/empty.json";
import CourseMaterialCard from "./CourseMaterialCard";

export interface CourseMaterialsTabProps {
  materials: MaterialResponseDto[];
  totalMaterials: number;
  isLoading: boolean;
  search?: string;
  onSearchChange?: (value: string) => void;
  page: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPreview: (material: MaterialResponseDto) => void;
  instructor?: string;
  isFetching?: boolean;
}

export const CourseMaterialsTab: React.FC<CourseMaterialsTabProps> = ({
  materials,
  totalMaterials,
  isLoading,
  search = "",
  onSearchChange,
  page,
  totalPages,
  pageSize,
  onPageChange,
  onPreview,
  instructor,
  isFetching = false,
}) => {
  return (
    <section className="space-y-4">
      {/* Materials List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center">
          <Loader2 className="w-7 h-7 text-indigo-600 animate-spin mb-2" />
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Loading course materials…
          </p>
        </div>
      ) : materials.length === 0 ? (
        Boolean(search?.trim()) ? (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={searchAnimation}
                width={240}
                height={240}
              />
            }
            title={`No results found for "${search.trim()}"`}
            description="We couldn't find any learning materials matching your search. Check for typos or try searching with another keyword."
            actionLabel="Clear search"
            onAction={onSearchChange ? () => onSearchChange("") : undefined}
          />
        ) : (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={emptyAnimation}
                width={240}
                height={240}
              />
            }
            title="No materials available"
            description="There are no learning materials uploaded for this course yet."
          />
        )
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {materials.map((material) => (
            <CourseMaterialCard
              key={material.materialId}
              material={material}
              instructor={instructor}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}

      {/* Materials Pagination */}
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalMaterials}
          pageSize={pageSize}
          isLoading={isFetching}
          onPageChange={onPageChange}
          itemLabel="materials"
        />
      )}
    </section>
  );
};

export default CourseMaterialsTab;

