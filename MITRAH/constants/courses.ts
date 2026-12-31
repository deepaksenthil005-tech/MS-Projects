import type { SortOption, CourseLevel } from "@/modules/courses/types";

export enum CourseSortOptionEnum {
  NEWEST = "newest",
  OLDEST = "oldest",
  TITLE_AZ = "title_az",
  TITLE_ZA = "title_za",
}

export enum CourseLevelEnum {
  BEGINNER = "Beginner",
  INTERMEDIATE = "Intermediate",
  ADVANCED = "Advanced",
}

export const COURSE_LEVELS: CourseLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const COURSE_SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  title_az: "Title: A to Z",
  title_za: "Title: Z to A",
};
