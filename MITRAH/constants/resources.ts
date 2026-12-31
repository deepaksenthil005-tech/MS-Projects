import type { DropdownOption } from "@/components/ui/Dropdown";
import type {
  CourseFolderSortOption,
  ResourceSortOption,
  ResourceType,
} from "@/modules/resources/types";

export enum ResourceTypeEnum {
  PDF = "pdf",
  ZIP = "zip",
  CODE = "code",
  DATA = "data",
  DOC = "doc",
  IMAGE = "image",
  VIDEO = "video",
  TEXT = "text",
}

export enum ResourceSortOptionEnum {
  RECENT = "recent",
  OLDEST = "oldest",
  TITLE_ASC = "title-asc",
  TITLE_DESC = "title-desc",
  SIZE_DESC = "size-desc",
  SIZE_ASC = "size-asc",
}

export const RESOURCE_FILE_TYPE_OPTIONS: {
  value: ResourceType | "All";
  label: string;
}[] = [
  { value: "All", label: "All File Formats" },
  { value: "pdf", label: "PDF Documents" },
  { value: "zip", label: "ZIP Archives" },
  { value: "code", label: "Source Code" },
  { value: "data", label: "Datasets & CSVs" },
  { value: "image", label: "Images" },
  { value: "video", label: "MP4 Videos" },
  { value: "text", label: "Text Files" },
  { value: "doc", label: "Documents & Templates" },
];

export const COURSE_FOLDER_SORT_OPTIONS: DropdownOption<CourseFolderSortOption>[] = [
  { value: "recent", label: "Recently Enrolled" },
  { value: "oldest", label: "Oldest Enrolled" },
  { value: "title-asc", label: "Course Name (A–Z)" },
  { value: "title-desc", label: "Course Name (Z–A)" },
];

export const COURSE_FOLDER_SORT_QUERY: Record<
  CourseFolderSortOption,
  { sortCol: string; sortDir: "asc" | "desc" }
> = {
  recent: { sortCol: "createdAt", sortDir: "desc" },
  oldest: { sortCol: "createdAt", sortDir: "asc" },
  "title-asc": { sortCol: "courseTitle", sortDir: "asc" },
  "title-desc": { sortCol: "courseTitle", sortDir: "desc" },
};

export const RESOURCE_SORT_OPTIONS: DropdownOption<ResourceSortOption>[] = [
  { value: "recent", label: "Recently Added" },
  { value: "oldest", label: "Oldest Added" },
  { value: "title-asc", label: "Title (A–Z)" },
  { value: "title-desc", label: "Title (Z–A)" },
  { value: "size-desc", label: "File Size (Largest)" },
  { value: "size-asc", label: "File Size (Smallest)" },
];

export const RESOURCE_SORT_QUERY: Record<
  ResourceSortOption,
  { sortCol: string; sortDir: "asc" | "desc" }
> = {
  recent: { sortCol: "createdAt", sortDir: "desc" },
  oldest: { sortCol: "createdAt", sortDir: "asc" },
  "title-asc": { sortCol: "title", sortDir: "asc" },
  "title-desc": { sortCol: "title", sortDir: "desc" },
  "size-desc": { sortCol: "fileSizeBytes", sortDir: "desc" },
  "size-asc": { sortCol: "fileSizeBytes", sortDir: "asc" },
};
