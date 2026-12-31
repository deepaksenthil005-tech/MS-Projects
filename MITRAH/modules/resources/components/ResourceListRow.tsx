"use client";

import React from "react";
import {
  FileText,
  Archive,
  Code2,
  Database,
  Presentation,
  Image as ImageIcon,
  Video,
  Eye,
} from "lucide-react";
import Card from "@/components/ui/Card";
import { ResourceItem, ResourceType } from "../types";

export interface ResourceListRowProps {
  resource: ResourceItem;
  onPreview: (resource: ResourceItem) => void;
  onDownload?: (resource: ResourceItem) => void;
}

export const ResourceListRow: React.FC<ResourceListRowProps> = ({
  resource,
  onPreview,
}) => {
  const getFileBadge = (type: ResourceType) => {
    switch (type) {
      case "pdf":
        return {
          icon: <FileText className="w-4 h-4 text-rose-600 stroke-[2]" />,
          bg: "bg-rose-50 border-rose-100",
          tag: "PDF Document",
        };
      case "presentation":
        return {
          icon: <Presentation className="w-4 h-4 text-amber-600 stroke-[2]" />,
          bg: "bg-amber-50 border-amber-100",
          tag: "Presentation",
        };
      case "zip":
        return {
          icon: <Archive className="w-4 h-4 text-orange-600 stroke-[2]" />,
          bg: "bg-orange-50 border-orange-100",
          tag: "Archive ZIP",
        };
      case "code":
        return {
          icon: <Code2 className="w-4 h-4 text-indigo-600 stroke-[2]" />,
          bg: "bg-indigo-50 border-indigo-100",
          tag: "Source Code",
        };
      case "data":
        return {
          icon: <Database className="w-4 h-4 text-emerald-600 stroke-[2]" />,
          bg: "bg-emerald-50 border-emerald-100",
          tag: "Spreadsheet",
        };
      case "image":
        return {
          icon: <ImageIcon className="w-4 h-4 text-teal-600 stroke-[2]" />,
          bg: "bg-teal-50 border-teal-100",
          tag: "Image",
        };
      case "video":
        return {
          icon: <Video className="w-4 h-4 text-violet-600 stroke-[2]" />,
          bg: "bg-violet-50 border-violet-100",
          tag: "MP4 Video",
        };
      case "text":
        return {
          icon: <FileText className="w-4 h-4 text-slate-600 stroke-[2]" />,
          bg: "bg-slate-50 border-slate-200",
          tag: "Text File",
        };
      case "doc":
      default:
        return {
          icon: <FileText className="w-4 h-4 text-blue-600 stroke-[2]" />,
          bg: "bg-blue-50 border-blue-100",
          tag: "Word Document",
        };
    }
  };

  const badge = getFileBadge(resource.fileType);

  return (
    <Card
      hoverable
      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-slate-100 bg-white group transition-all"
    >
      {/* Left: Icon & Meta */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div
          className={`w-11 h-11 rounded-xl ${badge.bg} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
        >
          {badge.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 truncate max-w-[12rem]">
              {resource.courseName ?? "General"}
            </span>
            <span className="text-[10px] text-slate-400">•</span>
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
              {badge.tag} •{resource.fileSize}
            </span>
          </div>

          <h4
            onClick={() => onPreview(resource)}
            className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer truncate"
          >
            {resource.title}
          </h4>

          {resource.courseName && (
            <p className="text-xs text-slate-500 truncate mt-0.5">
              Course Title:{" "}
              <span className="font-semibold text-slate-700">
                {resource.courseName}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
        <span className="text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
          {resource.uploadedAt}
        </span>
        <button
          type="button"
          onClick={() => onPreview(resource)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200/80 hover:border-indigo-600 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Preview</span>
        </button>
      </div>
    </Card>
  );
};

export default ResourceListRow;
