/**
 * Display models for the Resources module.
 *
 * The list of materials is fetched from `GET /api/v1/Material`
 * (see `useMaterials` + `MaterialResponseDto`). `ResourceItem` is a thin
 * display model derived from that DTO by `utils.toResourceItem`.
 */

/** Coarse file-type category derived from a material's MIME `contentType` or filename extension,
 *  used for the icon badge and the file-format filter. */
export type ResourceType =
  | "pdf"
  | "presentation"
  | "doc"
  | "data"
  | "code"
  | "zip"
  | "image"
  | "video"
  | "text";

/** Sort options for course folders. */
export type CourseFolderSortOption =
  | "recent"
  | "oldest"
  | "title-asc"
  | "title-desc";

/** Sort options for materials list. */
export type ResourceSortOption =
  | "recent"
  | "oldest"
  | "title-asc"
  | "title-desc"
  | "size-desc"
  | "size-asc";

/**
 * Display model for a single learning resource, derived from the API
 * `MaterialResponseDto`.
 */
export interface ResourceItem {
  /** Material GUID (backend `materialId`). */
  id: string;
  title: string;
  courseId?: string;
  /** Course title the material belongs to (backend `courseTitle`). */
  courseName?: string;
  /** Raw MIME type, retained for the download flow. */
  contentType: string;
  /** Coarse file-type category derived from `contentType` and `title`. */
  fileType: ResourceType;
  /** Human-readable file size, e.g. "17.1 KB" (derived from `fileSizeBytes`). */
  fileSize: string;
  /** Raw byte count, retained for size-based sorting. */
  fileSizeBytes: number;
  /** Name of the uploader (backend `uploadedByName`). */
  uploadedBy?: string;
  /** Formatted upload date for display (derived from `createdAt`). */
  uploadedAt: string;
  /** Raw ISO timestamp, retained for "recent" sorting. */
  createdAt: string;
  fileUrl?: string;
  /** Optional resource description */
  description?: string;
  /** Optional tags or categories */
  tags?: string[];
}
