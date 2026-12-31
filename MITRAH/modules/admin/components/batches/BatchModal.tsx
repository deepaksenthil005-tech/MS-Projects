"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Check, Layers, MapPin, Plus, Users } from "lucide-react";
import { useInfiniteCourses } from "@/hooks/useCourses";
import {
  useCreateClassLocation,
  useInfiniteClassLocations,
} from "@/hooks/useClassLocations";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { showToast } from "@/utils/toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import DatePicker from "@/components/ui/DatePicker";
import type { ClassLocation } from "@/types/classLocation";
import type {
  BatchResponseDto,
  BatchStatusDto,
  CreateBatchRequestDto,
  UpdateBatchRequestDto,
} from "@/types/batch";
import { DELIVERY_MODE_OPTIONS, DeliveryModeEnum } from "@/types/mode";

export interface BatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: BatchResponseDto | null;
  statuses?: BatchStatusDto[];
  onCreate: (payload: CreateBatchRequestDto) => Promise<void>;
  onUpdate: (id: string, payload: UpdateBatchRequestDto) => Promise<void>;
}

const MODE_OPTIONS = DELIVERY_MODE_OPTIONS;

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export const BatchModal: React.FC<BatchModalProps> = ({
  isOpen,
  onClose,
  initialData,
  statuses = [],
  onCreate,
  onUpdate,
}) => {
  const isEdit = Boolean(initialData);

  const [batchName, setBatchName] = useState(initialData?.batchName ?? "");
  const [courseId, setCourseId] = useState(initialData?.courseId ?? "");
  const [mode, setMode] = useState<string>(
    initialData?.mode ?? DeliveryModeEnum.Online,
  );
  const [locationId, setLocationId] = useState<string>(
    initialData?.locationId != null ? String(initialData.locationId) : "",
  );
  const [locationSearch, setLocationSearch] = useState("");
  const debouncedLocationSearch = useDebouncedValue(locationSearch, 300);
  const [quickLocationOpen, setQuickLocationOpen] = useState(false);
  const [quickLocationName, setQuickLocationName] = useState("");
  const [quickLocationError, setQuickLocationError] = useState<string | null>(
    null,
  );
  const createLocationMutation = useCreateClassLocation();
  const [startDate, setStartDate] = useState(
    toDateInputValue(initialData?.startDate) || getTodayDateString(),
  );
  const [endDate, setEndDate] = useState(
    toDateInputValue(initialData?.endDate),
  );
  const [hasSeatingAllocation, setHasSeatingAllocation] = useState(
    initialData?.hasSeatingAllocation ?? false,
  );
  const [totalSeats, setTotalSeats] = useState(
    initialData?.totalSeats != null ? String(initialData.totalSeats) : "",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);

  const {
    data: infiniteCoursesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingCourses,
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

  const {
    data: infiniteLocationsData,
    fetchNextPage: fetchNextLocations,
    hasNextPage: hasMoreLocations,
    isFetchingNextPage: isFetchingMoreLocations,
    isLoading: isLoadingLocations,
  } = useInfiniteClassLocations(
    {
      isActive: true,
      search: debouncedLocationSearch.trim() || undefined,
      sortCol: "name",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: isOpen },
  );

  const locations = useMemo<ClassLocation[]>(
    () =>
      infiniteLocationsData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [],
    [infiniteLocationsData],
  );

  const locationOptions: DropdownOption<string>[] = useMemo(() => {
    const options = locations.map((loc) => ({
      value: String(loc.id),
      label: loc.name,
    }));

    const initialLabel = initialData?.locationName ?? initialData?.location;
    if (
      initialData?.locationId != null &&
      initialLabel &&
      !options.some((o) => o.value === String(initialData.locationId))
    ) {
      options.unshift({
        value: String(initialData.locationId),
        label: initialLabel,
      });
    }

    return options;
  }, [locations, initialData]);

  const handleQuickCreateLocation = async () => {
    const trimmed = quickLocationName.trim();
    if (!trimmed) {
      setQuickLocationError("Location name is required.");
      return;
    }

    setQuickLocationError(null);
    try {
      const res = await createLocationMutation.mutateAsync({
        payload: { name: trimmed, isActive: true },
      });
      const created = res?.data;
      if (created) {
        setLocationId(String(created.id));
      }
      setQuickLocationName("");
      setQuickLocationOpen(false);
      showToast.success(`Location "${trimmed}" added.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to create location.";
      setQuickLocationError(msg);
    }
  };

  const courseOptions: DropdownOption<string>[] = useMemo(() => {
    const items =
      infiniteCoursesData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [];
    const options = items.map((c) => {
      const item = c as typeof c & { id?: string; name?: string };
      return {
        value: item.id ?? item.courseId,
        label: item.name ?? item.title,
      };
    });

    if (
      initialData?.courseId &&
      initialData?.courseTitle &&
      !options.some((o) => o.value === initialData.courseId)
    ) {
      options.unshift({
        value: initialData.courseId,
        label: initialData.courseTitle,
      });
    }

    return options;
  }, [infiniteCoursesData, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = batchName.trim();

    if (!trimmedName) {
      showToast.error("Batch name is required.");
      return;
    }
    if (!courseId) {
      showToast.error("Please select a course.");
      return;
    }
    if (!startDate) {
      showToast.error("Start date is required.");
      return;
    }
    const today = getTodayDateString();
    if (startDate < today) {
      showToast.error(
        "Start date cannot be in the past. Please select today or a future date.",
      );
      return;
    }
    if (mode === DeliveryModeEnum.Offline && !locationId) {
      showToast.error("Location is required for offline batches.");
      return;
    }
    if (mode === DeliveryModeEnum.Hybrid && !locationId) {
      showToast.error("Location is required for hybrid batches.");
      return;
    }
    if (endDate && endDate < startDate) {
      showToast.error("End date must be on or after the start date.");
      return;
    }

    let parsedSeats: number | null = null;
    if (hasSeatingAllocation) {
      parsedSeats = Number(totalSeats);
      if (!Number.isInteger(parsedSeats) || parsedSeats <= 0) {
        showToast.error("Total seats must be a positive whole number.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const commonPayload = {
        courseId,
        batchName: trimmedName,
        description: description.trim() || null,
        mode,
        locationId:
          (mode === DeliveryModeEnum.Offline ||
            mode === DeliveryModeEnum.Hybrid) &&
          locationId
            ? Number(locationId)
            : null,
        startDate,
        endDate: endDate || null,
        hasSeatingAllocation,
        totalSeats: hasSeatingAllocation ? parsedSeats : null,
      };

      if (isEdit && initialData) {
        await onUpdate(initialData.id, {
          ...commonPayload,
          batchCode: initialData.batchCode,
          batchStatusId: initialData.batchStatusId,
          isActive,
        });
      } else {
        await onCreate(commonPayload);
      }
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save batch.";
      showToast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={isEdit ? "Edit Batch" : "Create New Batch"}
      subtitle={
        isEdit
          ? "Update batch details, schedule, or seating capacity."
          : "Set up a new cohort batch for a course."
      }
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Batch Name"
            required
            variant="filled"
            leftIcon={<Layers className="w-4 h-4" />}
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
            placeholder="e.g. Fullstack Morning Cohort"
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 select-none">
              Course <span className="text-rose-500 ml-0.5">*</span>
            </label>
            <Dropdown<string>
              options={courseOptions}
              value={courseId}
              onChange={setCourseId}
              searchable
              searchValue={courseSearch}
              onSearchChange={setCourseSearch}
              searchPlaceholder="Search courses..."
              isOptionsLoading={isLoadingCourses}
              hasMore={Boolean(hasNextPage)}
              isLoadingMore={isFetchingNextPage}
              onLoadMore={() => fetchNextPage()}
              emptyMessage="No courses found"
              placeholder={
                isLoadingCourses
                  ? "Loading courses..."
                  : courseOptions.length === 0
                    ? "No courses available"
                    : "Select course"
              }
              leftIcon={<BookOpen className="w-4 h-4 text-slate-400" />}
              fullWidth
              size="md"
            />
          </div>
        </div>

        {/* Mode */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Batch Mode
          </label>
          <div className="grid grid-cols-3 gap-2">
            {MODE_OPTIONS.map((opt) => {
              const selected = mode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMode(opt.value)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    selected
                      ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Location (for Offline and Hybrid batches) */}
        {(mode === DeliveryModeEnum.Offline ||
          mode === DeliveryModeEnum.Hybrid) && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-700 select-none">
                Location <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setQuickLocationOpen((prev) => !prev);
                  setQuickLocationError(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{quickLocationOpen ? "Close" : "Add Location"}</span>
              </button>
            </div>
            <Dropdown<string>
              options={locationOptions}
              value={locationId}
              onChange={setLocationId}
              searchable
              searchValue={locationSearch}
              onSearchChange={setLocationSearch}
              searchPlaceholder="Search locations..."
              isOptionsLoading={isLoadingLocations}
              hasMore={Boolean(hasMoreLocations)}
              isLoadingMore={isFetchingMoreLocations}
              onLoadMore={() => fetchNextLocations()}
              emptyMessage="No locations found"
              placeholder={
                isLoadingLocations
                  ? "Loading locations..."
                  : locationOptions.length === 0
                    ? "No locations available"
                    : "Select location"
              }
              leftIcon={<MapPin className="w-4 h-4 text-slate-400" />}
              fullWidth
              size="md"
            />

            {quickLocationOpen && (
              <div className="mt-1.5 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-700">
                    Quick Add Location
                  </p>
                  <span className="text-[11px] text-slate-500">
                    Added as active & selected automatically
                  </span>
                </div>
                {quickLocationError && (
                  <p className="text-xs font-medium text-rose-600">
                    {quickLocationError}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={quickLocationName}
                    onChange={(e) => setQuickLocationName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleQuickCreateLocation();
                      }
                    }}
                    placeholder="e.g., Main Campus - Room 101"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                    autoFocus
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuickLocationOpen(false);
                        setQuickLocationName("");
                        setQuickLocationError(null);
                      }}
                      disabled={createLocationMutation.isPending}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={createLocationMutation.isPending}
                      onClick={() => void handleQuickCreateLocation()}
                      leftIcon={<Check className="w-3.5 h-3.5" />}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Start & End Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePicker
            label="Start Date"
            required
            clearable={false}
            value={startDate}
            onChange={setStartDate}
            placeholder="Select start date"
            size="md"
            min={getTodayDateString()}
          />

          <DatePicker
            label="End Date"
            clearable
            value={endDate}
            onChange={setEndDate}
            min={startDate || getTodayDateString()}
            placeholder="Select end date (optional)"
            size="md"
          />
        </div>

        {/* Seating Allocation */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Seat Capacity Limit
              </p>
              <p className="text-xs text-slate-500">
                Restrict how many students can be assigned to this batch.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={hasSeatingAllocation}
                onChange={(e) => setHasSeatingAllocation(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
            </label>
          </div>

          {hasSeatingAllocation && (
            <Input
              label="Total Seats"
              required
              type="number"
              min={1}
              variant="default"
              leftIcon={<Users className="w-4 h-4" />}
              value={totalSeats}
              onChange={(e) => setTotalSeats(e.target.value)}
              placeholder="e.g. 30"
            />
          )}
        </div>

        {/* Active toggle when editing */}
        {isEdit && (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Active Batch
              </p>
              <p className="text-xs text-slate-500">
                Inactive batches cannot be selected when scheduling new classes.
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

        {/* Description */}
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
            placeholder="Batch schedule notes, target audience, or remarks..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition resize-none"
          />
        </div>

        {/* Actions */}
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
            {isEdit ? "Save Changes" : "Create Batch"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default BatchModal;
