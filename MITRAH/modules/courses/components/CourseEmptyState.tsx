"use client";

import React from "react";
import EmptyState from "@/components/ui/EmptyState";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "../../../../public/animations/No History.json";
import emptyAnimation from "../../../../public/animations/empty.json";

export interface CourseEmptyStateProps {
  onResetFilters?: () => void;
  searchQuery?: string;
  title?: string;
  description?: string;
}

export const CourseEmptyState: React.FC<CourseEmptyStateProps> = ({
  onResetFilters,
  searchQuery,
  title,
  description,
}) => {
  const trimmedSearch = searchQuery?.trim();
  const hasSearch = Boolean(trimmedSearch);

  const displayTitle =
    title ??
    (hasSearch
      ? `No courses found matching "${trimmedSearch}"`
      : "No courses found matching your criteria");

  const displayDescription =
    description ??
    (hasSearch
      ? "We couldn't find any courses matching your search keyword. Check for typos or try clearing your search."
      : "Try adjusting your search terms or selecting a different category to explore available learning paths.");

  return (
    <EmptyState
      animation={
        <LottieAnimation
          animationData={searchAnimation}
          width={240}
          height={240}
        />
      }
      title={displayTitle}
      description={displayDescription}
      actionLabel={
        onResetFilters
          ? hasSearch
            ? "Clear search"
            : "Reset filters"
          : undefined
      }
      onAction={onResetFilters}
    />
  );
};

export default CourseEmptyState;
