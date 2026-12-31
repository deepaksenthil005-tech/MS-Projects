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
  Check,
  Tag,
  ArrowDownToLine,
  Maximize2,
  Info,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { UniversalFileViewer } from "./UniversalFileViewer";
import {
  CommonFileType,
  detectCommonFileType,
  formatFileSize,
  PreviewableFile,
} from "@/common/files";
import { downloadFileFromUrl } from "@/common/files/download";

export interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: PreviewableFile | null;
  onDownload?: (file: PreviewableFile) => void;
  showDownload?: boolean;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  file,
  onDownload,
  showDownload = true,
}) => {
  const [downloaded, setDownloaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"viewer" | "info">("viewer");

  if (!file) return null;

  const resolvedType =
    (file.fileType as CommonFileType) || detectCommonFileType(file.fileName);

  const handleDownload = async () => {
    if (onDownload) {
      onDownload(file);
    } else if (file.url) {
      await downloadFileFromUrl(file.url, {
        preferredFileName: file.fileName,
        contentType: file.contentType,
      });
    }
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const getFileBadge = (type: string) => {
    switch (type) {
      case "pdf":
        return {
          icon: <FileText className="w-5 h-5 text-rose-600 stroke-[2]" />,
          bg: "bg-rose-50 border-rose-100",
          tag: "PDF Document",
        };
      case "presentation":
      case "powerpoint":
        return {
          icon: <Presentation className="w-5 h-5 text-amber-600 stroke-[2]" />,
          bg: "bg-amber-50 border-amber-100",
          tag: "Presentation",
        };
      case "zip":
      case "archive":
        return {
          icon: <Archive className="w-5 h-5 text-orange-600 stroke-[2]" />,
          bg: "bg-orange-50 border-orange-100",
          tag: "Archive",
        };
      case "code":
        return {
          icon: <Code2 className="w-5 h-5 text-indigo-600 stroke-[2]" />,
          bg: "bg-indigo-50 border-indigo-100",
          tag: "Source Code",
        };
      case "data":
      case "spreadsheet":
        return {
          icon: <Database className="w-5 h-5 text-emerald-600 stroke-[2]" />,
          bg: "bg-emerald-50 border-emerald-100",
          tag: "Spreadsheet Data",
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
      case "doc":
      case "document":
      default:
        return {
          icon: <FileText className="w-5 h-5 text-blue-600 stroke-[2]" />,
          bg: "bg-blue-50 border-blue-100",
          tag: "Document",
        };
    }
  };

  const badge = getFileBadge(resolvedType);
  const sizeText =
    typeof file.fileSize === "number"
      ? formatFileSize(file.fileSize)
      : file.fileSize || "";

  const hasExtraInfo = Boolean(
    file.summary ||
    file.description ||
    (file.highlights && file.highlights.length > 0) ||
    (file.tags && file.tags.length > 0),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="5xl"
      title="File Preview"
      subtitle={`${badge.tag} • ${file.fileName}${sizeText ? ` • ${sizeText}` : ""}`}
    >
      <div className="p-4 sm:p-6 space-y-4">
        {/* If metadata is also present, offer tabs */}
        {hasExtraInfo && (
          <div className="border-b border-slate-200 flex items-center justify-between gap-4">
            <nav className="flex items-center gap-6 -mb-px" aria-label="Tabs">
              <button
                type="button"
                onClick={() => setActiveTab("viewer")}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 text-xs sm:text-sm transition-all cursor-pointer ${
                  activeTab === "viewer"
                    ? "border-indigo-600 text-indigo-600 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 font-semibold"
                }`}
              >
                <Maximize2
                  className={`w-4 h-4 ${
                    activeTab === "viewer"
                      ? "text-indigo-600"
                      : "text-slate-400"
                  }`}
                />
                <span>Preview Content</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("info")}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 text-xs sm:text-sm transition-all cursor-pointer ${
                  activeTab === "info"
                    ? "border-indigo-600 text-indigo-600 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 font-semibold"
                }`}
              >
                <Info
                  className={`w-4 h-4 ${
                    activeTab === "info" ? "text-indigo-600" : "text-slate-400"
                  }`}
                />
                <span>Document Details</span>
              </button>
            </nav>
          </div>
        )}

        {/* ── Main View: Universal Content Viewer ── */}
        {activeTab === "viewer" ? (
          <UniversalFileViewer
            url={file.url}
            fileName={file.fileName}
            contentType={file.contentType}
            height="min(60dvh, 600px)"
            onDownload={showDownload ? handleDownload : undefined}
          />
        ) : (
          /* ── Metadata / Details View ── */
          <div className="space-y-5 py-2">
            {/* Header Preview Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl ${badge.bg} border flex items-center justify-center shrink-0 shadow-2xs`}
              >
                {badge.icon}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                  {file.title}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {file.fileName}
                </p>
              </div>
            </div>

            {/* Description & Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                About this file
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                {file.summary || file.description || "No description provided."}
              </p>
            </div>

            {/* Highlights List */}
            {file.highlights && file.highlights.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  What&apos;s Included
                </h4>
                <div className="space-y-2 bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                  {file.highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-700"
                    >
                      <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {file.tags && file.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> Tags:
                </span>
                {file.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400 font-medium">
            {file.uploadedAt ? `Uploaded ${file.uploadedAt}` : ""}
          </span>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            {showDownload && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownload}
                leftIcon={
                  downloaded ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <ArrowDownToLine className="w-4 h-4" />
                  )
                }
              >
                {downloaded ? "Downloaded!" : `Download ${sizeText}`}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default FilePreviewModal;
