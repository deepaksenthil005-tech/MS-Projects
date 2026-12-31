"use client";

import React, { useState } from "react";
import { Check, Clock, Hash, ListChecks } from "lucide-react";
import { showToast } from "@/utils/toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type {
  CourseSyllabusResponseDto,
  CreateCourseSyllabusRequestDto,
  UpdateCourseSyllabusRequestDto,
} from "@/types/courseSyllabus";

export interface CourseSyllabusModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  initialData?: CourseSyllabusResponseDto | null;
  defaultSortOrder?: number;
  onCreate: (payload: CreateCourseSyllabusRequestDto) => Promise<void>;
  onUpdate: (
    id: string,
    payload: UpdateCourseSyllabusRequestDto,
  ) => Promise<void>;
}

export const CourseSyllabusModal: React.FC<CourseSyllabusModalProps> = ({
  isOpen,
  onClose,
  courseId,
  initialData,
  defaultSortOrder = 1,
  onCreate,
  onUpdate,
}) => {
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialData?.durationMinutes != null
      ? String(initialData.durationMinutes)
      : "60",
  );
  const [sortOrder, setSortOrder] = useState(
    initialData?.sortOrder != null
      ? String(initialData.sortOrder)
      : String(defaultSortOrder),
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      showToast.error("Topic title is required.");
      return;
    }
    const parsedDuration = Number(durationMinutes);
    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      showToast.error("Duration must be a positive number of minutes.");
      return;
    }
    const parsedOrder = sortOrder.trim() ? Number(sortOrder) : null;
    if (parsedOrder !== null && (!Number.isInteger(parsedOrder) || parsedOrder < 0)) {
      showToast.error("Sort order must be a non-negative whole number.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && initialData) {
        await onUpdate(initialData.id, {
          courseId,
          title: trimmedTitle,
          description: description.trim() || null,
          durationMinutes: parsedDuration,
          sortOrder: parsedOrder,
          isActive,
        });
      } else {
        await onCreate({
          courseId,
          title: trimmedTitle,
          description: description.trim() || null,
          durationMinutes: parsedDuration,
          sortOrder: parsedOrder,
        });
      }
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save syllabus topic.";
      showToast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={isEdit ? "Edit Syllabus Topic" : "Add Syllabus Topic"}
      subtitle={
        isEdit
          ? "Update topic details, duration, or display order."
          : "Add a structured syllabus topic for this course."
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">

        <Input
          label="Topic Title"
          required
          variant="filled"
          leftIcon={<ListChecks className="w-4 h-4" />}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Introduction to React & JSX"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Duration (minutes)"
            required
            type="number"
            min={1}
            variant="filled"
            leftIcon={<Clock className="w-4 h-4" />}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            placeholder="e.g. 60"
          />

          <Input
            label={
              <>
                Sort Order{" "}
                <span className="text-slate-400 font-normal text-xs">
                  (optional)
                </span>
              </>
            }
            type="number"
            min={0}
            variant="filled"
            leftIcon={<Hash className="w-4 h-4" />}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            placeholder="e.g. 1"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Description{" "}
            <span className="text-slate-400 font-normal text-xs">
              (optional)
            </span>
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key concepts, exercises, or learning objectives..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition resize-none"
          />
        </div>

        {isEdit && (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Active Topic
              </p>
              <p className="text-xs text-slate-500">
                Inactive topics are hidden from students.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
            </label>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            leftIcon={<Check className="w-4 h-4" />}
          >
            {isEdit ? "Save Changes" : "Add Topic"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CourseSyllabusModal;
