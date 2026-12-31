import type { CourseCategory } from "@/modules/courses/types";

export enum Category {
  DESIGN = "Design",
  DEVELOPMENT = "Development",
  DATA_SCIENCE = "Data Science",
  BUSINESS = "Business",
  CLOUD = "Cloud",
}

export enum CategoryEnum {
  Design = "Design",
  Development = "Development",
  DataScience = "Data Science",
  Business = "Business",
  Cloud = "Cloud",
}

export const CATEGORIES: string[] = [
  "Design",
  "Development",
  "Data Science",
  "Business",
  "Cloud",
];

export const ALL_CATEGORIES: CourseCategory[] = [
  "Design",
  "Development",
  "Data Science",
  "Business",
];

export type CategoryType = (typeof CATEGORIES)[number];
