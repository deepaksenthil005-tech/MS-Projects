import { CommonFileType, FileValidationOptions, FileValidationResult } from "./types";

export const DEFAULT_MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB
export const DEFAULT_MAX_VIDEO_SIZE_BYTES = 250 * 1024 * 1024; // 250MB

/**
 * Standard allowed file extensions grouped by category.
 * Supports PDF, Word (.doc, .docx), Presentation (.ppt, .pptx), Images, and MP4 videos.
 */
export const EXTENSION_GROUPS = {
  pdf: ["pdf"],
  document: ["doc", "docx"],
  presentation: ["ppt", "pptx"],
  image: ["png", "jpg", "jpeg", "webp", "gif", "svg"],
  video: ["mp4"],
};

/**
 * Formats byte count into human-readable string (e.g. "2.4 MB")
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Detects common file type based on file object or file name
 */
export function detectCommonFileType(fileOrName: File | string): CommonFileType {
  const fileName = typeof fileOrName === "string" ? fileOrName : fileOrName.name;
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  if (EXTENSION_GROUPS.pdf.includes(ext)) return "pdf";
  if (EXTENSION_GROUPS.document.includes(ext)) return "document";
  if (EXTENSION_GROUPS.presentation.includes(ext)) return "presentation";
  if (EXTENSION_GROUPS.image.includes(ext)) return "image";
  if (EXTENSION_GROUPS.video.includes(ext)) return "video";

  return "other";
}

/**
 * Validates a file against size and type constraints
 */
export function validateFileUpload(
  file: File,
  options: FileValidationOptions = {},
): FileValidationResult {
  const isVideo = detectCommonFileType(file) === "video";
  const maxSize = isVideo
    ? (options.maxVideoSizeInBytes ??
        options.maxSizeInBytes ??
        DEFAULT_MAX_VIDEO_SIZE_BYTES)
    : (options.maxSizeInBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES);

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds the ${formatFileSize(maxSize)} limit. (Current: ${formatFileSize(file.size)})`,
    };
  }

  if (options.allowedExtensions && options.allowedExtensions.length > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const cleanAllowed = options.allowedExtensions.map((e) =>
      e.replace(/^\./, "").toLowerCase(),
    );
    if (!cleanAllowed.includes(ext)) {
      return {
        valid: false,
        error: `File type .${ext} is not supported. Allowed formats: ${cleanAllowed.join(", ")}`,
      };
    }
  }

  if (options.allowedMimeTypes && options.allowedMimeTypes.length > 0) {
    const cleanType = file.type ? file.type.split(";")[0].toLowerCase() : "";
    if (cleanType && !options.allowedMimeTypes.includes(cleanType)) {
      return {
        valid: false,
        error: `MIME type "${cleanType}" is not allowed.`,
      };
    }
  }

  return { valid: true };
}

/**
 * Cleans a file name into a human-readable title without extension
 */
export function fileTitleFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}
