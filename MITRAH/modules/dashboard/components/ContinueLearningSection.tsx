"use client";

import React from "react";
import { InProgressCourse } from "../types";
import CourseProgressCard from "./CourseProgressCard";
import CourseCarousel from "./CourseCarousel";

export interface ContinueLearningSectionProps {
  courses: InProgressCourse[];
  onPlayCourse?: (courseId: string) => void;
  onCourseClick?: (courseId: string) => void;
  className?: string;
  title?: string;
  showTitle?: boolean;
  viewAllHref?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export const ContinueLearningSection: React.FC<
  ContinueLearningSectionProps
> = ({
  courses,
  onPlayCourse,
  onCourseClick,
  className = "",
  title = "Continue learning",
  showTitle = true,
  viewAllHref,
  autoPlay = false,
  autoPlayInterval = 6000,
}) => {
  return (
    <CourseCarousel
      items={courses}
      getKey={(course) => course.id}
      title={title}
      showTitle={showTitle}
      viewAllHref={viewAllHref}
      ariaLabel="Continue learning courses"
      className={className}
      autoPlay={autoPlay}
      autoPlayInterval={autoPlayInterval}
      viewportPaddingClass="py-2 -my-2"
      onItemClick={(course) => {
        if (onPlayCourse) {
          onPlayCourse(course.id);
        } else if (onCourseClick) {
          onCourseClick(course.id);
        }
      }}
      renderItem={(course, handleSelect) => (
        <CourseProgressCard
          course={course}
          onPlayClick={handleSelect}
          onCourseClick={handleSelect}
        />
      )}
    />
  );
};

export default ContinueLearningSection;
