/**
 * Common File Operations and Universal Preview Type Definitions
 */

export type CommonFileType =
  | "pdf"
  | "document"
  | "presentation"
  | "image"
  | "video"
  | "other";

export interface FileValidationOptions {
  maxSizeInBytes?: number;
  maxVideoSizeInBytes?: number;
  allowedExtensions?: string[];
  allowedMimeTypes?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export interface DownloadOptions {
  preferredFileName?: string;
  contentType?: string;
  showNotifications?: boolean;
}

export interface PreviewableFile {
  id?: string;
  title: string;
  fileName: string;
  fileType?: string;
  fileSize?: string | number;
  url?: string;
  contentType?: string;
  description?: string;
  summary?: string;
  highlights?: string[];
  tags?: string[];
  uploadedAt?: string;
}
