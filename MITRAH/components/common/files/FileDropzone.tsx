"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloud,
  X,
  FileText,
  Presentation,
  Paperclip,
  Image as ImageIcon,
  Video,
} from "lucide-react";
import {
  CommonFileType,
  detectCommonFileType,
  formatFileSize,
  validateFileUpload,
  DEFAULT_MAX_FILE_SIZE_BYTES,
} from "@/common/files";
import Tooltip from "@/components/ui/Tooltip";

export interface FileDropzoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
  maxSizeBytes?: number;
  maxVideoSizeBytes?: number;
  allowedExtensions?: string[];
  accept?: string;
  helperText?: string;
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  selectedFile,
  onFileSelect,
  disabled = false,
  maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  maxVideoSizeBytes,
  allowedExtensions,
  accept,
  helperText = "Supports PDF, DOC/DOCX, PPT/PPTX, Images (up to 25MB), and MP4 Videos (up to 250MB)",
  className = "",
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resolvedAccept =
    accept ||
    (allowedExtensions && allowedExtensions.length > 0
      ? allowedExtensions
          .map((ext) => (ext.startsWith(".") ? ext : `.${ext.toLowerCase()}`))
          .join(",")
      : undefined);

  const handleFile = (file: File) => {
    const result = validateFileUpload(file, {
      maxSizeInBytes: maxSizeBytes,
      maxVideoSizeInBytes: maxVideoSizeBytes,
      allowedExtensions,
    });

    if (!result.valid) {
      setValidationError(result.error || "Invalid file.");
      return;
    }

    setValidationError(null);
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    setValidationError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const getFileIcon = (type: CommonFileType) => {
    switch (type) {
      case "pdf":
      case "document":
        return <FileText className="w-5 h-5 text-indigo-600" />;
      case "presentation":
        return <Presentation className="w-5 h-5 text-amber-600" />;
      case "image":
        return <ImageIcon className="w-5 h-5 text-teal-600" />;
      case "video":
        return <Video className="w-5 h-5 text-violet-600" />;
      default:
        return <Paperclip className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept={resolvedAccept}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {!selectedFile ? (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`w-full py-8 px-4 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
            disabled
              ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
              : isDragging
              ? "border-indigo-500 bg-indigo-50/60 scale-[0.99]"
              : "border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/30"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
            <UploadCloud className="w-6 h-6 stroke-[2]" />
          </div>
          <p className="text-sm font-bold text-slate-800">
            Click to browse or drop file here
          </p>
          <p className="text-xs text-slate-400 mt-1">{helperText}</p>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl border border-indigo-200 bg-indigo-50/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center shrink-0 shadow-xs">
              {getFileIcon(detectCommonFileType(selectedFile))}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-indigo-700 font-medium">
                {formatFileSize(selectedFile.size)} •{" "}
                {detectCommonFileType(selectedFile).toUpperCase()}
              </p>
            </div>
          </div>

          {!disabled && (
            <Tooltip content="Remove file">
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </Tooltip>
          )}
        </div>
      )}

      {validationError && (
        <p className="text-xs text-rose-600 font-medium pl-1">
          {validationError}
        </p>
      )}
    </div>
  );
};

export default FileDropzone;
