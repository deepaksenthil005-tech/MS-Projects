import { API_ORIGIN } from "@/lib/config";
import { ApiEndpoints } from "@/constants/endpoints";

export const CONTENT_TYPE_EXTENSION_MAP: Record<string, string> = {
  // Spreadsheets
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.ms-excel": ".xls",
  "text/csv": ".csv",

  // Documents
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    ".docx",
  "application/msword": ".doc",
  "text/plain": ".txt",
  "application/rtf": ".rtf",

  // Presentations
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    ".pptx",
  "application/vnd.ms-powerpoint": ".ppt",

  // Archives
  "application/zip": ".zip",
  "application/x-zip-compressed": ".zip",
  "application/x-rar-compressed": ".rar",
  "application/vnd.rar": ".rar",
  "application/x-7z-compressed": ".7z",
  "application/gzip": ".tar.gz",
  "application/x-tar": ".tar",

  // Code & Web
  "application/json": ".json",
  "text/javascript": ".js",
  "application/javascript": ".js",
  "text/typescript": ".ts",
  "text/html": ".html",
  "text/css": ".css",
  "text/x-python": ".py",
  "text/x-csharp": ".cs",
  "text/markdown": ".md",

  // Images
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/webp": ".webp",

  // Video
  "video/mp4": ".mp4",
};

/**
 * Returns the file extension (including leading dot, e.g. ".xlsx") for a given contentType
 */
export function getExtensionFromContentType(
  contentType?: string | null,
  fallbackTitle?: string,
): string {
  if (fallbackTitle && /\.[a-zA-Z0-9]{2,5}$/.test(fallbackTitle)) {
    const match = fallbackTitle.match(/\.[a-zA-Z0-9]{2,5}$/);
    if (match) return match[0];
  }

  if (!contentType) return "";

  const cleanType = contentType.split(";")[0].trim().toLowerCase();
  if (CONTENT_TYPE_EXTENSION_MAP[cleanType]) {
    return CONTENT_TYPE_EXTENSION_MAP[cleanType];
  }

  // Common keywords fallback
  if (cleanType.includes("spreadsheet") || cleanType.includes("excel")) {
    return ".xlsx";
  }

  if (cleanType.includes("pdf")) {
    return ".pdf";
  }

  if (cleanType.includes("word") || cleanType.includes("wordprocessing")) {
    return ".docx";
  }

  if (cleanType.includes("presentation") || cleanType.includes("powerpoint")) {
    return ".pptx";
  }

  if (cleanType.includes("csv")) {
    return ".csv";
  }

  if (cleanType.includes("zip")) {
    return ".zip";
  }

  if (cleanType.includes("rar")) {
    return ".rar";
  }

  if (cleanType.includes("json")) {
    return ".json";
  }

  if (cleanType.includes("png")) {
    return ".png";
  }

  if (cleanType.includes("jpeg") || cleanType.includes("jpg")) {
    return ".jpg";
  }

  if (cleanType.includes("plain")) {
    return ".txt";
  }

  if (cleanType.includes("mp4") || cleanType === "video/mp4") {
    return ".mp4";
  }

  return "";
}

/**
 * Resolves a backend-relative static path (such as `/uploads/videos/...`) against `API_ORIGIN`.
 */
export function resolveBackendAssetUrl(path?: string | null): string | null {
  const trimmed = path?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${API_ORIGIN}${normalizedPath}`;
}

/**
 * Resolves the best preview/playback URL for a material:
 * - Prefers static `filePath` (e.g. `/uploads/videos/...mp4`) for direct range-based streaming.
 * - Falls back to `/Material/stream/{id}` for videos or `/Material/download/{id}` for other files.
 */
export function resolveMaterialPreviewUrl(material: {
  materialId: string;
  filePath?: string | null;
  contentType?: string | null;
  title?: string | null;
}): string {
  const staticUrl = resolveBackendAssetUrl(material.filePath);
  if (staticUrl) {
    return staticUrl;
  }

  const ct = material.contentType?.toLowerCase() ?? "";
  const isVideo =
    ct.startsWith("video/") ||
    (material.title?.toLowerCase().endsWith(".mp4") ?? false);

  return isVideo
    ? ApiEndpoints.Material.stream(material.materialId)
    : ApiEndpoints.Material.download(material.materialId);
}

/**
 * Resolves a complete filename ensuring it has the correct extension based on contentType
 */
export function resolveFileName(
  title: string,
  contentType?: string | null,
): string {
  const cleanTitle = (title || "download").trim();
  const ext = getExtensionFromContentType(contentType, cleanTitle);

  if (ext && !cleanTitle.toLowerCase().endsWith(ext.toLowerCase())) {
    return `${cleanTitle}${ext}`;
  }

  return cleanTitle;
}
