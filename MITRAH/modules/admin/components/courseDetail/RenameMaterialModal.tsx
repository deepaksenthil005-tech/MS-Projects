"use client";

import React from "react";
import { Loader2, Pencil, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { MaterialResponseDto } from "@/types/material";
import { formatFileSize } from "@/common/files";
import { getExtensionFromContentType } from "@/utils/file";

export interface RenameMaterialModalProps {
  material: MaterialResponseDto;
  editTitle: string;
  editError: string | null;
  isSaving: boolean;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export const RenameMaterialModal: React.FC<RenameMaterialModalProps> = ({
  material,
  editTitle,
  editError,
  isSaving,
  onChange,
  onSubmit,
  onClose,
}) => {
  const isTitleUnchanged = editTitle.trim() === material.title;
  const isTitleEmpty = !editTitle.trim();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={() => !isSaving && onClose()}
      />
      <div className="relative w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        <form onSubmit={onSubmit}>
          <div className="p-4 sm:p-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    Edit Material Title
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update the title displayed to students and instructors.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Input */}
            <div className="mt-4 sm:mt-5 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={editTitle}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="e.g. Chapter 1 Introduction Slides"
                  disabled={isSaving}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition placeholder:text-slate-400 disabled:opacity-60"
                />
                {editError && (
                  <p className="text-xs text-rose-600 font-medium mt-1.5 pl-0.5">{editError}</p>
                )}
              </div>

              {/* File info */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs text-slate-500 gap-2">
                <span className="truncate max-w-[180px] sm:max-w-[240px]">
                  Format:{" "}
                  <strong className="text-slate-700 uppercase">
                    {getExtensionFromContentType(material.contentType, material.title).replace(".", "") || "FILE"}
                  </strong>
                </span>
                <span className="shrink-0">{formatFileSize(material.fileSizeBytes)}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 sm:mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSaving || isTitleEmpty || isTitleUnchanged}
                className="w-full sm:w-auto"
                leftIcon={
                  isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined
                }
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenameMaterialModal;
