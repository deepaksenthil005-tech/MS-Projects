"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  UploadCloud,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  Course,
  CourseMaterial,
  MaterialType,
  UploadMaterialPayload,
} from "../types";
import { showToast } from "@/utils/toast";
import { Dropdown, type DropdownOption } from "@/components/ui/Dropdown";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { FileDropzone } from "@/components/common/files";
import {
  formatFileSize,
  detectCommonFileType,
  validateFileUpload,
  DEFAULT_MAX_FILE_SIZE_BYTES,
  DEFAULT_MAX_VIDEO_SIZE_BYTES,
} from "@/common/files";

export interface UploadMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses?: Course[];
  defaultCourseId?: string;
  onMaterialUploaded: (material: CourseMaterial) => void;
  onSubmitApi?: (payload: UploadMaterialPayload) => Promise<void>;
}

// Allowed file types matching backend MaterialSettings:AllowedExtensions
export const ALLOWED_MATERIAL_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "mp4",
];

export const ALLOWED_MATERIAL_ACCEPT =
  ".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.mp4,image/*,video/mp4";

export const UploadMaterialModal: React.FC<UploadMaterialModalProps> = ({
  isOpen,
  onClose,
  courses = [],
  defaultCourseId,
  onMaterialUploaded,
  onSubmitApi,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    defaultCourseId || (courses[0]?.id ?? ""),
  );
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fallbackMaterialId = React.useId();

  // Search and infinite scroll state for course dropdown
  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);

  const {
    data: infiniteCoursesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isCoursesLoading,
  } = useInfiniteCourses(
    {
      search: debouncedCourseSearch.trim() || undefined,
      sortCol: "title",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: isOpen },
  );

  const courseOptions: DropdownOption<string>[] = useMemo(() => {
    const fromApi =
      infiniteCoursesData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [];
    const unique = new Map<string, string>();

    for (const c of fromApi) {
      const item = c as typeof c & { id?: string; name?: string };
      const id = item.id ?? item.courseId;
      const label = item.name ?? item.title;
      if (id && label && !unique.has(id)) {
        unique.set(id, label);
      }
    }

    if (!debouncedCourseSearch.trim() && courses.length > 0) {
      for (const c of courses) {
        const id = c.id || c.courseId;
        const label = (c as { name?: string }).name ?? c.title;
        if (id && label && !unique.has(id)) {
          unique.set(id, label);
        }
      }
    }

    return Array.from(unique.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [infiniteCoursesData, courses, debouncedCourseSearch]);

  // Selected course label (resolved from loaded options or fallback courses prop)
  const selectedCourseLabel = useMemo(() => {
    if (!selectedCourseId) return undefined;
    const inOptions = courseOptions.find((o) => o.value === selectedCourseId);
    if (inOptions) return inOptions.label;
    const inProp = courses.find(
      (c) => c.id === selectedCourseId || c.courseId === selectedCourseId,
    );
    return inProp
      ? ((inProp as { name?: string }).name ?? inProp.title)
      : undefined;
  }, [courseOptions, courses, selectedCourseId]);

  // Sync defaultCourseId when opened
  useEffect(() => {
    if (isOpen) {
      if (defaultCourseId) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedCourseId(defaultCourseId);
      } else if (!selectedCourseId && courses.length > 0) {
        setSelectedCourseId(courses[0].id || courses[0].courseId || "");
      }
      setErrorMsg(null);
      setUploadProgress(0);
      setIsUploading(false);
      setCourseSearch("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultCourseId]);

  // Auto-select first course when loaded if none selected
  useEffect(() => {
    if (!selectedCourseId && courseOptions.length > 0 && courseOptions[0]?.value) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedCourseId(courseOptions[0].value);
    }
  }, [courseOptions, selectedCourseId]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isUploading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isUploading, onClose]);

  if (!isOpen) return null;

  const handleFileSelection = (file: File | null) => {
    if (file) {
      const validation = validateFileUpload(file, {
        allowedExtensions: ALLOWED_MATERIAL_EXTENSIONS,
        maxSizeInBytes: DEFAULT_MAX_FILE_SIZE_BYTES,
        maxVideoSizeInBytes: DEFAULT_MAX_VIDEO_SIZE_BYTES,
      });
      if (!validation.valid) {
        setErrorMsg(
          validation.error ||
            "Unsupported file type. Allowed formats: PDF, DOC/DOCX, PPT/PPTX, Images, and MP4.",
        );
        setSelectedFile(null);
        return;
      }
    }

    setSelectedFile(file);
    setErrorMsg(null);

    // Auto populate title from file name if title is empty
    if (file && !title.trim()) {
      const cleanName = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
      setTitle(cleanName);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCourseId) {
      setErrorMsg("Please select a target course.");
      return;
    }

    if (!selectedFile) {
      setErrorMsg("Please choose or drag a file to upload.");
      return;
    }

    const validation = validateFileUpload(selectedFile, {
      allowedExtensions: ALLOWED_MATERIAL_EXTENSIONS,
      maxSizeInBytes: DEFAULT_MAX_FILE_SIZE_BYTES,
      maxVideoSizeInBytes: DEFAULT_MAX_VIDEO_SIZE_BYTES,
    });
    if (!validation.valid) {
      setErrorMsg(
        validation.error ||
          "Unsupported file type. Allowed formats: PDF, DOC/DOCX, PPT/PPTX, Images, and MP4.",
      );
      return;
    }

    if (!title.trim()) {
      setErrorMsg("Please provide a title for this material.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setErrorMsg(null);

    try {
      if (onSubmitApi) {
        await onSubmitApi({
          courseId: selectedCourseId,
          title: title.trim(),
          file: selectedFile,
          onUploadProgress: setUploadProgress,
        });
      }

      setUploadProgress(100);

      const targetCourse = courses.find((c) => c.id === selectedCourseId);
      const detectedType = detectCommonFileType(selectedFile);
      const materialType: MaterialType =
        detectedType === "pdf" || detectedType === "document"
          ? "document"
          : detectedType === "presentation"
            ? "presentation"
            : detectedType === "video"
              ? "video"
              : "other";

      const newMaterial: CourseMaterial = {
        id: `mat-${fallbackMaterialId}`,
        courseId: selectedCourseId,
        courseTitle:
          selectedCourseLabel || targetCourse?.title || "Course Material",
        title: title.trim(),
        contentType: selectedFile.type || "application/octet-stream",
        fileSizeBytes: selectedFile.size,
        formattedSize: formatFileSize(selectedFile.size),
        fileType: materialType,
        fileName: selectedFile.name,
        uploadedBy: "admin",
        uploadedByName: "Administrator",
        createdAt: new Date().toISOString(),
        downloadsCount: 0,
      };

      onMaterialUploaded(newMaterial);
      showToast.success(`"${newMaterial.title}" uploaded successfully!`);
      setIsUploading(false);
      handleClose();
    } catch (err: unknown) {
      setIsUploading(false);
      setUploadProgress(0);
      const msg =
        err instanceof Error ? err.message : "Failed to upload material.";
      setErrorMsg(msg);
    }
  };

  const handleClose = () => {
    if (isUploading) return;
    setTitle("");
    setSelectedFile(null);
    setErrorMsg(null);
    setUploadProgress(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#4338ca] px-4 sm:px-6 py-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-cyan-300">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold leading-tight">
                Upload Course Material
              </h3>
              <p className="text-xs text-indigo-200">
                Attach slides, documents, PDFs, images, or MP4 videos to a
                course
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isUploading}
            aria-label="Close"
            className="w-8 h-8 min-w-8 min-h-8 shrink-0 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body: Course, File, Title */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Target Course Selector with Infinite Scroll Pagination */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Course <span className="text-rose-500">*</span>
            </label>
            <Dropdown<string>
              options={courseOptions}
              value={selectedCourseId}
              selectedLabel={selectedCourseLabel}
              onChange={setSelectedCourseId}
              disabled={isUploading}
              searchable
              searchValue={courseSearch}
              onSearchChange={setCourseSearch}
              searchPlaceholder="Search courses..."
              isOptionsLoading={isCoursesLoading}
              hasMore={Boolean(hasNextPage)}
              isLoadingMore={isFetchingNextPage}
              onLoadMore={() => fetchNextPage()}
              emptyMessage="No courses found"
              placeholder={
                isCoursesLoading ? "Loading courses..." : "Select a course..."
              }
              fullWidth
              align="left"
              size="md"
            />
          </div>

          {/* Common File Dropzone Component (Restricted to PDF, DOCX, PPT/PPTX, Images) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              File <span className="text-rose-500">*</span>
            </label>
            <FileDropzone
              selectedFile={selectedFile}
              onFileSelect={handleFileSelection}
              disabled={isUploading}
              allowedExtensions={ALLOWED_MATERIAL_EXTENSIONS}
              accept={ALLOWED_MATERIAL_ACCEPT}
              maxSizeBytes={DEFAULT_MAX_FILE_SIZE_BYTES}
              maxVideoSizeBytes={DEFAULT_MAX_VIDEO_SIZE_BYTES}
              helperText="Supports PDF, DOC/DOCX, PPT/PPTX, Images (up to 25MB), and MP4 Videos (up to 250MB)"
            />
          </div>

          {/* Material Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Material Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lecture 1 Slides & Reference Guide"
              disabled={isUploading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition placeholder:text-slate-400"
            />
          </div>

          {/* Upload Progress Bar if active */}
          {isUploading && (
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  Uploading material...
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Modal Action Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isUploading}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 transition disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isUploading || !selectedFile || !title.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/25 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Material</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadMaterialModal;
