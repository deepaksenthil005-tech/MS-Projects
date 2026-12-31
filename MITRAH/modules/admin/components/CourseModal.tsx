"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  X,
  BookOpen,
  Edit2,
  Loader2,
  Check,
  UserCheck,
  Building,
} from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTenants } from "@/hooks/useTenants";
import { getUserData } from "@/lib/utils/cookies";
import { mentorService } from "@/services/mentor";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import { Course } from "@/modules/courses/types";
import type { TenantDto } from "@/types/tenant";

export interface CourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?:
    | (Course & { mentorId?: number | null; mentorName?: string | null })
    | null;
  focusField?: "title" | "description";
  onSubmit: (data: {
    title: string;
    description: string;
    mentorId: number;
    tenantId?: number | null;
  }) => Promise<void>;
}

export const CourseModal: React.FC<CourseModalProps> = ({
  isOpen,
  onClose,
  initialData,
  focusField,
  onSubmit,
}) => {
  const isEdit = Boolean(initialData);
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [mentorId, setMentorId] = useState<string>(
    initialData?.mentorId != null ? String(initialData.mentorId) : "",
  );
  const [mentorSearch, setMentorSearch] = useState("");
  const debouncedMentorSearch = useDebouncedValue(mentorSearch, 300);
  const [tenantId, setTenantId] = useState<string>(
    initialData?.tenantId ? String(initialData.tenantId) : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSuperAdmin = getUserData()?.role?.toLowerCase() === "superadmin";
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const initialMentorStr = initialData?.mentorId
    ? String(initialData.mentorId)
    : "";
  const initialTenantStr = initialData?.tenantId
    ? String(initialData.tenantId)
    : "";
  const hasChanges =
    !isEdit ||
    title.trim() !== (initialData?.title ?? "").trim() ||
    description.trim() !== (initialData?.description ?? "").trim() ||
    mentorId !== initialMentorStr ||
    tenantId !== initialTenantStr;

  const {
    data: mentorsPages,
    isLoading: isMentorsLoading,
    hasNextPage: hasMoreMentors,
    isFetchingNextPage: isFetchingMoreMentors,
    fetchNextPage: fetchMoreMentors,
  } = useInfiniteQuery({
    queryKey: ["course-modal-mentors", debouncedMentorSearch],
    queryFn: ({ pageParam = 0 }) =>
      mentorService.getMentors({
        start: pageParam,
        length: 15,
        search: debouncedMentorSearch.trim() || undefined,
        isActive: true,
        sortCol: "fullName",
        sortDir: "asc",
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalCount ?? 0;
      const loaded = allPages.reduce(
        (sum, page) => sum + (page?.data?.items?.length ?? 0),
        0,
      );
      return loaded < total ? loaded : undefined;
    },
    enabled: isOpen,
  });

  const tenantsQuery = useTenants(
    {
      start: 0,
      length: 100,
      search: undefined,
      sortCol: "createdDate",
      sortDir: "desc",
    },
    { enabled: isOpen && isSuperAdmin },
  );
  const tenants = useMemo(
    () => tenantsQuery.data?.data?.items ?? [],
    [tenantsQuery.data?.data?.items],
  );
  const tenantOptions: DropdownOption<string>[] = useMemo(
    () =>
      tenants.map((t: TenantDto) => ({
        value: String(t.id),
        label: t.tenantName,
      })),
    [tenants],
  );

  const mentorOptions = useMemo<DropdownOption<string>[]>(() => {
    const items =
      mentorsPages?.pages.flatMap((page) => page?.data?.items ?? []) ?? [];
    const options: DropdownOption<string>[] = [
      { value: "", label: "No Mentor Assigned" },
      ...items.map((m) => ({
        value: String(m.id),
        label: m.mentorCode ? `${m.fullName} (${m.mentorCode})` : m.fullName,
      })),
    ];
    if (
      initialData?.mentorId &&
      !options.some((o) => o.value === String(initialData.mentorId))
    ) {
      options.push({
        value: String(initialData.mentorId),
        label: initialData.mentorName || `Mentor #${initialData.mentorId}`,
      });
    }
    return options;
  }, [mentorsPages, initialData]);

  // Sync form fields when modal opens or initialData changes
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTitle(initialData?.title ?? "");
      setDescription(initialData?.description ?? "");
      setMentorId(
        initialData?.mentorId != null ? String(initialData.mentorId) : "",
      );
      setTenantId(
        initialData?.tenantId != null ? String(initialData.tenantId) : "",
      );
      setMentorSearch("");
      setErrorMessage(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialData]);

  // Focus requested field when modal opens
  useEffect(() => {
    if (!isOpen || !focusField) return;
    const frameId = requestAnimationFrame(() => {
      const target =
        focusField === "description"
          ? descriptionRef.current
          : titleInputRef.current;
      if (!target) return;
      target.focus();
      const len = target.value.length;
      target.setSelectionRange(len, len);
    });
    return () => cancelAnimationFrame(frameId);
  }, [isOpen, focusField]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setErrorMessage("Course title is required.");
      return;
    }

    if (trimmedTitle.length < 2 || trimmedTitle.length > 200) {
      setErrorMessage("Course title must be between 2 and 200 characters.");
      return;
    }

    if (!mentorId) {
      setErrorMessage("Mentor is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDescription,
        mentorId: Number(mentorId),
        tenantId: tenantId ? Number(tenantId) : null,
      });
      handleClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to ${isEdit ? "update" : "create"} course. Please try again.`;
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setTitle("");
    setDescription("");
    setMentorId("");
    setTenantId("");
    setErrorMessage(null);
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
      <div className="relative w-full max-w-xl max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative shrink-0 bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#4338ca] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-cyan-300">
              {isEdit ? (
                <Edit2 className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <BookOpen className="w-5 h-5 stroke-[2.2]" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold leading-tight">
                {isEdit ? "Edit Course" : "Create Course"}
              </h3>
              <p className="text-xs text-indigo-200">
                {isEdit
                  ? "Update course title and description"
                  : "Add a new course curriculum to the academy"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="w-8 h-8 min-w-8 min-h-8 shrink-0 ml-3 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0"
        >
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Title input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Course Title <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleInputRef}
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Advanced System Architecture with Microservices"
              disabled={isSubmitting}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition placeholder:text-slate-400"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Between 2 and 200 characters
            </p>
          </div>

          {/* Head Mentor */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Head Mentor{" "}
              <span className="text-slate-400 font-normal lowercase">
                (optional)
              </span>
            </label>
            <Dropdown<string>
              options={mentorOptions}
              value={mentorId}
              onChange={setMentorId}
              selectedLabel={
                mentorOptions.find((option) => option.value === mentorId)?.label
              }
              placeholder="Select a mentor"
              leftIcon={<UserCheck className="w-4 h-4 text-slate-400" />}
              fullWidth
              searchable
              searchValue={mentorSearch}
              onSearchChange={setMentorSearch}
              searchPlaceholder="Search mentors..."
              isOptionsLoading={isMentorsLoading}
              hasMore={hasMoreMentors}
              isLoadingMore={isFetchingMoreMentors}
              onLoadMore={() => {
                void fetchMoreMentors();
              }}
              disabled={isSubmitting}
            />
          </div>

          {/* Tenant (SuperAdmin only) */}
          {isSuperAdmin && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Tenant <span className="text-rose-500">*</span>
              </label>
              <Dropdown<string>
                options={tenantOptions}
                value={tenantId}
                onChange={setTenantId}
                placeholder="Select tenant"
                leftIcon={<Building className="w-4 h-4 text-slate-400" />}
                fullWidth
                searchable
                searchValue=""
                isOptionsLoading={tenantsQuery.isFetching}
                disabled={isSubmitting}
              />
            </div>
          )}

          {/* Description textarea */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Description{" "}
              <span className="text-slate-400 font-normal lowercase">
                (optional)
              </span>
            </label>
            <textarea
              ref={descriptionRef}
              rows={8}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide an overview of this course, syllabus highlights, and what students will learn..."
              disabled={isSubmitting}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition resize-y min-h-[120px] max-h-[35vh] placeholder:text-slate-400 leading-relaxed"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !hasChanges}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/25 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEdit ? "Saving..." : "Creating..."}</span>
                </>
              ) : isEdit ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              ) : (
                <span>Create Course</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseModal;
