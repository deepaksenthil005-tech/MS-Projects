"use client";

import React from "react";
import { Download, Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { MaterialResponseDto } from "@/types/material";
import { formatFileSize } from "@/common/files";
import { getExtensionFromContentType } from "@/utils/file";

export interface CourseMaterialsGridCardProps {
  mat: MaterialResponseDto & { moduleTag?: string };
  visuals: { icon: React.ReactNode; boxClass: string; badgeClass: string };
  downloadingId: string | null;
  readOnly: boolean;
  formatDate: (d?: string | null) => string;
  onPreview: (mat: MaterialResponseDto) => void;
  onDownload: (mat: MaterialResponseDto) => void;
  onStartEdit: (mat: MaterialResponseDto) => void;
  onDelete: (mat: MaterialResponseDto) => void;
}

export const CourseMaterialsGridView: React.FC<{
  items: MaterialResponseDto[];
  downloadingId: string | null;
  readOnly: boolean;
  formatDate: (d?: string | null) => string;
  getFileVisuals: (
    ct?: string,
    title?: string,
  ) => { icon: React.ReactNode; boxClass: string; badgeClass: string };
  onPreview: (mat: MaterialResponseDto) => void;
  onDownload: (mat: MaterialResponseDto) => void;
  onStartEdit: (mat: MaterialResponseDto) => void;
  onDelete: (mat: MaterialResponseDto) => void;
}> = ({
  items,
  downloadingId,
  readOnly,
  formatDate,
  getFileVisuals,
  onPreview,
  onDownload,
  onStartEdit,
  onDelete,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {items.map((mat) => {
        const rich = mat as MaterialResponseDto & { moduleTag?: string };
        const visuals = getFileVisuals(mat.contentType, mat.title);
        const extLabel =
          getExtensionFromContentType(mat.contentType, mat.title)
            .replace(".", "")
            .toUpperCase() || "FILE";
        return (
          <div
            key={mat.materialId}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 flex flex-col justify-between gap-4 hover:shadow-md hover:border-indigo-200 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${visuals.boxClass}`}
                >
                  {visuals.icon}
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${visuals.badgeClass}`}
                >
                  {extLabel}
                </span>
              </div>
              <div>
                {rich.moduleTag && (
                  <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-1.5">
                    {rich.moduleTag}
                  </span>
                )}
                <h4
                  className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug"
                  title={mat.title}
                >
                  {mat.title}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {formatFileSize(mat.fileSizeBytes)} •{" "}
                  {formatDate(mat.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onPreview(mat)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              {!readOnly && (
                <div className="flex items-center gap-0.5">
                  <Tooltip content="Download">
                    <button
                      type="button"
                      onClick={() => onDownload(mat)}
                      disabled={downloadingId === mat.materialId}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer disabled:opacity-50"
                      aria-label="Download File"
                    >
                      {downloadingId === mat.materialId ? (
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </button>
                  </Tooltip>
                  <Tooltip content="Rename">
                    <button
                      type="button"
                      onClick={() => onStartEdit(mat)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                      aria-label="Rename Material"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </Tooltip>
                  <Tooltip content="Delete">
                    <button
                      type="button"
                      onClick={() => onDelete(mat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      aria-label="Delete File"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
