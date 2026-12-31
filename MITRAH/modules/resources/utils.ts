import type { MaterialResponseDto } from "@/types/material";
import { resolveMaterialPreviewUrl } from "@/utils/file";
import type { ResourceItem, ResourceType } from "./types";

/**
 * Derive a coarse {@link ResourceType} category from a MIME `contentType` and optional `fileName` / `title`.
 * Used to pick the icon/badge and drive the file-format filter.
 */
export function deriveFileType(
  contentType?: string,
  fileName?: string
): ResourceType {
  const ext = fileName?.split(".").pop()?.toLowerCase() || "";
  const type = (contentType || "").split(";")[0].trim().toLowerCase();

  // 1. PDF Documents
  if (type === "application/pdf" || type.includes("pdf") || ext === "pdf") {
    return "pdf";
  }

  // 2. Presentations (PowerPoint / Keynote)
  if (
    type.includes("presentation") ||
    type.includes("powerpoint") ||
    type === "application/vnd.ms-powerpoint" ||
    ["ppt", "pptx", "key", "odp"].includes(ext)
  ) {
    return "presentation";
  }

  // 3. Spreadsheets & Datasets (Excel / CSV)
  if (
    type === "text/csv" ||
    type === "application/csv" ||
    type.includes("spreadsheet") ||
    type.includes("excel") ||
    type === "application/vnd.ms-excel" ||
    ["csv", "xlsx", "xls", "tsv", "ods"].includes(ext)
  ) {
    return "data";
  }

  // 4. Word Documents (.doc, .docx, .rtf, .odt)
  if (
    type.includes("word") ||
    type.includes("wordprocessing") ||
    type === "application/msword" ||
    ["doc", "docx", "rtf", "odt", "pages"].includes(ext)
  ) {
    return "doc";
  }

  // 5. Compressed Archives
  if (
    type === "application/zip" ||
    type === "application/x-zip-compressed" ||
    type === "application/x-rar-compressed" ||
    type === "application/vnd.rar" ||
    type === "application/x-7z-compressed" ||
    type === "application/gzip" ||
    type === "application/x-tar" ||
    type.includes("zip") ||
    type.includes("rar") ||
    type.includes("7z") ||
    type.includes("tar") ||
    ["zip", "rar", "7z", "tar", "gz", "bz2"].includes(ext)
  ) {
    return "zip";
  }

  // 6. Images
  if (
    type.startsWith("image/") ||
    ["png", "jpg", "jpeg", "webp", "gif", "svg", "bmp", "ico", "avif"].includes(ext)
  ) {
    return "image";
  }

  // 7. Videos (MP4)
  if (type.startsWith("video/") || ext === "mp4") {
    return "video";
  }

  // 7. Source Code
  if (
    type === "application/json" ||
    type === "text/javascript" ||
    type === "application/javascript" ||
    type === "text/typescript" ||
    type === "application/typescript" ||
    type === "text/html" ||
    type === "text/css" ||
    type === "text/x-python" ||
    type === "text/x-csharp" ||
    type === "text/x-c" ||
    type === "text/x-c++" ||
    type === "text/x-java" ||
    type.includes("xml") ||
    type.includes("yaml") ||
    [
      "js",
      "jsx",
      "ts",
      "tsx",
      "py",
      "java",
      "cs",
      "cpp",
      "c",
      "h",
      "html",
      "css",
      "scss",
      "json",
      "xml",
      "yaml",
      "yml",
      "sql",
      "sh",
      "bash",
    ].includes(ext)
  ) {
    return "code";
  }

  // 8. Plain Text / Markdown
  if (
    type.startsWith("text/") ||
    ["txt", "md", "markdown", "log", "ini", "conf"].includes(ext)
  ) {
    return "text";
  }

  // Default to general document
  return "doc";
}

/**
 * Format a byte count as a compact human-readable size string.
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

/**
 * Format an ISO timestamp as a compact display date, e.g. "Nov 2, 2026".
 */
export function formatUploadedDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Convert a `MaterialResponseDto` from `GET /api/v1/Material` into the
 * `ResourceItem` display model used by the Resources UI.
 */
export function toResourceItem(material: MaterialResponseDto): ResourceItem {
  return {
    id: material.materialId,
    title: material.title,
    courseId: material.courseId,
    courseName: material.courseTitle,
    contentType: material.contentType,
    fileType: deriveFileType(material.contentType, material.title),
    fileSize: formatFileSize(material.fileSizeBytes),
    fileSizeBytes: material.fileSizeBytes,
    uploadedBy: material.uploadedByName,
    uploadedAt: formatUploadedDate(material.createdAt),
    createdAt: material.createdAt,
    fileUrl: resolveMaterialPreviewUrl(material),
  };
}
