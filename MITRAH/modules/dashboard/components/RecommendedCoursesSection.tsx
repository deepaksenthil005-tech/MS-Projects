"use client";

import React from "react";
import { RecommendedCourse } from "../types";
import RecommendedCourseCard from "./RecommendedCourseCard";
import CourseCarousel from "./CourseCarousel";

export interface RecommendedCoursesSectionProps {
  courses: RecommendedCourse[];
  onCourseClick?: (courseId: string) => void;
  className?: string;
  title?: string;
  showTitle?: boolean;
  viewAllHref?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export const RecommendedCoursesSection: React.FC<
  RecommendedCoursesSectionProps
> = ({
  courses,
  onCourseClick,
  className = "",
  title = "Recommended for you",
  showTitle = true,
  viewAllHref,
  autoPlay = false,
  autoPlayInterval = 7000,
}) => {
  return (
    <CourseCarousel
      items={courses}
      getKey={(course) => course.id}
      title={title}
      showTitle={showTitle}
      viewAllHref={viewAllHref}
      ariaLabel="Recommended courses"
      prevAriaLabel="Previous recommendations"
      nextAriaLabel="Next recommendations"
      className={className}
      autoPlay={autoPlay}
      autoPlayInterval={autoPlayInterval}
      viewportPaddingClass="py-3 -my-3"
      onItemClick={(course) => onCourseClick?.(course.id)}
      renderItem={(course, handleSelect) => (
        <RecommendedCourseCard course={course} onClick={handleSelect} />
      )}
    />
  );
};

export default RecommendedCoursesSection;
