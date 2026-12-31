"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Info,
  Check,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Tooltip from "@/components/ui/Tooltip";
import { showToast } from "@/utils/toast";

interface ProfileImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: File | null;
  onSave: (file: File) => Promise<void>;
  isSaving: boolean;
  onFileChange: (file: File) => void;
}

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const ProfileImageModal: React.FC<ProfileImageModalProps> = ({
  isOpen,
  onClose,
  file,
  onSave,
  isSaving,
  onFileChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleValidateAndSelect = (nextFile: File) => {
    const ext = nextFile.name
      .slice(nextFile.name.lastIndexOf("."))
      .toLowerCase();
    const isValidType =
      ALLOWED_TYPES.includes(nextFile.type.toLowerCase()) ||
      ALLOWED_EXTENSIONS.includes(ext);

    if (!isValidType) {
      showToast.error(
        `Please select a valid image file (${ALLOWED_EXTENSIONS.join(", ")}).`,
      );
      return;
    }

    if (nextFile.size > MAX_FILE_SIZE_BYTES) {
      showToast.error("Image file size must be less than 5 MB.");
      return;
    }

    onFileChange(nextFile);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextFile = e.target.files?.[0];
    if (nextFile) {
      handleValidateAndSelect(nextFile);
    }
    e.target.value = "";
  };

  const handleSave = async () => {
    if (!file || isSaving) return;
    await onSave(file);
  };

  const handleTriggerPicker = () => {
    if (!isSaving) {
      fileInputRef.current?.click();
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSaving) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (isSaving) return;

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleValidateAndSelect(droppedFile);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSaving ? () => {} : onClose}
      maxWidth="md"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Camera className="w-4 h-4" />
          </div>
          <span className="text-base sm:text-lg font-bold text-slate-900">
            Change Profile Photo
          </span>
        </div>
      }
      subtitle="Preview your avatar before saving changes"
      showCloseButton={!isSaving}
    >
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleInputChange}
          disabled={isSaving}
        />

        {/* Interactive Preview Canvas with Drag & Drop */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-2xl py-6 px-4 sm:py-8 flex flex-col items-center justify-center transition-all border ${
            isDragOver
              ? "bg-indigo-50/70 border-dashed border-indigo-400 ring-2 ring-indigo-400/20"
              : "bg-radial from-slate-50 via-slate-50 to-slate-100/70 border-slate-200/80"
          }`}
        >
          {/* Avatar Preview */}
          <Tooltip content="Click to choose a different photo">
            <div
              onClick={handleTriggerPicker}
              className="relative cursor-pointer group rounded-full"
            >
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden ring-4 ring-white shadow-xl shadow-slate-900/10 bg-white flex items-center justify-center relative">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Profile preview"
                    className="w-full h-full object-cover aspect-square select-none group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <ImageIcon className="w-10 h-10 text-slate-300" />
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1 backdrop-blur-2xs">
                  <RefreshCw className="w-4 h-4" />
                  <span className="text-[10px] font-semibold tracking-wide">
                    Replace
                  </span>
                </div>
              </div>

              {/* Spinner during save */}
              {isSaving && (
                <div className="absolute inset-0 rounded-full bg-slate-950/65 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-1.5 z-10">
                  <Loader2 className="w-6 h-6 animate-spin text-white" />
                  <span className="text-[11px] font-semibold">Uploading...</span>
                </div>
              )}
            </div>
          </Tooltip>

          <p className="text-[11px] text-slate-500 font-medium mt-3 text-center">
            {isDragOver
              ? "Drop image to replace"
              : "Circular crop preview • Click to replace"}
          </p>
        </div>

        {/* File Details Card */}
        {file && (
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <Tooltip content={file.name}>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate max-w-[180px] sm:max-w-[220px]">
                    {file.name}
                  </p>
                </Tooltip>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span>{formatFileSize(file.size)}</span>
                  <span>•</span>
                  <span className="uppercase font-medium text-slate-600">
                    {file.type ? file.type.replace("image/", "") : "image"}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerPicker}
              disabled={isSaving}
              className="px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-white hover:bg-indigo-50/80 border border-slate-200/80 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50 inline-flex items-center gap-1.5 shadow-2xs"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Change</span>
            </button>
          </div>
        )}

        {/* Micro Format Guideline */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 text-center">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Supports JPEG, PNG, WebP up to 5 MB</span>
        </div>

        {/* Modal Actions - Fully responsive */}
        <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50 text-center"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!file || isSaving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-500 active:scale-[0.98] transition-all shadow-sm shadow-indigo-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving photo...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save Profile Picture</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ProfileImageModal;
