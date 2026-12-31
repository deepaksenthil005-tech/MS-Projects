import { PagedResult } from './api';

export type MaterialType =
  | 'document'
  | 'presentation'
  | 'code'
  | 'notes'
  | 'dataset'
  | 'video'
  | 'other';

export interface CourseMaterial {
  id: string;
  courseId: string;
  courseTitle?: string;
  title: string;
  description?: string;
  contentType: string; // e.g. "application/pdf"
  fileSizeBytes: number;
  formattedSize: string; // e.g. "2.4 MB"
  fileType: MaterialType;
  fileName: string;
  downloadUrl?: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt: string;
  updatedAt?: string;
  downloadsCount?: number;
  moduleTag?: string; // e.g. "Module 1: Foundations"
}

export interface MaterialResponseDto {
  materialId: string;
  tenantId?: number;
  courseId: string;
  courseTitle?: string;
  title: string;
  contentType: string;
  fileSizeBytes: number;
  filePath?: string | null;
  uploadedBy: string;
  uploadedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UploadMaterialPayload {
  courseId: string;
  title: string;
  file: File;
  description?: string;
  moduleTag?: string;
  onUploadProgress?: (progressPercent: number) => void;
}

export interface UpdateMaterialPayload {
  materialId: string;
  title: string;
}

export interface GetMaterialsParams {
  courseId?: string;
  search?: string;
  start?: number;
  length?: number;
  pageNumber?: number;
  pageSize?: number;
  sortCol?: string;
  sortDir?: 'asc' | 'desc';
}

export type MaterialsPagedResult = PagedResult<MaterialResponseDto>;
