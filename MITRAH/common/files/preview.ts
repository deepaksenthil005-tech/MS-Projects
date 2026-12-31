import { axiosInstance } from "@/services/axios-client";

/**
 * Checks if a file represents a PDF based on its name or MIME type.
 */
export function isPdfFile(
  fileName?: string | null,
  contentType?: string | null,
): boolean {
  if (contentType?.toLowerCase().includes("pdf")) return true;
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase();
    return ext === "pdf";
  }
  return false;
}

/**
 * Checks if a file represents an image (png, jpg, jpeg, webp, gif, svg).
 */
export function isImageFile(
  fileName?: string | null,
  contentType?: string | null,
): boolean {
  if (contentType?.toLowerCase().startsWith("image/")) return true;
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    return ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext);
  }
  return false;
}

/**
 * Checks if a file represents a presentation (PowerPoint .ppt, .pptx).
 */
export function isPresentationFile(
  fileName?: string | null,
  contentType?: string | null,
): boolean {
  const ct = contentType?.toLowerCase() || "";
  if (ct.includes("presentation") || ct.includes("powerpoint")) {
    return true;
  }
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    return ["pptx", "ppt"].includes(ext);
  }
  return false;
}

/**
 * Checks if a file represents a Word document (.docx).
 */
export function isDocumentFile(
  fileName?: string | null,
  contentType?: string | null,
): boolean {
  const ct = contentType?.toLowerCase() || "";
  if (ct.includes("word") || ct.includes("wordprocessing")) {
    return true;
  }
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    return ext === "docx" || ext === "doc";
  }
  return false;
}

/**
 * Checks if a file represents an MP4 video based on its name or MIME type.
 */
export function isVideoFile(
  fileName?: string | null,
  contentType?: string | null,
): boolean {
  const ct = contentType?.toLowerCase() || "";
  if (ct.startsWith("video/")) return true;
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    return ext === "mp4";
  }
  return false;
}

/**
 * Fetches a file as a Blob with authorization tokens and cookies attached,
 * returning a revocable object URL for browser rendering.
 */
export async function fetchFileBlobUrl(
  url: string,
  signal?: AbortSignal,
): Promise<{ blobUrl: string; blob: Blob; contentType: string }> {
  if (!url || !url.trim()) {
    throw new Error("Invalid or empty file URL provided.");
  }

  const cleanUrl = url.trim();

  // If already a local blob URL
  if (cleanUrl.startsWith("blob:")) {
    const response = await fetch(cleanUrl, { signal });
    const blob = await response.blob();
    return {
      blobUrl: cleanUrl,
      blob,
      contentType: blob.type || "application/octet-stream",
    };
  }

  const response = await axiosInstance.get(cleanUrl, {
    responseType: "blob",
    signal,
  });

  const rawContentType = response.headers["content-type"];
  const contentType =
    typeof rawContentType === "string" ? rawContentType : "application/octet-stream";

  const blob = new Blob([response.data], { type: contentType });
  const blobUrl = URL.createObjectURL(blob);

  return { blobUrl, blob, contentType };
}
