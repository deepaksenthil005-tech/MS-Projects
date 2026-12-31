"use client";

import React, { useState, useEffect, useMemo } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import {
  X,
  FolderOpen,
  UploadCloud,
  Download,
  Trash2,
  Loader2,
  AlertCircle,
  FileText,
  Presentation,
  Image as ImageIcon,
  Video,
  Eye,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import RenameMaterialModal from "@/modules/admin/components/courseDetail/RenameMaterialModal";
import { Course } from "../types";
import {
  useMaterialsByCourse,
  useDeleteMaterial,
  useUpdateMaterial,
} from "@/hooks/useMaterials";
import { materialService } from "@/services/materials";
import { showToast } from "@/utils/toast";
import type { MaterialResponseDto } from "@/types/material";
import {
  resolveFileName,
  getExtensionFromContentType,
  resolveMaterialPreviewUrl,
} from "@/utils/file";
import Tooltip from "@/components/ui/Tooltip";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import { FilePreviewModal } from "@/components/common/files";
import { formatFileSize } from "@/common/files";

export interface CourseMaterialsModalProps {
  course: Course | null;
  onClose: () => void;
  onOpenUpload?: (courseId: string) => void;
  readOnly?: boolean;
}

export const CourseMaterialsModal: React.FC<CourseMaterialsModalProps> = ({
  course,
  onClose,
  onOpenUpload,
  readOnly = false,
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewingMaterial, setPreviewingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [deletingMaterial, setDeletingMaterial] =
    useState<MaterialResponseDto | null>(null);

  // Edit material title state
  const [editingMaterial, setEditingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 6;

  const deleteMutation = useDeleteMaterial();
  const updateMutation = useUpdateMaterial();

  const courseId = course?.courseId || course?.id || "";

  // Reset page when course changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [courseId]);

  // ── GET /api/v1/Material/Course/{courseId} with Pagination ──
  const {
    data: materialsResponse,
    isLoading: apiLoading,
    isError: apiError,
    error,
    refetch,
    isFetching,
  } = useMaterialsByCourse(
    courseId,
    {
      start: (currentPage - 1) * PAGE_SIZE,
      length: PAGE_SIZE,
      pageNumber: currentPage,
      pageSize: PAGE_SIZE,
    },
    {
      enabled: Boolean(course && courseId),
      placeholderData: keepPreviousData,
    },
  );

  const isLoading = apiLoading;
  const isError = apiError;

  const pageData = materialsResponse?.data;
  const materials: MaterialResponseDto[] = useMemo(() => {
    if (Array.isArray(pageData?.items)) {
      return pageData.items;
    }
    if (Array.isArray(pageData)) {
      return pageData as unknown as MaterialResponseDto[];
    }
    if (Array.isArray(materialsResponse)) {
      return materialsResponse as unknown as MaterialResponseDto[];
    }
    return [];
  }, [pageData, materialsResponse]);

  const totalCount = pageData?.totalCount ?? materials.length;
  const totalPages =
    pageData?.totalPages ??
    (totalCount > 0 ? Math.ceil(totalCount / PAGE_SIZE) : 1);

  // Auto-clamp page if totalPages changes
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, totalCount);

  if (!course) return null;

  const getFileIcon = (contentType?: string, title?: string) => {
    const ext = title?.split(".").pop()?.toLowerCase() || "";
    const ct = contentType?.toLowerCase() || "";
    if (ct.includes("pdf") || ext === "pdf") {
      return <FileText className="w-4 h-4 text-rose-500" />;
    }
    if (
      ct.includes("presentation") ||
      ct.includes("powerpoint") ||
      ["ppt", "pptx"].includes(ext)
    ) {
      return <Presentation className="w-4 h-4 text-amber-500" />;
    }
    if (ct.includes("word") || ["docx", "doc"].includes(ext)) {
      return <FileText className="w-4 h-4 text-blue-500" />;
    }
    if (
      ct.startsWith("image/") ||
      ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)
    ) {
      return <ImageIcon className="w-4 h-4 text-cyan-500" />;
    }
    if (ct.startsWith("video/") || ext === "mp4") {
      return <Video className="w-4 h-4 text-violet-500" />;
    }
    return <FileText className="w-4 h-4 text-slate-500" />;
  };

  const handleDownload = async (mat: MaterialResponseDto) => {
    try {
      setDownloadingId(mat.materialId);
      const fileName = resolveFileName(mat.title, mat.contentType);
      if (readOnly) {
        const blob = new Blob(
          [
            `Mitrah Academy — Study Material Summary\n\nTitle: ${mat.title}\nType: ${mat.contentType}\nSize: ${formatFileSize(mat.fileSizeBytes)}\n`,
          ],
          { type: "text/plain;charset=utf-8" },
        );
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${mat.title.replace(/[^a-zA-Z0-9._-]+/g, "_")}.txt`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast.success(`Downloaded "${fileName}".`);
        return;
      }
      await materialService.downloadMaterial(
        mat.materialId,
        fileName,
        mat.contentType,
      );
    } catch {
      showToast.error(
        "Failed to download file. Please check server connection.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMaterial) return;
    try {
      await deleteMutation.mutateAsync(deletingMaterial.materialId);
      showToast.success("Material deleted successfully.");
      setDeletingMaterial(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete material.";
      showToast.error(msg);
    }
  };

  const handleStartEdit = (mat: MaterialResponseDto) => {
    setEditingMaterial(mat);
    setEditTitle(mat.title);
    setEditError(null);
  };

  const handleSaveTitle = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!editingMaterial) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setEditError("Material title cannot be empty.");
      return;
    }

    if (trimmedTitle === editingMaterial.title) {
      setEditingMaterial(null);
      return;
    }

    try {
      await updateMutation.mutateAsync({
        materialId: editingMaterial.materialId,
        title: trimmedTitle,
      });
      showToast.success("Material title updated successfully.");
      setEditingMaterial(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update material title.";
      setEditError(msg);
      showToast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl xl:max-w-5xl max-h-[85vh] sm:max-h-[90vh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1e1b4b] to-[#312e81] p-3 sm:p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-cyan-300 shrink-0">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-bold leading-tight">
                Course Materials
              </h3>
              <p className="text-xs text-indigo-200 truncate max-w-[190px] sm:max-w-xl">
                Course Title:{" "}
                <span className="font-semibold text-white">{course.title}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Course description preview */}
        {course.description && (
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed max-h-48 overflow-y-auto">
            <span className="font-bold text-slate-900 block mb-1">
              Course Overview:
            </span>
            <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-slate-600 font-normal">
              {course.description}
            </p>
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4 flex-1 min-h-0 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Attached Files ({totalCount})
              </h4>
              {isFetching && !isLoading && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              )}
            </div>

            {!readOnly && onOpenUpload && (
              <button
                type="button"
                onClick={() => onOpenUpload(courseId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer active:scale-95"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
            )}
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
              <p className="text-xs font-semibold text-slate-500">
                Fetching materials ...
              </p>
            </div>
          )}

          {/* Error state */}
          {!isLoading && isError && (
            <div className="py-8 text-center flex flex-col items-center justify-center">
              <AlertCircle className="w-8 h-8 text-rose-500 mb-2" />
              <p className="text-sm font-bold text-slate-800">
                Failed to load materials
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                {error?.message || "Could not fetch materials for this course."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Files list */}
          {!isLoading && !isError && materials.length > 0 && (
            <div className="space-y-2.5">
              {materials.map((mat) => {
                const resolvedName = resolveFileName(
                  mat.title,
                  mat.contentType,
                );
                const ext = getExtensionFromContentType(
                  mat.contentType,
                  mat.title,
                );

                return (
                  <div
                    key={mat.materialId}
                    className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 hover:bg-slate-100/60 transition group"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full sm:flex-1">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        {getFileIcon(mat.contentType, mat.title)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate min-w-0">
                            {resolvedName}
                          </p>
                          {ext && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-200/70 text-slate-600 shrink-0">
                              {ext.replace(".", "")}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 mt-1">
                          <span className="font-medium text-slate-600">
                            {formatFileSize(mat.fileSizeBytes)}
                          </span>
                          <span>•</span>
                          <span>
                            {new Date(mat.createdAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span className="truncate min-w-0">
                            Uploaded by {mat.uploadedByName || "Admin"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t border-slate-200/70 sm:border-0">
                      {/* Edit Material Title */}
                      {!readOnly && (
                        <Tooltip content="Edit Material Title">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(mat)}
                            disabled={updateMutation.isPending}
                            className="w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer disabled:opacity-50"
                            aria-label="Edit Material Title"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      )}

                      {/* Preview Material */}
                      <Tooltip content="Preview Material">
                        <button
                          type="button"
                          onClick={() => setPreviewingMaterial(mat)}
                          className="w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          aria-label="Preview Material"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </Tooltip>

                      {/* Download Material */}
                      {!readOnly && (
                        <Tooltip content="Download File">
                          <button
                            type="button"
                            onClick={() => handleDownload(mat)}
                            disabled={downloadingId === mat.materialId}
                            className="w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer disabled:opacity-50"
                            aria-label="Download File"
                          >
                            {downloadingId === mat.materialId ? (
                              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}
                          </button>
                        </Tooltip>
                      )}

                      {/* Delete Material */}
                      {!readOnly && (
                        <Tooltip content="Delete File">
                          <button
                            type="button"
                            onClick={() => setDeletingMaterial(mat)}
                            disabled={deleteMutation.isPending}
                            className="w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                            aria-label="Delete File"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !isError && materials.length === 0 && (
            <div className="py-10 text-center flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl">
              <FolderOpen className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-700">
                No materials attached yet
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Click &ldquo;Upload File&rdquo; to attach lecture slides,
                documents, or code.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Pagination summary & controls */}
          {!isLoading && !isError && totalCount > 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full sm:w-auto flex-1 mr-0 sm:mr-4">
              <span className="text-xs text-slate-500 font-medium">
                Showing <strong className="text-slate-700">{startItem}</strong>–
                <strong className="text-slate-700">{endItem}</strong> of{" "}
                <strong className="text-slate-700">{totalCount}</strong>{" "}
                materials
              </span>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <Tooltip content="Previous page">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage <= 1 || isFetching}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer shadow-2xs"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                  </Tooltip>
                  <span className="text-xs font-semibold px-2 text-slate-700">
                    Page <span className="text-indigo-600">{currentPage}</span>{" "}
                    of {totalPages}
                  </span>
                  <Tooltip content="Next page">
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage >= totalPages || isFetching}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer shadow-2xs"
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </div>
              )}
            </div>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer shrink-0 self-end sm:self-center"
          >
            Close
          </button>
        </div>
      </div>

      {/* ── Edit Material Title Modal ── */}
      {editingMaterial && (
        <RenameMaterialModal
          material={editingMaterial}
          editTitle={editTitle}
          editError={editError}
          isSaving={updateMutation.isPending}
          onChange={(v) => {
            setEditTitle(v);
            if (editError) setEditError(null);
          }}
          onSubmit={handleSaveTitle}
          onClose={() => setEditingMaterial(null)}
        />
      )}

      {/* ── Separate Common Delete Confirmation Popup ── */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingMaterial)}
        onClose={() => setDeletingMaterial(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Material"
        itemName={
          deletingMaterial
            ? resolveFileName(
                deletingMaterial.title,
                deletingMaterial.contentType,
              )
            : ""
        }
        isLoading={deleteMutation.isPending}
      />

      {/* ── Interactive File Preview Modal ── */}
      <FilePreviewModal
        isOpen={Boolean(previewingMaterial)}
        onClose={() => setPreviewingMaterial(null)}
        showDownload={!readOnly}
        file={
          previewingMaterial
            ? {
                id: previewingMaterial.materialId,
                title: previewingMaterial.title,
                fileName: resolveFileName(
                  previewingMaterial.title,
                  previewingMaterial.contentType,
                ),
                contentType: previewingMaterial.contentType,
                fileSize: previewingMaterial.fileSizeBytes,
                url: resolveMaterialPreviewUrl(previewingMaterial),
                uploadedAt: new Date(
                  previewingMaterial.createdAt,
                ).toLocaleDateString(),
              }
            : null
        }
        onDownload={
          !readOnly && previewingMaterial
            ? () => handleDownload(previewingMaterial)
            : undefined
        }
      />
    </div>
  );
};

export default CourseMaterialsModal;
