"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import { FilePreviewModal } from "@/components/common/files";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import noHistoryAnimation from "../../../../../public/animations/No History.json";
import { MaterialResponseDto } from "@/types/material";
import { resolveFileName, resolveMaterialPreviewUrl } from "@/utils/file";
import { materialService } from "@/services/materials";
import { showToast } from "@/utils/toast";
import { useDeleteMaterial, useUpdateMaterial } from "@/hooks/useMaterials";
import RenameMaterialModal from "./RenameMaterialModal";
import { CourseMaterialsItems } from "./CourseMaterialsItems";
import { CourseMaterialsHeader } from "./CourseMaterialsHeader";

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export interface CourseMaterialsTabProps {
  items: MaterialResponseDto[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize?: number;
  isLoading: boolean;
  isFetching: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onPageChange: (page: number) => void;
  onUpload?: () => void;
  onRefetch?: () => void;
  readOnly?: boolean;
}

export const CourseMaterialsTab: React.FC<CourseMaterialsTabProps> = ({
  items,
  totalCount,
  totalPages,
  currentPage,
  pageSize = 8,
  isLoading,
  isFetching,
  searchQuery = "",
  onSearchChange,
  onPageChange,
  onUpload,
  readOnly = false,
}) => {
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewingMaterial, setPreviewingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [deletingMaterial, setDeletingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [editingMaterial, setEditingMaterial] =
    useState<MaterialResponseDto | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const deleteMaterialMutation = useDeleteMaterial();
  const updateMaterialMutation = useUpdateMaterial();

  const handleDownload = async (mat: MaterialResponseDto) => {
    if (readOnly) return;
    try {
      setDownloadingId(mat.materialId);
      const filename = resolveFileName(mat.title, mat.contentType);
      await materialService.downloadMaterial(mat.materialId, filename);
      showToast.success(`Downloaded "${filename}".`);
    } catch {
      showToast.error("Failed to download material.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMaterial) return;
    try {
      await deleteMaterialMutation.mutateAsync(deletingMaterial.materialId);
      showToast.success(`"${deletingMaterial.title}" deleted.`);
      setDeletingMaterial(null);
    } catch {
      showToast.error("Failed to delete material.");
    }
  };

  const handleSaveTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMaterial) return;
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError("Material title cannot be empty.");
      return;
    }
    if (trimmed === editingMaterial.title) {
      setEditingMaterial(null);
      return;
    }
    try {
      await updateMaterialMutation.mutateAsync({
        materialId: editingMaterial.materialId,
        title: trimmed,
      });
      showToast.success("Material title updated.");
      setEditingMaterial(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update title.";
      setEditError(msg);
      showToast.error(msg);
    }
  };

  return (
    <div className="pt-5 space-y-5">
      <CourseMaterialsHeader
        totalCount={totalCount}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        readOnly={readOnly}
        onUpload={onUpload}
      />

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading materials...</p>
        </div>
      ) : items.length === 0 ? (
        searchQuery ? (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={noHistoryAnimation}
                width={180}
                height={180}
              />
            }
            title="No materials found"
            description={`No materials match your search for "${searchQuery}".`}
            actionLabel="Clear Search"
            onAction={() => onSearchChange?.("")}
          />
        ) : (
          <EmptyState
            animation={
              <LottieAnimation
                animationData={emptyAnimation}
                width={180}
                height={180}
              />
            }
            title="No study materials uploaded yet"
            description={
              readOnly
                ? "Study materials and attachments for this course will appear here once uploaded."
                : "Upload lecture notes, PDFs, code files, or presentations for enrolled students."
            }
            actionLabel={readOnly ? undefined : "Upload First Material"}
            onAction={readOnly ? undefined : onUpload}
          />
        )
      ) : (
        <div className="space-y-4">
          <CourseMaterialsItems
            items={items}
            viewMode={viewMode}
            downloadingId={downloadingId}
            readOnly={readOnly}
            onPreview={setPreviewingMaterial}
            onDownload={handleDownload}
            onStartEdit={(mat) => {
              setEditingMaterial(mat);
              setEditTitle(mat.title);
              setEditError(null);
            }}
            onDelete={setDeletingMaterial}
          />

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            showPageNumbers
            alwaysShow
            itemLabel="materials"
          />
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingMaterial)}
        onClose={() => setDeletingMaterial(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Material"
        itemName={deletingMaterial?.title}
        message="Are you sure you want to delete this study material? This action cannot be undone."
        confirmText="Delete Material"
        isLoading={deleteMaterialMutation.isPending}
      />

      {previewingMaterial && (
        <FilePreviewModal
          isOpen={Boolean(previewingMaterial)}
          onClose={() => setPreviewingMaterial(null)}
          showDownload={!readOnly}
          file={{
            id: previewingMaterial.materialId,
            title: previewingMaterial.title,
            fileName: resolveFileName(
              previewingMaterial.title,
              previewingMaterial.contentType,
            ),
            contentType: previewingMaterial.contentType,
            fileSize: previewingMaterial.fileSizeBytes,
            url: resolveMaterialPreviewUrl(previewingMaterial),
            uploadedAt: formatDate(previewingMaterial.createdAt),
          }}
          onDownload={
            !readOnly ? () => handleDownload(previewingMaterial) : undefined
          }
        />
      )}

      {editingMaterial && (
        <RenameMaterialModal
          material={editingMaterial}
          editTitle={editTitle}
          editError={editError}
          isSaving={updateMaterialMutation.isPending}
          onChange={(v) => {
            setEditTitle(v);
            if (editError) setEditError(null);
          }}
          onSubmit={handleSaveTitle}
          onClose={() => setEditingMaterial(null)}
        />
      )}
    </div>
  );
};

export default CourseMaterialsTab;
