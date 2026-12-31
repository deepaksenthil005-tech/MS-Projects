"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Check, Layers, MapPin, User } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { useInfiniteStudents } from "@/hooks/useStudents";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useAssignStudentToBatch, useInfiniteBatches } from "@/hooks/useBatches";
import { useCreateEnrolment } from "@/hooks/useMyEnrolments";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { showToast } from "@/utils/toast";

interface EnrollStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultCourseId?: string;
  defaultCourseTitle?: string;
}

const MODE_OPTIONS: DropdownOption<string>[] = [
  { value: "Online", label: "Online" },
  { value: "Offline", label: "Offline" },
];

export const EnrollStudentModal: React.FC<EnrollStudentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultCourseId,
  defaultCourseTitle,
}) => {
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState(defaultCourseId ?? "");
  const [mode, setMode] = useState("Online");
  const [batchId, setBatchId] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [batchSearch, setBatchSearch] = useState("");
  const [isDoneSubmitting, setIsDoneSubmitting] = useState(false);

  const debouncedStudentSearch = useDebouncedValue(studentSearch, 300);
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);

  const createEnrolmentMutation = useCreateEnrolment();
  const assignToBatchMutation = useAssignStudentToBatch();
  const isSubmitting =
    createEnrolmentMutation.isPending || assignToBatchMutation.isPending;
  const dropdownsEnabled = isOpen && !isSubmitting && !isDoneSubmitting;

  const {
    data: studentsPages,
    isLoading: isLoadingStudents,
    fetchNextPage: fetchNextStudents,
    hasNextPage: hasMoreStudents,
    isFetchingNextPage: isFetchingMoreStudents,
  } = useInfiniteStudents(
    {
      status: "approved",
      isActive: true,
      search: debouncedStudentSearch.trim() || undefined,
    },
    15,
    { enabled: dropdownsEnabled },
  );

  const {
    data: coursesPages,
    isLoading: isLoadingCourses,
    fetchNextPage: fetchNextCourses,
    hasNextPage: hasMoreCourses,
    isFetchingNextPage: isFetchingMoreCourses,
  } = useInfiniteCourses(
    {
      search: debouncedCourseSearch.trim() || undefined,
      sortCol: "title",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: dropdownsEnabled },
  );

  const studentsList = useMemo(() => {
    const all = studentsPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    return all.filter((s) => {
      const item = s as typeof s & {
        loginApprovalStatusName?: string;
      };
      return (
        !item.loginApprovalStatusName ||
        item.loginApprovalStatusName.toLowerCase() === "approved"
      );
    });
  }, [studentsPages]);

  const selectedStudent = useMemo(
    () => studentsList.find((s) => s.userId === studentId),
    [studentsList, studentId],
  );

  const selectedStudentLocation = useMemo(() => {
    if (!selectedStudent) return null;
    const s = selectedStudent as typeof selectedStudent & {
      locationName?: string | null;
      classLocationName?: string | null;
      location?: string | null;
    };
    return s.locationName ?? s.classLocationName ?? s.location ?? null;
  }, [selectedStudent]);

  const selectedStudentLocationId = useMemo(() => {
    if (!selectedStudent) return null;
    const s = selectedStudent as typeof selectedStudent & {
      locationId?: number | null;
      classLocationId?: number | null;
    };
    return s.locationId ?? s.classLocationId ?? null;
  }, [selectedStudent]);

  const {
    data: batchesPages,
    isLoading: isLoadingBatches,
    fetchNextPage: fetchNextBatches,
    hasNextPage: hasMoreBatches,
    isFetchingNextPage: isFetchingMoreBatches,
  } = useInfiniteBatches(
    {
      courseId: courseId || undefined,
      mode: mode || undefined,
      locationId:
        mode === "Offline"
          ? (selectedStudentLocationId ?? undefined)
          : undefined,
      isActive: true,
      search: debouncedBatchSearch.trim() || undefined,
      sortCol: "batchName",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    {
      enabled:
        dropdownsEnabled &&
        Boolean(courseId) &&
        (mode !== "Offline" || Boolean(studentId)),
    },
  );

  const studentOptions: DropdownOption<string>[] = useMemo(() => {
    const unique = new Map<string, string>();
    for (const s of studentsList) {
      if (s.userId && !unique.has(s.userId)) {
        unique.set(
          s.userId,
          s.email ? `${s.fullName} (${s.email})` : s.fullName,
        );
      }
    }
    return Array.from(unique.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [studentsList]);

  const courseOptions: DropdownOption<string>[] = useMemo(() => {
    const items =
      coursesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const unique = new Map<string, string>();
    for (const c of items) {
      const item = c as typeof c & { id?: string; name?: string };
      const id = item.id ?? item.courseId;
      const label = item.name ?? item.title;
      if (id && label && !unique.has(id)) {
        unique.set(id, label);
      }
    }
    const options = Array.from(unique.entries()).map(([value, label]) => ({
      value,
      label,
    }));
    if (
      defaultCourseId &&
      defaultCourseTitle &&
      !options.some((o) => o.value === defaultCourseId)
    ) {
      options.unshift({
        value: defaultCourseId,
        label: defaultCourseTitle,
      });
    }
    return options;
  }, [coursesPages, defaultCourseId, defaultCourseTitle]);

  const batchOptions: DropdownOption<string>[] = useMemo(() => {
    const items = batchesPages?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const options: DropdownOption<string>[] = [
      { value: "", label: "No batch (enroll only)" },
    ];
    const seen = new Set<string>();
    for (const b of items) {
      const item = b as typeof b & { name?: string };
      if (!item.id || seen.has(item.id)) continue;
      seen.add(item.id);
      const isFull = Boolean(
        item.hasSeatingAllocation &&
          item.availableSeatsCount != null &&
          item.availableSeatsCount <= 0,
      );
      const label =
        item.name ??
        (item.batchCode
          ? `${item.batchName} (${item.batchCode})`
          : item.batchName);
      if (!label) continue;
      const badge = isFull
        ? "Full"
        : item.hasSeatingAllocation && item.totalSeats != null
          ? `${item.studentCount ?? 0}/${item.totalSeats}`
          : item.hasSeatingAllocation === false
            ? "Open"
            : undefined;
      options.push({
        value: item.id,
        label,
        badge,
        disabled: isFull,
      });
    }
    return options;
  }, [batchesPages]);

  const handleClose = () => {
    setStudentId("");
    setCourseId(defaultCourseId ?? "");
    setMode("Online");
    setBatchId("");
    setStudentSearch("");
    setCourseSearch("");
    setBatchSearch("");
    setIsDoneSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      showToast.error("Please select a student.");
      return;
    }
    if (!courseId) {
      showToast.error("Please select a course.");
      return;
    }

    setIsDoneSubmitting(true);
    try {
      const enrolmentRes = await createEnrolmentMutation.mutateAsync({
        studentId,
        courseId,
        mode,
      });
      const createdEnrolmentId = enrolmentRes?.data?.enrolmentId;

      if (batchId) {
        if (createdEnrolmentId) {
          try {
            await assignToBatchMutation.mutateAsync({
              batchId,
              payload: {
                students: [{ studentId, enrolmentId: createdEnrolmentId }],
              },
            });
            showToast.success(
              "Student enrolled and assigned to batch successfully.",
            );
          } catch (assignErr: unknown) {
            const assignMsg =
              assignErr instanceof Error
                ? assignErr.message
                : "Could not assign student to the selected batch.";
            showToast.error(
              `Student enrolled in course, but batch assignment failed: ${assignMsg}`,
            );
          }
        } else {
          showToast.success("Student enrolled in course successfully.");
        }
      } else {
        showToast.success("Student enrolled in course successfully.");
      }

      onSuccess?.();
      handleClose();
    } catch (err: unknown) {
      setIsDoneSubmitting(false);
      const msg =
        err instanceof Error ? err.message : "Failed to enroll student.";
      showToast.error(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Enroll Student in Course"
      subtitle="Directly enroll an active student into a course."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-slate-700 select-none">
              Student <span className="text-rose-500 ml-0.5">*</span>
            </label>
            {studentId && selectedStudentLocation && (
              <Tooltip content={selectedStudentLocation}>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 max-w-[180px]">
                  <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span className="truncate">{selectedStudentLocation}</span>
                </span>
              </Tooltip>
            )}
          </div>
          <Dropdown<string>
            options={studentOptions}
            value={studentId}
            onChange={(nextStudentId) => {
              setStudentId(nextStudentId);
              setBatchId("");
              setBatchSearch("");
            }}
            searchable
            searchValue={studentSearch}
            onSearchChange={setStudentSearch}
            searchPlaceholder="Search students..."
            isOptionsLoading={isLoadingStudents}
            hasMore={Boolean(hasMoreStudents)}
            isLoadingMore={isFetchingMoreStudents}
            onLoadMore={() => fetchNextStudents()}
            emptyMessage="No active students found"
            placeholder={
              isLoadingStudents ? "Loading students..." : "Select student"
            }
            leftIcon={<User className="w-4 h-4 text-slate-400" />}
            fullWidth
            size="md"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Course <span className="text-rose-500 ml-0.5">*</span>
          </label>
          <Dropdown<string>
            options={courseOptions}
            value={courseId}
            onChange={(nextCourseId) => {
              setCourseId(nextCourseId);
              setBatchId("");
              setBatchSearch("");
            }}
            disabled={Boolean(defaultCourseId)}
            searchable
            searchValue={courseSearch}
            onSearchChange={setCourseSearch}
            searchPlaceholder="Search courses..."
            isOptionsLoading={isLoadingCourses}
            hasMore={Boolean(hasMoreCourses)}
            isLoadingMore={isFetchingMoreCourses}
            onLoadMore={() => fetchNextCourses()}
            emptyMessage="No courses found"
            placeholder={
              isLoadingCourses ? "Loading courses..." : "Select course"
            }
            leftIcon={<BookOpen className="w-4 h-4 text-slate-400" />}
            fullWidth
            size="md"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Mode
          </label>
          <Dropdown<string>
            options={MODE_OPTIONS}
            value={mode}
            onChange={(nextMode) => {
              setMode(nextMode);
              setBatchId("");
              setBatchSearch("");
            }}
            fullWidth
            size="md"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Batch{" "}
            <span className="text-slate-400 font-normal text-xs">
              (optional)
            </span>
          </label>
          <Dropdown<string>
            options={batchOptions}
            value={batchId}
            onChange={setBatchId}
            disabled={!courseId || (mode === "Offline" && !studentId)}
            searchable
            searchValue={batchSearch}
            onSearchChange={setBatchSearch}
            searchPlaceholder="Search batches..."
            isOptionsLoading={isLoadingBatches}
            hasMore={Boolean(hasMoreBatches)}
            isLoadingMore={isFetchingMoreBatches}
            onLoadMore={() => fetchNextBatches()}
            emptyMessage={
              !courseId
                ? "Select a course first"
                : mode === "Offline" && !studentId
                  ? "Select a student first"
                  : `No active ${mode.toLowerCase()} batches found`
            }
            placeholder={
              !courseId
                ? "Select a course first"
                : mode === "Offline" && !studentId
                  ? "Select a student first"
                  : isLoadingBatches
                    ? "Loading batches..."
                    : "No batch (enroll only)"
            }
            leftIcon={<Layers className="w-4 h-4 text-slate-400" />}
            fullWidth
            size="md"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleClose}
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
            {batchId ? "Enroll & Assign Batch" : "Enroll Student"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EnrollStudentModal;
