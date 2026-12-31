"use client";

import React, { useState } from "react";
import { Check, MapPin } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type {
  ClassLocation,
  ClassLocationPayload,
} from "@/types/classLocation";

export interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ClassLocation | null;
  onCreate: (payload: ClassLocationPayload) => Promise<ClassLocation | void>;
  onUpdate: (
    id: number,
    payload: ClassLocationPayload,
  ) => Promise<ClassLocation | void>;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onCreate,
  onUpdate,
}) => {
  const isEdit = Boolean(initialData);

  const [name, setName] = useState(initialData?.name ?? "");
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage("Location name is required.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const payload: ClassLocationPayload = {
        name: trimmedName,
        isActive,
      };

      if (isEdit && initialData) {
        await onUpdate(initialData.id, payload);
      } else {
        await onCreate(payload);
      }
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save location.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <span>{isEdit ? "Edit Location" : "Add Location"}</span>
        </div>
      }
      subtitle={
        isEdit
          ? "Update the classroom or venue details."
          : "Create a new location for offline class sessions."
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="px-6 py-5 sm:px-8 sm:py-6 space-y-5">
        {errorMessage && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="space-y-1.5">
          <Input
            label="Location Name"
            required
            variant="filled"
            leftIcon={<MapPin className="w-4 h-4" />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Main Campus - Room 101"
            autoFocus
          />
          <p className="text-xs text-slate-400">
            Use a clear campus, building, or room name that students will recognize.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-800">
              Active Location
            </p>
            <p className="text-xs text-slate-500">
              Visible when scheduling offline classes.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/30 rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
          </label>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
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
            {isEdit ? "Save Changes" : "Add Location"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default LocationModal;
