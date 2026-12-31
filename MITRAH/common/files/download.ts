import { axiosInstance } from "@/services/axios-client";
import { resolveFileName } from "@/utils/file";
import { showToast } from "@/utils/toast";
import { DownloadOptions } from "./types";
import { ApiEndpoints } from "@/services/api";

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
    __nativeBlobDownloadAck?: (
      id: string,
      index: number,
      error?: string,
    ) => void;
  }
}
const BLOB_CHUNK_SIZE = 256 * 1024;
const pendingAcks = new Map<string, (error?: string) => void>();
const activeDownloads = new Set<string>();
if (typeof window !== "undefined") {
  window.__nativeBlobDownloadAck = (id, index, error) => {
    const key = `${id}:${index}`;
    const callback = pendingAcks.get(key);

    if (callback) {
      pendingAcks.delete(key);
      callback(error);
    }
  };
}

/**
 * Extracts a filename from the Content-Disposition header.
 */
export function parseContentDispositionFilename(
  disposition?: string | null,
): string | null {
  if (!disposition || typeof disposition !== "string") {
    return null;
  }

  // 1. Try RFC 5987 / UTF-8 format (filename*=UTF-8''...)
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match && utf8Match[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  // 2. Standard format (filename="...")
  const standardMatch = disposition.match(/filename=["']?([^"';]+)["']?/i);
  if (standardMatch && standardMatch[1]) {
    return standardMatch[1].trim();
  }

  return null;
}

/**
 * Triggers a browser download of a given Blob with the provided filename.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

/**
 * Downloads a file from an arbitrary URL via blob to ensure cross-origin/protected
 * downloads trigger proper file saving with headers intact.
 */

async function downloadBlobToNative(
  blob: Blob,
  fileName: string,
  mimeType: string,
): Promise<void> {
  if (typeof window === "undefined" || !window.ReactNativeWebView) {
    throw new Error("React Native WebView bridge is unavailable.");
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const sendAndWait = (index: number, message: Record<string, unknown>) =>
    new Promise<void>((resolve, reject) => {
      const key = `${id}:${index}`;
      const timeout = setTimeout(() => {
        pendingAcks.delete(key);
        reject(new Error("Native acknowledgement timeout"));
      }, 30000);
      pendingAcks.set(key, (error) => {
        clearTimeout(timeout);
        error ? reject(new Error(error)) : resolve();
      });
      window.ReactNativeWebView!.postMessage(JSON.stringify(message));
    });
  try {
    await sendAndWait(-1, {
      type: "BLOB_DOWNLOAD_START",
      id,
      fileName,
      mimeType,
      expectedBytes: blob.size,
    });
    // Small settling delay so the native handler can register the id
    // before the first chunk arrives.
    await new Promise<void>((r) => setTimeout(r, 50));
    let index = 0;
    for (let offset = 0; offset < blob.size; offset += BLOB_CHUNK_SIZE) {
      const buffer = await blob
        .slice(offset, offset + BLOB_CHUNK_SIZE)
        .arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      await sendAndWait(index, {
        type: "BLOB_DOWNLOAD_CHUNK",
        id,
        index,
        data: window.btoa(binary),
      });

      index++;
    }
    await sendAndWait(-2, {
      type: "BLOB_DOWNLOAD_FINISH",
      id,
    });
  } catch (error) {
    window.ReactNativeWebView?.postMessage(
      JSON.stringify({
        type: "BLOB_DOWNLOAD_ABORT",
        id,
      }),
    );
    throw error;
  }
}

export async function downloadFileFromUrl(
  url: string,
  options: DownloadOptions = {},
): Promise<void> {
  const { preferredFileName, contentType, showNotifications = true } = options;

  if (showNotifications && preferredFileName) {
    showToast.success(`Downloading "${preferredFileName}"...`);
  }

  try {
    const response = await axiosInstance.get(url, {
      responseType: "blob",
    });

    const headerFilename = parseContentDispositionFilename(
      response.headers["content-disposition"],
    );

    const rawHeaderType = response.headers["content-type"];
    const headerTypeStr =
      typeof rawHeaderType === "string" ? rawHeaderType : "";
    const resolvedContentType =
      contentType || headerTypeStr || "application/octet-stream";

    let finalFileName = headerFilename;
    if (!finalFileName) {
      finalFileName = preferredFileName
        ? resolveFileName(preferredFileName, resolvedContentType)
        : resolveFileName("download", resolvedContentType);
    } else if (!finalFileName.includes(".") && resolvedContentType) {
      finalFileName = resolveFileName(finalFileName, resolvedContentType);
    }

    const blob = new Blob([response.data], {
      type: resolvedContentType,
    });

    if (typeof window !== "undefined" && window.ReactNativeWebView) {
      await downloadBlobToNative(blob, finalFileName, resolvedContentType);
    } else {
      downloadBlob(blob, finalFileName);
    }
  } catch (error) {
    if (showNotifications) {
      showToast.error(
        "Failed to download file. Please check your network connection.",
      );
    }
    throw error;
  }
}

/**
 * Downloads a course material file by its ID using the backend API endpoint.
 */
export async function downloadMaterialById(
  materialId: string,
  preferredFileName?: string,
  contentType?: string,
): Promise<void> {
  // Guard against concurrent duplicate downloads for the same material
  if (activeDownloads.has(materialId)) {
    return;
  }
  activeDownloads.add(materialId);
  const downloadUrl = ApiEndpoints.Material.download(materialId);
  try {
    await downloadFileFromUrl(downloadUrl, {
      preferredFileName,
      contentType,
      showNotifications: true,
    });
  } finally {
    activeDownloads.delete(materialId);
  }
}
