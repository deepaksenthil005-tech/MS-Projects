"use client";

import React, { useState } from "react";
import {
  FileText,
  Archive,
  Code2,
  Database,
  Presentation,
  Image as ImageIcon,
  Video,
  BookOpen,
  Maximize2,
  Info,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { ResourceItem, ResourceType } from "../types";
import { UniversalFileViewer } from "@/components/common/files";
import { ApiEndpoints } from "@/services/api";

export interface ResourcePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: ResourceItem | null;
  onDownload?: (resource: ResourceItem) => void;
}

export const ResourcePreviewModal: React.FC<ResourcePreviewModalProps> = ({
  isOpen,
  onClose,
  resource,
}) => {
  const [activeTab, setActiveTab] = useState<"viewer" | "details">("viewer");

  if (!resource) return null;

  const effectiveUrl =
    resource.fileUrl ||
    (resource.id ? ApiEndpoints.Material.download(resource.id) : "");

  const getFileBadge = (type: ResourceType) => {
    switch (type) {
      case "pdf":
        return {
          icon: <FileText className="w-6 h-6 text-rose-600 stroke-[2]" />,
          bg: "bg-rose-50 border-rose-100",
          tag: "PDF Document",
        };
      case "presentation":
        return {
          icon: <Presentation className="w-6 h-6 text-amber-600 stroke-[2]" />,
          bg: "bg-amber-50 border-amber-100",
          tag: "Presentation",
        };
      case "zip":
        return {
          icon: <Archive className="w-6 h-6 text-orange-600 stroke-[2]" />,
          bg: "bg-orange-50 border-orange-100",
          tag: "ZIP Archive",
        };
      case "code":
        return {
          icon: <Code2 className="w-6 h-6 text-indigo-600 stroke-[2]" />,
          bg: "bg-indigo-50 border-indigo-100",
          tag: "Source Code",
        };
      case "data":
        return {
          icon: <Database className="w-6 h-6 text-emerald-600 stroke-[2]" />,
          bg: "bg-emerald-50 border-emerald-100",
          tag: "Spreadsheet",
        };
      case "image":
        return {
          icon: <ImageIcon className="w-6 h-6 text-teal-600 stroke-[2]" />,
          bg: "bg-teal-50 border-teal-100",
          tag: "Image",
        };
      case "video":
        return {
          icon: <Video className="w-6 h-6 text-violet-600 stroke-[2]" />,
          bg: "bg-violet-50 border-violet-100",
          tag: "MP4 Video",
        };
      case "text":
        return {
          icon: <FileText className="w-6 h-6 text-slate-600 stroke-[2]" />,
          bg: "bg-slate-50 border-slate-200",
          tag: "Text File",
        };
      case "doc":
      default:
        return {
          icon: <FileText className="w-6 h-6 text-blue-600 stroke-[2]" />,
          bg: "bg-blue-50 border-blue-100",
          tag: "Word Document",
        };
    }
  };

  const badge = getFileBadge(resource.fileType);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="5xl"
      className="p-0 overflow-hidden bg-white"
      title="File Preview"
      subtitle={`${badge.tag} • ${resource.title}${resource.fileSize ? ` • ${resource.fileSize}` : ""}`}
    >
      <div className="p-4 sm:p-6 space-y-5">
        {/* Modal Topbar / Context Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => setActiveTab("viewer")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === "viewer"
                    ? "bg-white text-indigo-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Interactive Viewer</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === "details"
                    ? "bg-white text-indigo-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Metadata</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Main View: Universal Content Viewer (DocViewKit) ── */}
        {activeTab === "viewer" ? (
          <div className="space-y-4">
            <UniversalFileViewer
              url={effectiveUrl}
              fileName={resource.title}
              contentType={resource.contentType}
              height="min(55dvh, 620px)"
              showDownloadButton={false}
            />
          </div>
        ) : (
          /* ── Details Tab ── */
          <div className="space-y-6">
            {/* Associated Course Tag */}
            {resource.courseName && (
              <div className="flex items-center gap-2 text-xs text-slate-600 bg-indigo-50/60 border border-indigo-100/80 px-3.5 py-2 rounded-xl min-w-0">
                <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                  Associated Course:{" "}
                  <strong className="text-slate-900 font-bold">
                    {resource.courseName}
                  </strong>
                </span>
              </div>
            )}

            {/* Description if present */}
            {resource.description && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Resource Overview
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed font-normal bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {resource.description}
                </p>
              </div>
            )}

            {/* Quick Properties Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Uploaded By
                </p>
                <p className="text-sm text-slate-700 font-semibold mt-0.5 truncate">
                  {resource.uploadedBy || "Instructor"}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Upload Date
                </p>
                <p className="text-sm text-slate-700 font-semibold mt-0.5">
                  {resource.uploadedAt}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  File Size
                </p>
                <p className="text-sm text-slate-700 font-semibold mt-0.5">
                  {resource.fileSize}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  File Type
                </p>
                <p className="text-sm text-slate-700 font-semibold mt-0.5 truncate">
                  {resource.contentType || badge.tag}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Button Footer */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ResourcePreviewModal;
