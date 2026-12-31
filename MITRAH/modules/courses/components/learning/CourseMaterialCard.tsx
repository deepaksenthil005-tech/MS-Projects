"use client";

import React from "react";
import {
  Eye,
  FileText,
  Presentation,
  Image as ImageIcon,
  Video,
  Paperclip,
} from "lucide-react";
import { formatFileSize } from "@/common/files";
import { getExtensionFromContentType, resolveFileName } from "@/utils/file";
import { MaterialResponseDto } from "@/types/material";
import Tooltip from "@/components/ui/Tooltip";

export interface CourseMaterialCardProps {
  material: MaterialResponseDto;
  instructor?: string;
  onPreview: (material: MaterialResponseDto) => void;
}

function getFileIcon(contentType?: string, title?: string) {
  const ext = title?.split(".").pop()?.toLowerCase() || "";
  const ct = contentType?.toLowerCase() || "";
  if (ct.includes("pdf") || ext === "pdf") {
    return <FileText className="w-5 h-5 text-rose-500" />;
  }
  if (
    ct.includes("presentation") ||
    ct.includes("powerpoint") ||
    ["ppt", "pptx"].includes(ext)
  ) {
    return <Presentation className="w-5 h-5 text-amber-500" />;
  }
  if (ct.includes("word") || ["docx", "doc"].includes(ext)) {
    return <FileText className="w-5 h-5 text-blue-500" />;
  }
  if (
    ct.startsWith("image/") ||
    ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)
  ) {
    return <ImageIcon className="w-5 h-5 text-cyan-500" />;
  }
  if (ct.startsWith("video/") || ext === "mp4") {
    return <Video className="w-5 h-5 text-violet-500" />;
  }
  return <Paperclip className="w-5 h-5 text-indigo-500" />;
}

export const CourseMaterialCard: React.FC<CourseMaterialCardProps> = ({
  material,
  instructor = "Instructor",
  onPreview,
}) => {
  const ext =
    getExtensionFromContentType(material.contentType, material.title)
      .replace(".", "")
      .toUpperCase() || "FILE";
  const resolvedName = resolveFileName(material.title, material.contentType);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-4.5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 group">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          {getFileIcon(material.contentType, material.title)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Tooltip content={resolvedName}>
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                {resolvedName}
              </h4>
            </Tooltip>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-slate-100 text-slate-600 shrink-0">
              {ext}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-medium mt-1">
            <span className="font-semibold text-slate-600">
              {formatFileSize(material.fileSizeBytes)}
            </span>
            <span className="text-slate-300">•</span>
            <span>
              {new Date(material.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="text-slate-300">•</span>
            <span className="truncate">
              By {material.uploadedByName || instructor}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end shrink-0 sm:self-center">
        <Tooltip content="Preview Material">
          <button
            type="button"
            onClick={() => onPreview(material)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200/80 hover:border-indigo-600 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
            aria-label="Preview Material"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </Tooltip>
      </div>
    </div>
  );
};

export default CourseMaterialCard;

