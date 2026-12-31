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

export interface ResourceCardProps {
  resource: ResourceItem;
  onPreview: (resource: ResourceItem) => void;
  onDownload?: (resource: ResourceItem) => void;
  index?: number;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onPreview,
  index = 0,
}) => {
  const getFileBadge = (type: ResourceType) => {
    switch (type) {
      case "pdf":
        return {
          icon: <FileText className="w-5 h-5 text-rose-600 stroke-[2]" />,
          bg: "bg-rose-50 border-rose-100",
          tag: "PDF Document",
        };
      case "presentation":
        return {
          icon: <Presentation className="w-5 h-5 text-amber-600 stroke-[2]" />,
          bg: "bg-amber-50 border-amber-100",
          tag: "Presentation",
        };
      case "zip":
        return {
          icon: <Archive className="w-5 h-5 text-orange-600 stroke-[2]" />,
          bg: "bg-orange-50 border-orange-100",
          tag: "Archive ZIP",
        };
      case "code":
        return {
          icon: <Code2 className="w-5 h-5 text-indigo-600 stroke-[2]" />,
          bg: "bg-indigo-50 border-indigo-100",
          tag: "Source Code",
        };
      case "data":
        return {
          icon: <Database className="w-5 h-5 text-emerald-600 stroke-[2]" />,
          bg: "bg-emerald-50 border-emerald-100",
          tag: "Spreadsheet",
        };
      case "image":
        return {
          icon: <ImageIcon className="w-5 h-5 text-teal-600 stroke-[2]" />,
          bg: "bg-teal-50 border-teal-100",
          tag: "Image",
        };
      case "video":
        return {
          icon: <Video className="w-5 h-5 text-violet-600 stroke-[2]" />,
          bg: "bg-violet-50 border-violet-100",
          tag: "MP4 Video",
        };
      case "text":
        return {
          icon: <FileText className="w-5 h-5 text-slate-600 stroke-[2]" />,
          bg: "bg-slate-50 border-slate-200",
          tag: "Text File",
        };
      case "doc":
      default:
        return {
          icon: <FileText className="w-5 h-5 text-blue-600 stroke-[2]" />,
          bg: "bg-blue-50 border-blue-100",
          tag: "Word Document",
        };
    }
  };

  const badge = getFileBadge(resource.fileType);

  return (
    <Card
      hoverable
      className="p-5 sm:p-6 flex flex-col justify-between border-slate-100 group transition-all duration-300 relative overflow-hidden animate-card-enter bg-white"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="space-y-4">
        {/* Top Meta Bar */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl ${badge.bg} border flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}
            >
              {badge.icon}
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block truncate max-w-[10rem]">
                {resource.courseName ?? "General"}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {badge.tag} •{resource.fileSize}
              </span>
            </div>
          </div>

          <span className="text-[10px] text-slate-400 font-medium bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
            {resource.uploadedAt}
          </span>
        </div>

        {/* Title & Optional Description */}
        <div className="space-y-1.5">
          <h3
            onClick={() => onPreview(resource)}
            className="text-base sm:text-[17px] font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer line-clamp-2 tracking-tight"
          >
            {resource.title}
          </h3>

          {resource.courseName && (
            <p className="text-xs font-semibold text-slate-500 truncate">
              Course Title:{" "}
              <span className="text-slate-700 font-bold">
                {resource.courseName}
              </span>
            </p>
          )}

          {resource.description && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal pt-1">
              {resource.description}
            </p>
          )}
        </div>

        {/* Optional Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {resource.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600"
              >
                {tag}
              </span>
            ))}
            {resource.tags.length > 3 && (
              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-400">
                +{resource.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">
          Size: {resource.fileSize}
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

export default ResourceCard;
