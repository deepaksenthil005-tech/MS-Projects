import type { DropdownOption } from "@/components/ui/Dropdown";
import type { LearningSortOption, LearningTab } from "@/modules/learning/types";

export enum LearningStatusEnum {
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
}

export enum LearningTabEnum {
  ALL = "all",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
}

export enum LearningSortEnum {
  RECENT = "recent",
  OLDEST = "oldest",
  TITLE_ASC = "title-asc",
  TITLE_DESC = "title-desc",
  PROGRESS = "progress",
  TITLE = "title",
  RATING = "rating",
}

export const PLAYBACK_SPEEDS = ["1.0x", "1.25x", "1.5x", "2.0x"] as const;

export const LEARNING_SORT_OPTIONS: DropdownOption<LearningSortOption>[] = [
  { value: "recent", label: "Recently Enrolled" },
  { value: "oldest", label: "Oldest Enrolled" },
  { value: "title-asc", label: "Course Title (A–Z)" },
  { value: "title-desc", label: "Course Title (Z–A)" },
];

export const LEARNING_SORT_QUERY: Record<
  string,
  { sortCol: string; sortDir: "asc" | "desc" }
> = {
  recent: { sortCol: "createdAt", sortDir: "desc" },
  oldest: { sortCol: "createdAt", sortDir: "asc" },
  "title-asc": { sortCol: "courseTitle", sortDir: "asc" },
  "title-desc": { sortCol: "courseTitle", sortDir: "desc" },
  title: { sortCol: "courseTitle", sortDir: "asc" },
};

export const LEARNING_STATUS_OPTIONS: { value: LearningTab; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];
