"use client";

import React from "react";
import {
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Presentation,
  Trash2,
  Video,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { MaterialResponseDto } from "@/types/material";
import { formatFileSize } from "@/common/files";
import { getExtensionFromContentType } from "@/utils/file";
import { CourseMaterialsGridView } from "./CourseMaterialsGridView";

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

const getFileVisuals = (contentType?: string, title?: string) => {
  const ext = title?.split(".").pop()?.toLowerCase() || "";
  const ct = contentType?.toLowerCase() || "";
  if (ct.includes("pdf") || ext === "pdf") {
    return {
      icon: <FileText className="w-5 h-5 text-rose-600" />,
      boxClass: "bg-rose-50 border-rose-100",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
    };
  }
  if (
    ct.includes("presentation") ||
    ct.includes("powerpoint") ||
    ["ppt", "pptx"].includes(ext)
  ) {
    return {
      icon: <Presentation className="w-5 h-5 text-amber-600" />,
      boxClass: "bg-amber-50 border-amber-100",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    };
  }
  if (ct.includes("word") || ["docx", "doc"].includes(ext)) {
    return {
      icon: <FileText className="w-5 h-5 text-blue-600" />,
      boxClass: "bg-blue-50 border-blue-100",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
    };
  }
  if (
    ct.includes("image") ||
    ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
  ) {
    return {
      icon: <ImageIcon className="w-5 h-5 text-emerald-600" />,
      boxClass: "bg-emerald-50 border-emerald-100",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    };
  }
  if (ct.startsWith("video/") || ext === "mp4") {
    return {
      icon: <Video className="w-5 h-5 text-violet-600" />,
      boxClass: "bg-violet-50 border-violet-100",
      badgeClass: "bg-violet-50 text-violet-700 border-violet-200/80",
    };
  }
  return {
    icon: <FileText className="w-5 h-5 text-indigo-600" />,
    boxClass: "bg-indigo-50 border-indigo-100",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  };
};

type RichMaterial = MaterialResponseDto & { moduleTag?: string };

export interface CourseMaterialsItemsProps {
  items: MaterialResponseDto[];
  viewMode: "list" | "grid";
  downloadingId: string | null;
  readOnly: boolean;
  onPreview: (mat: MaterialResponseDto) => void;
  onDownload: (mat: MaterialResponseDto) => void;
  onStartEdit: (mat: MaterialResponseDto) => void;
  onDelete: (mat: MaterialResponseDto) => void;
}

export const CourseMaterialsItems: React.FC<CourseMaterialsItemsProps> = ({
  items,
  viewMode,
  downloadingId,
  readOnly,
  onPreview,
  onDownload,
  onStartEdit,
  onDelete,
}) => {
  if (viewMode === "grid") {
    return (
      <CourseMaterialsGridView
        items={items}
        downloadingId={downloadingId}
        readOnly={readOnly}
        formatDate={formatDate}
        getFileVisuals={getFileVisuals}
        onPreview={onPreview}
        onDownload={onDownload}
        onStartEdit={onStartEdit}
        onDelete={onDelete}
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 border border-slate-200/90 rounded-2xl overflow-hidden bg-white">
      {items.map((mat) => {
        const rich = mat as RichMaterial;
        const visuals = getFileVisuals(mat.contentType, mat.title);
        const extLabel =
          getExtensionFromContentType(mat.contentType, mat.title)
            .replace(".", "")
            .toUpperCase() || "FILE";
        return (
          <div
            key={mat.materialId}
            className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center shrink-0 ${visuals.boxClass}`}
              >
                {visuals.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {mat.title}
                  </p>
                  {rich.moduleTag && (
                    <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                      {rich.moduleTag}
                    </span>
                  )}
                  <span
                    className={`hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase shrink-0 ${visuals.badgeClass}`}
                  >
                    {extLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 mt-1">
                  <span className="font-medium text-slate-500">
                    {formatFileSize(mat.fileSizeBytes)}
                  </span>
                  <span>•</span>
                  <span className="sm:hidden uppercase font-semibold text-slate-500">
                    {extLabel}
                  </span>
                  <span className="sm:hidden">•</span>
                  <span>Uploaded {formatDate(mat.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 shrink-0 pt-2 sm:pt-0 border-t border-slate-100 sm:border-0">
              <Tooltip content="Preview File">
                <button
                  type="button"
                  onClick={() => onPreview(mat)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition cursor-pointer"
                  aria-label="Preview File"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Preview</span>
                </button>
              </Tooltip>
              {!readOnly && (
                <>
                  <Tooltip content="Download File">
                    <button
                      type="button"
                      onClick={() => onDownload(mat)}
                      disabled={downloadingId === mat.materialId}
                      className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer disabled:opacity-50"
                      aria-label="Download File"
                    >
                      {downloadingId === mat.materialId ? (
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </button>
                  </Tooltip>
                  <Tooltip content="Rename Material">
                    <button
                      type="button"
                      onClick={() => onStartEdit(mat)}
                      className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                      aria-label="Rename Material"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </Tooltip>
                  <Tooltip content="Delete File">
                    <button
                      type="button"
                      onClick={() => onDelete(mat)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      aria-label="Delete File"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
