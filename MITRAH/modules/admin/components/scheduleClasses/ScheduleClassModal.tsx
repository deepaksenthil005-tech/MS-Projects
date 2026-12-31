"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Check,
  BookOpen,
  UserCheck,
  Video,
  Layers,
  MapPin,
  ListChecks,
} from "lucide-react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useBatch, useBatches } from "@/hooks/useBatches";
import {
  useCreateCourseSyllabus,
  useInfiniteCourseSyllabus,
} from "@/hooks/useCourseSyllabus";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useCreateGoogleMeet } from "@/hooks/useScheduleClasses";
import { mentorService } from "@/services/mentor";
import { showToast } from "@/utils/toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Tooltip from "@/components/ui/Tooltip";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import DatePicker from "@/components/ui/DatePicker";
import {
  ClassMode,
  ClassModeEnum,
  CreateScheduledClassPayload,
  ScheduledClass,
} from "@/types/scheduleClass";
import { DELIVERY_MODE_OPTIONS } from "@/types/mode";

export interface ScheduleClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ScheduledClass | null;
  defaultCourseId?: string;
  defaultCourseTitle?: string;
  defaultBatchId?: string;
  defaultBatchName?: string;
  defaultClassDate?: string;
  defaultStartTime?: string;
  defaultEndTime?: string;
  onSubmit: (data: CreateScheduledClassPayload) => Promise<void>;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function normalizeTimeForInput(
  value?: string | null,
  fallback = "10:00",
): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  const match24 = trimmed.match(/^(\d{2}:\d{2})/);
  if (match24) return match24[1];
  return fallback;
}

const scheduleClassSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Class title must be at least 2 characters.")
      .max(200, "Class title cannot exceed 200 characters."),
    courseId: z.string(),
    courseTitle: z.string().trim().min(1, "Please select or enter a course."),
    courseSyllabusIds: z
      .array(z.string())
      .min(1, "Please select at least one course syllabus topic."),
    batchId: z.string().min(1, "Please select a batch."),
    batchName: z.string(),
    mentorId: z.string(),
    mentorName: z.string().trim().min(1, "Please select or enter a mentor."),
    classDate: z.string().min(1, "Class date is required."),
    startTime: z.string().min(1, "Start time is required."),
    endTime: z.string().min(1, "End time is required."),
    meetingLink: z.string(),
    description: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.startTime && data.endTime && data.endTime <= data.startTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "End time must be after start time.",
      });
    }
  });

type ScheduleClassFormValues = z.infer<typeof scheduleClassSchema>;

export const ScheduleClassModal: React.FC<ScheduleClassModalProps> = ({
  isOpen,
  onClose,
  initialData,
  defaultCourseId,
  defaultCourseTitle,
  defaultBatchId,
  defaultBatchName,
  defaultClassDate,
  defaultStartTime,
  defaultEndTime,
  onSubmit,
}) => {
  const isEdit = Boolean(initialData);
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleClassFormValues>({
    resolver: zodResolver(scheduleClassSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      courseId:
        initialData?.courseId != null
          ? String(initialData.courseId)
          : (defaultCourseId ?? ""),
      courseTitle: initialData?.courseTitle ?? defaultCourseTitle ?? "",
      courseSyllabusIds:
        initialData?.courseSyllabusIds &&
        initialData.courseSyllabusIds.length > 0
          ? initialData.courseSyllabusIds
          : initialData?.courseSyllabusId
            ? [initialData.courseSyllabusId]
            : initialData?.courseSyllabi?.map((s) => s.id) ?? [],
      batchId:
        initialData?.batchId != null
          ? String(initialData.batchId)
          : (defaultBatchId ?? ""),
      batchName: initialData?.batchName ?? defaultBatchName ?? "",
      mentorId:
        initialData?.mentorId != null ? String(initialData.mentorId) : "",
      mentorName: initialData?.mentorName ?? "",
      classDate: initialData?.classDate
        ? initialData.classDate.slice(0, 10)
        : defaultClassDate || getTodayDateString(),
      startTime: normalizeTimeForInput(
        initialData?.startTime ?? defaultStartTime,
        "10:00",
      ),
      endTime: normalizeTimeForInput(
        initialData?.endTime ?? defaultEndTime,
        "11:00",
      ),
      meetingLink: initialData?.meetingLink ?? initialData?.meetingUrl ?? "",
      description: initialData?.description ?? "",
    },
  });

  const googleMeetMutation = useCreateGoogleMeet();

  const toSecondsTime = (time: string) =>
    time.length === 5 ? `${time}:00` : time;

  const handleGenerateGoogleMeet = async () => {
    const values = getValues();
    if (!values.title.trim()) {
      setError("title", {
        type: "manual",
        message: "Enter a class title first.",
      });
      return;
    }
    if (!values.classDate || !values.startTime || !values.endTime) {
      showToast.error(
        "Please select class date, start time, and end time first.",
      );
      return;
    }
    try {
      const res = await googleMeetMutation.mutateAsync({
        meetName: values.title.trim(),
        description: values.description.trim() || undefined,
        classDate: values.classDate,
        startTime: toSecondsTime(values.startTime),
        endTime: toSecondsTime(values.endTime),
      });
      if (res.data?.meetingUrl) {
        setValue("meetingLink", res.data.meetingUrl, {
          shouldDirty: true,
          shouldValidate: true,
        });
        clearErrors("meetingLink");
        showToast.success(res.message || "Google Meet created successfully.");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create Google Meet.";
      showToast.error(message);
    }
  };

  const courseId = useWatch({ control, name: "courseId" });
  const batchId = useWatch({ control, name: "batchId" });
  const watchedTitle = useWatch({ control, name: "title" });
  const watchedCourseTitle = useWatch({ control, name: "courseTitle" });
  const watchedMentorName = useWatch({ control, name: "mentorName" });
  const watchedClassDate = useWatch({ control, name: "classDate" });
  const watchedStartTime = useWatch({ control, name: "startTime" });
  const watchedEndTime = useWatch({ control, name: "endTime" });
  const watchedMeetingLink = useWatch({ control, name: "meetingLink" });

  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);
  const [mentorSearch, setMentorSearch] = useState("");
  const debouncedMentorSearch = useDebouncedValue(mentorSearch, 300);
  const [batchSearch, setBatchSearch] = useState("");
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);
  const [syllabusSearch, setSyllabusSearch] = useState("");
  const debouncedSyllabusSearch = useDebouncedValue(syllabusSearch, 300);

  const {
    data: infiniteCoursesData,
    fetchNextPage: fetchNextCourses,
    hasNextPage: hasMoreCourses,
    isFetchingNextPage: isFetchingMoreCourses,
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

  const { data: batchesRes, isLoading: isLoadingBatches } = useBatches(
    {
      length: 10,
      isActive: true,
      courseId: courseId || undefined,
      search: debouncedBatchSearch.trim() || undefined,
      isDropdown: true,
    },
    { enabled: isOpen },
  );

  const { data: batchDetailRes, isFetching: isFetchingBatchDetail } = useBatch(
    batchId,
    undefined,
    { enabled: isOpen && Boolean(batchId) },
  );

  const {
    data: infiniteSyllabusData,
    fetchNextPage: fetchNextSyllabus,
    hasNextPage: hasMoreSyllabus,
    isFetchingNextPage: isFetchingMoreSyllabus,
    isLoading: isLoadingSyllabus,
  } = useInfiniteCourseSyllabus(
    {
      courseId: courseId || undefined,
      isActive: true,
      search: debouncedSyllabusSearch.trim() || undefined,
      sortCol: "sortOrder",
      sortDir: "asc",
    },
    15,
    { enabled: isOpen && Boolean(courseId) },
  );

  const {
    data: infiniteMentorsData,
    fetchNextPage: fetchNextMentors,
    hasNextPage: hasMoreMentors,
    isFetchingNextPage: isFetchingMoreMentors,
    isLoading: isLoadingMentors,
  } = useInfiniteQuery({
    queryKey: [
      "mentors",
      "active-for-schedule",
      "infinite",
      debouncedMentorSearch.trim(),
    ],
    queryFn: ({ pageParam = 0 }) =>
      mentorService.getMentors({
        start: pageParam as number,
        length: 15,
        isActive: true,
        search: debouncedMentorSearch.trim() || undefined,
        sortCol: "fullName",
        sortDir: "asc",
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalCount = lastPage?.data?.totalCount ?? 0;
      const loadedCount = allPages.reduce(
        (acc, p) => acc + (p?.data?.items?.length ?? 0),
        0,
      );
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    enabled: isOpen,
    retry: false,
  });

  const courses = useMemo(
    () =>
      infiniteCoursesData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [],
    [infiniteCoursesData],
  );

  const batches = useMemo(() => batchesRes?.data?.items ?? [], [batchesRes]);
  const syllabusItems = useMemo(
    () =>
      infiniteSyllabusData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [],
    [infiniteSyllabusData],
  );

  const [quickSyllabusOpen, setQuickSyllabusOpen] = useState(false);
  const [quickSyllabusTitle, setQuickSyllabusTitle] = useState("");
  const [quickSyllabusError, setQuickSyllabusError] = useState<string | null>(
    null,
  );
  const [selectedClassMode, setSelectedClassMode] = useState<ClassMode | null>(
    initialData?.mode ?? null,
  );
  const createSyllabusMutation = useCreateCourseSyllabus();

  const watchedSyllabusIds = useWatch({ control, name: "courseSyllabusIds" });

  const handleQuickCreateSyllabus = async () => {
    const trimmed = quickSyllabusTitle.trim();
    if (!trimmed) {
      setQuickSyllabusError("Topic title is required.");
      return;
    }
    if (!courseId) return;

    setQuickSyllabusError(null);
    try {
      const res = await createSyllabusMutation.mutateAsync({
        payload: { courseId, title: trimmed, durationMinutes: 60 },
      });
      const created = res?.data;
      if (created?.id) {
        const current = watchedSyllabusIds ?? [];
        if (!current.includes(created.id)) {
          setValue("courseSyllabusIds", [...current, created.id], {
            shouldValidate: true,
          });
        }
      }
      setQuickSyllabusTitle("");
      setQuickSyllabusOpen(false);
      showToast.success(`Topic "${trimmed}" added.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to create syllabus topic.";
      setQuickSyllabusError(msg);
    }
  };

  const selectedBatch =
    batchDetailRes?.data ?? batches.find((b) => b.id === batchId);
  const batchStatus = selectedBatch?.status;
  const batchEligibilityWarning =
    batchStatus === "Completed" || batchStatus === "Cancelled"
      ? `Cannot schedule classes for a ${batchStatus.toLowerCase()} batch.`
      : typeof selectedBatch?.studentCount === "number" &&
          selectedBatch.studentCount === 0
        ? "Cannot schedule a class for a batch with no assigned students."
        : null;

  const syllabusOptions: DropdownOption<string>[] = useMemo(() => {
    const options: DropdownOption<string>[] = syllabusItems.map((s) => ({
      value: s.id,
      label: s.title,
    }));
    if (initialData?.courseSyllabi?.length) {
      for (const s of initialData.courseSyllabi) {
        if (s.id && s.title && !options.some((o) => o.value === s.id)) {
          options.push({ value: s.id, label: s.title });
        }
      }
    } else if (
      initialData?.courseSyllabusId &&
      initialData?.courseSyllabusTitle &&
      !options.some((o) => o.value === initialData.courseSyllabusId)
    ) {
      options.push({
        value: initialData.courseSyllabusId,
        label: initialData.courseSyllabusTitle,
      });
    }
    // Ensure every pre-selected syllabus ID (from courseSyllabusIds) has a label
    // even when courseSyllabi is not populated and the API page misses some topics.
    if (initialData?.courseSyllabusIds?.length) {
      const syllabusLabelMap = new Map<string, string>();
      for (const s of initialData.courseSyllabi ?? []) {
        if (s.id && s.title) syllabusLabelMap.set(s.id, s.title);
      }
      for (const id of initialData.courseSyllabusIds) {
        if (!options.some((o) => o.value === id)) {
          options.push({
            value: id,
            label: syllabusLabelMap.get(id) ?? id,
          });
        }
      }
    }
    return options;
  }, [syllabusItems, initialData]);

  const mentors = useMemo(
    () =>
      infiniteMentorsData?.pages.flatMap((page) => page?.data?.items ?? []) ??
      [],
    [infiniteMentorsData],
  );

  const courseOptions: DropdownOption<string>[] = useMemo(() => {
    const options = courses.map((c) => {
      const item = c as typeof c & { id?: string; name?: string };
      return {
        value: item.id ?? item.courseId,
        label: item.name ?? item.title,
      };
    });
    const fallbackCourseId = initialData?.courseId ?? defaultCourseId;
    const fallbackCourseTitle = initialData?.courseTitle ?? defaultCourseTitle;
    if (
      fallbackCourseId &&
      fallbackCourseTitle &&
      !options.some((o) => o.value === fallbackCourseId)
    ) {
      options.unshift({
        value: fallbackCourseId,
        label: fallbackCourseTitle,
      });
    }
    return options;
  }, [courses, initialData, defaultCourseId, defaultCourseTitle]);

  const batchOptions: DropdownOption<string>[] = useMemo(() => {
    const options = batches.map((b) => {
      const item = b as typeof b & { name?: string };
      return {
        value: item.id,
        label:
          item.name ??
          (item.batchCode
            ? `${item.batchName} (${item.batchCode})`
            : item.batchName),
      };
    });
    const fallbackBatchId = initialData?.batchId ?? defaultBatchId;
    const fallbackBatchName = initialData?.batchName ?? defaultBatchName;
    const fallbackBatchCourseId = initialData?.courseId ?? defaultCourseId;
    if (
      fallbackBatchId &&
      fallbackBatchName &&
      (!courseId ||
        !fallbackBatchCourseId ||
        fallbackBatchCourseId === courseId) &&
      !options.some((o) => o.value === fallbackBatchId)
    ) {
      options.unshift({
        value: fallbackBatchId,
        label: fallbackBatchName,
      });
    }
    return options;
  }, [
    batches,
    courseId,
    initialData,
    defaultBatchId,
    defaultBatchName,
    defaultCourseId,
  ]);

  const mentorOptions: DropdownOption<string>[] = useMemo(() => {
    const options = mentors.map((m) => ({
      value: String(m.id),
      label: m.fullName,
    }));
    if (
      initialData?.mentorId != null &&
      initialData?.mentorName &&
      !options.some((o) => o.value === String(initialData.mentorId))
    ) {
      options.unshift({
        value: String(initialData.mentorId),
        label: initialData.mentorName,
      });
    }
    return options;
  }, [mentors, initialData]);

  const handleCourseSelect = (selectedId: string) => {
    const matched = courses.find((c) => {
      const item = c as typeof c & { id?: string; name?: string };
      return (item.id ?? item.courseId) === selectedId;
    });
    const matchedItem = matched as
      | (typeof matched & { name?: string })
      | undefined;
    setValue("courseId", selectedId, { shouldValidate: true });
    setValue("courseTitle", matchedItem?.name ?? matchedItem?.title ?? "", {
      shouldValidate: true,
    });
    setValue("courseSyllabusIds", []);
    setSyllabusSearch("");
    setValue("batchId", "");
    setValue("batchName", "");
    setBatchSearch("");
  };

  const handleBatchSelect = (selectedId: string) => {
    const matched = batches.find((b) => b.id === selectedId);
    const matchedItem = matched as
      | (typeof matched & { name?: string })
      | undefined;
    setValue("batchId", selectedId, { shouldValidate: true });
    setValue("batchName", matchedItem?.name ?? matchedItem?.batchName ?? "");
    if (matched?.mode === ClassModeEnum.Hybrid) {
      setSelectedClassMode(ClassModeEnum.Hybrid);
    } else if (
      matched?.mode === ClassModeEnum.Online ||
      matched?.mode === ClassModeEnum.Offline
    ) {
      setSelectedClassMode(matched.mode);
    } else {
      setSelectedClassMode(null);
    }
    if (matched?.courseId && matched.courseId !== courseId) {
      setValue("courseId", matched.courseId, { shouldValidate: true });
      setValue("courseTitle", matched.courseTitle ?? "", {
        shouldValidate: true,
      });
      setValue("courseSyllabusIds", []);
    }
  };

  const handleMentorSelect = (selectedId: string) => {
    const matched = mentors.find((m) => String(m.id) === selectedId);
    setValue("mentorId", selectedId, { shouldValidate: true });
    setValue("mentorName", matched?.fullName ?? "", { shouldValidate: true });
  };

  const onFormSubmit = async (values: ScheduleClassFormValues) => {
    const matchedBatch = batches.find((b) => b.id === values.batchId);
    const batchMode = batchDetailRes?.data?.mode ?? matchedBatch?.mode;
    const isHybridBatch = batchMode === ClassModeEnum.Hybrid;
    const rawMode = isHybridBatch
      ? (selectedClassMode ?? initialData?.mode ?? ClassModeEnum.Hybrid)
      : (batchMode ?? initialData?.mode);
    const resolvedMode: ClassMode =
      rawMode === ClassModeEnum.Offline ||
      rawMode === ClassModeEnum.Online ||
      rawMode === ClassModeEnum.Hybrid
        ? rawMode
        : ClassModeEnum.Online;

    const requiresMeetingUrl =
      initialData?.status !== "Cancelled" &&
      (resolvedMode === ClassModeEnum.Online ||
        resolvedMode === ClassModeEnum.Hybrid);

    if (requiresMeetingUrl && !values.meetingLink.trim()) {
      setError("meetingLink", {
        type: "manual",
        message:
          resolvedMode === ClassModeEnum.Hybrid
            ? "Meeting link is required for hybrid classes."
            : "Meeting link is required for online classes.",
      });
      return;
    }
    clearErrors("meetingLink");

    const today = getTodayDateString();
    if (values.classDate < today) {
      showToast.error(
        "Class date cannot be in the past. Please select today or a future date.",
      );
      return;
    }
    if (values.classDate === today) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (values.startTime < currentTime) {
        showToast.error(
          "Start time cannot be in the past. Please select a future time.",
        );
        return;
      }
    }

    const usesLocation =
      resolvedMode === ClassModeEnum.Offline ||
      resolvedMode === ClassModeEnum.Hybrid;

    const resolvedLocationId = usesLocation
      ? (batchDetailRes?.data?.locationId ??
        matchedBatch?.locationId ??
        initialData?.classLocationId ??
        initialData?.locationId ??
        null)
      : null;

    if (usesLocation && !resolvedLocationId) {
      showToast.error(
        `Class location is required for ${resolvedMode.toLowerCase()} classes. Assign a location to the batch first.`,
      );
      return;
    }

    try {
      await onSubmit({
        title: values.title.trim(),
        courseId: values.courseId || `custom-course-${Date.now()}`,
        courseTitle: values.courseTitle.trim(),
        courseSyllabusId: values.courseSyllabusIds[0] ?? null,
        courseSyllabusIds: values.courseSyllabusIds,
        batchId: values.batchId,
        batchName: values.batchName.trim(),
        mentorId: values.mentorId || `custom-mentor-${Date.now()}`,
        mentorName: values.mentorName.trim(),
        classDate: values.classDate,
        startTime: values.startTime,
        endTime: values.endTime,
        mode: resolvedMode,
        meetingLink: values.meetingLink.trim() || undefined,
        meetingUrl: values.meetingLink.trim() || null,
        locationId: resolvedLocationId,
        classLocationId: resolvedLocationId,
        location: usesLocation
          ? (batchDetailRes?.data?.locationName ??
            batchDetailRes?.data?.location ??
            matchedBatch?.locationName ??
            matchedBatch?.location ??
            initialData?.classLocationName ??
            initialData?.location ??
            undefined)
          : undefined,
        description: values.description.trim() || undefined,
        ...(initialData?.status ? { status: initialData.status } : {}),
      });
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save scheduled class.";
      showToast.error(msg);
    }
  };

  const onFormInvalid = () => {
    const firstError = Object.values(errors).find((e) => e?.message);
    if (firstError?.message) {
      showToast.error(String(firstError.message));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={isEdit ? "Edit Scheduled Class" : "Schedule New Class"}
      subtitle={
        isEdit
          ? "Update session timing, mentor, or venue details."
          : "Set up a live online or in-person class session."
      }
      maxWidth="2xl"
    >
      <form
        onSubmit={handleSubmit(onFormSubmit, onFormInvalid)}
        noValidate
        className="p-4 sm:p-5 space-y-3.5"
      >
        <Input
          label="Class Title"
          required
          variant="filled"
          placeholder="e.g. React Hooks & State Management Live Session"
          registration={register("title")}
          error={errors.title?.message}
        />

        {/* Course & Mentor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 select-none">
              Course <span className="text-rose-500 ml-0.5">*</span>
            </label>
            {courseOptions.length > 0 || isLoadingCourses || courseSearch ? (
              <Controller
                control={control}
                name="courseId"
                render={({ field }) => (
                  <Dropdown<string>
                    options={courseOptions}
                    value={field.value}
                    onChange={handleCourseSelect}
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
                )}
              />
            ) : (
              <Input
                variant="filled"
                leftIcon={<BookOpen className="w-4 h-4" />}
                placeholder="Enter course name"
                registration={register("courseTitle")}
              />
            )}
            {errors.courseTitle?.message && (
              <p className="text-xs font-medium text-rose-600">
                {errors.courseTitle.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 select-none">
              Mentor / Instructor{" "}
              <span className="text-rose-500 ml-0.5">*</span>
            </label>
            {mentorOptions.length > 0 || isLoadingMentors || mentorSearch ? (
              <Controller
                control={control}
                name="mentorId"
                render={({ field }) => (
                  <Dropdown<string>
                    options={mentorOptions}
                    value={field.value}
                    onChange={handleMentorSelect}
                    searchable
                    searchValue={mentorSearch}
                    onSearchChange={setMentorSearch}
                    searchPlaceholder="Search mentors..."
                    isOptionsLoading={isLoadingMentors}
                    hasMore={Boolean(hasMoreMentors)}
                    isLoadingMore={isFetchingMoreMentors}
                    onLoadMore={() => fetchNextMentors()}
                    emptyMessage="No mentors found"
                    placeholder={
                      isLoadingMentors ? "Loading mentors..." : "Select mentor"
                    }
                    leftIcon={<UserCheck className="w-4 h-4 text-slate-400" />}
                    fullWidth
                    size="md"
                  />
                )}
              />
            ) : (
              <Input
                variant="filled"
                leftIcon={<UserCheck className="w-4 h-4" />}
                placeholder="Enter mentor name"
                registration={register("mentorName")}
              />
            )}
            {errors.mentorName?.message && (
              <p className="text-xs font-medium text-rose-600">
                {errors.mentorName.message}
              </p>
            )}
          </div>
        </div>

        {/* Batch & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-700 select-none">
                Batch <span className="text-rose-500 ml-0.5">*</span>
              </label>
              {batchId && selectedBatch?.mode && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold shrink-0 ${
                      selectedBatch.mode === ClassModeEnum.Online
                        ? "border-sky-200/80 bg-sky-50/70 text-sky-700"
                        : "border-emerald-200/80 bg-emerald-50/70 text-emerald-700"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedBatch.mode === ClassModeEnum.Online
                          ? "bg-sky-500"
                          : "bg-emerald-500"
                      }`}
                    />
                    {selectedBatch.mode}
                  </span>
                  {selectedBatch.mode === ClassModeEnum.Offline &&
                    (selectedBatch.locationName || selectedBatch.location) && (
                      <span
                        title={
                          selectedBatch.locationName ??
                          selectedBatch.location ??
                          undefined
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 max-w-[130px]"
                      >
                        <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {selectedBatch.locationName ?? selectedBatch.location}
                        </span>
                      </span>
                    )}
                </div>
              )}
            </div>
            <Controller
              control={control}
              name="batchId"
              render={({ field }) => (
                <Dropdown<string>
                  options={batchOptions}
                  value={field.value}
                  onChange={handleBatchSelect}
                  disabled={!courseId}
                  searchable
                  searchValue={batchSearch}
                  onSearchChange={setBatchSearch}
                  searchPlaceholder="Search batches..."
                  isOptionsLoading={isLoadingBatches}
                  emptyMessage={
                    courseId
                      ? "No batches found for selected course"
                      : "Select a course first"
                  }
                  placeholder={
                    !courseId
                      ? "Select a course first"
                      : isLoadingBatches
                        ? "Loading batches..."
                        : batchOptions.length === 0
                          ? "No batches available"
                          : "Select batch"
                  }
                  leftIcon={<Layers className="w-4 h-4 text-slate-400" />}
                  fullWidth
                  size="md"
                />
              )}
            />
            {errors.batchId?.message && (
              <p className="text-xs font-medium text-rose-600">
                {errors.batchId.message}
              </p>
            )}
          </div>

          <Controller
            control={control}
            name="classDate"
            render={({ field }) => (
              <DatePicker
                label="Date"
                required
                clearable={false}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Select date"
                size="md"
                min={getTodayDateString()}
                error={errors.classDate?.message}
              />
            )}
          />
        </div>

        {batchEligibilityWarning && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50/80 text-xs font-semibold text-amber-800">
            <span>{batchEligibilityWarning}</span>
            {typeof selectedBatch?.studentCount === "number" &&
              selectedBatch.studentCount === 0 &&
              batchId &&
              slug && (
                <Link
                  href={`/${slug}/admin/batches/${batchId}`}
                  onClick={onClose}
                  className="text-indigo-600 hover:text-indigo-700 hover:underline whitespace-nowrap"
                >
                  Assign students →
                </Link>
              )}
          </div>
        )}

        {/* Course Syllabus Topic (Required) */}
        {courseId && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-700 select-none">
                Syllabus Topic
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setQuickSyllabusOpen((prev) => !prev);
                  setQuickSyllabusError(null);
                }}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                {quickSyllabusOpen ? "Cancel" : "+ Add Topic"}
              </button>
            </div>
            <Controller
              control={control}
              name="courseSyllabusIds"
              render={({ field }) => {
                const selectedIds = field.value ?? [];
                const availableOptions = syllabusOptions.filter(
                  (o) => !selectedIds.includes(o.value),
                );
                return (
                  <div className="space-y-2">
                    <Dropdown<string>
                      options={availableOptions}
                      value=""
                      onChange={(selectedId) => {
                        if (selectedId && !selectedIds.includes(selectedId)) {
                          field.onChange([...selectedIds, selectedId]);
                        }
                      }}
                      searchable
                      searchValue={syllabusSearch}
                      onSearchChange={setSyllabusSearch}
                      searchPlaceholder="Search syllabus topics..."
                      isOptionsLoading={isLoadingSyllabus}
                      hasMore={Boolean(hasMoreSyllabus)}
                      isLoadingMore={isFetchingMoreSyllabus}
                      onLoadMore={() => fetchNextSyllabus()}
                      emptyMessage="No syllabus topics found"
                      placeholder={
                        isLoadingSyllabus
                          ? "Loading syllabus topics..."
                          : selectedIds.length > 0
                            ? "Add another syllabus topic..."
                            : "Select syllabus topics"
                      }
                      leftIcon={
                        <ListChecks className="w-4 h-4 text-slate-400" />
                      }
                      fullWidth
                      size="md"
                    />
                    {selectedIds.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedIds.map((id) => {
                          const label =
                            syllabusOptions.find((o) => o.value === id)
                              ?.label ?? id;
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-xs font-semibold"
                            >
                              <span className="truncate max-w-[200px]">
                                {label}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  field.onChange(
                                    selectedIds.filter((item) => item !== id),
                                  )
                                }
                                className="text-indigo-500 hover:text-indigo-800 cursor-pointer"
                                aria-label={`Remove ${label}`}
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }}
            />
            {errors.courseSyllabusIds && (
              <p className="text-xs text-rose-600 font-medium">
                {errors.courseSyllabusIds.message}
              </p>
            )}
            {quickSyllabusOpen && (
              <div className="mt-1 p-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={quickSyllabusTitle}
                    onChange={(e) => {
                      setQuickSyllabusTitle(e.target.value);
                      if (quickSyllabusError) setQuickSyllabusError(null);
                    }}
                    placeholder="Enter syllabus topic title..."
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleQuickCreateSyllabus}
                    isLoading={createSyllabusMutation.isPending}
                  >
                    Add
                  </Button>
                </div>
                {quickSyllabusError && (
                  <p className="text-xs text-rose-600 font-medium">
                    {quickSyllabusError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Start Time & End Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Start Time"
            required
            type="time"
            variant="filled"
            registration={register("startTime")}
            error={errors.startTime?.message}
          />

          <Input
            label="End Time"
            required
            type="time"
            variant="filled"
            registration={register("endTime")}
            error={errors.endTime?.message}
          />
        </div>

        {/* Batch Location & Meeting Link (determined by selected batch mode) */}
        {(() => {
          const batchDetail = batchDetailRes?.data;
          const listBatch = batches.find((b) => b.id === batchId);
          const selectedBatchMode =
            batchDetail?.mode ?? listBatch?.mode ?? initialData?.mode;
          const isHybridBatch = selectedBatchMode === ClassModeEnum.Hybrid;
          const effectiveClassMode: ClassMode | undefined = isHybridBatch
            ? (selectedClassMode ??
              (initialData?.mode as ClassMode | undefined) ??
              ClassModeEnum.Hybrid)
            : (selectedBatchMode as ClassMode | undefined);
          const batchLocationName =
            batchDetail?.locationName ??
            batchDetail?.location ??
            listBatch?.locationName ??
            listBatch?.location ??
            initialData?.classLocationName ??
            initialData?.location;
          const isOnline = effectiveClassMode === ClassModeEnum.Online;
          const isHybridClass = effectiveClassMode === ClassModeEnum.Hybrid;
          const usesLocation =
            effectiveClassMode === ClassModeEnum.Offline || isHybridClass;
          const requiresMeetingLink = isOnline || isHybridClass;
          const hasGoogleMeetLink = Boolean(
            watchedMeetingLink?.toLowerCase().includes("meet.google.com"),
          );
          const canGenerateMeet = Boolean(
            !hasGoogleMeetLink &&
            !batchEligibilityWarning &&
            watchedTitle?.trim().length >= 2 &&
            watchedCourseTitle?.trim() &&
            (watchedSyllabusIds?.length ?? 0) > 0 &&
            batchId &&
            watchedMentorName?.trim() &&
            watchedClassDate &&
            watchedStartTime &&
            watchedEndTime &&
            watchedEndTime > watchedStartTime,
          );
          const generateMeetTooltip = hasGoogleMeetLink
            ? "A Google Meet link is already added. Clear the field to generate a new one."
            : batchEligibilityWarning
              ? batchEligibilityWarning
              : !canGenerateMeet
                ? "Fill all required class details (title, course, syllabus, batch, mentor, date, and valid time range) to generate a Google Meet link."
                : "";

          return (
            <>
              {isHybridBatch && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-slate-700 select-none">
                    Class Session Mode{" "}
                    <span className="text-rose-500 ml-0.5">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {DELIVERY_MODE_OPTIONS.map((opt) => {
                      const active = effectiveClassMode === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setSelectedClassMode(opt.value);
                            if (opt.value === ClassModeEnum.Offline) {
                              clearErrors("meetingLink");
                            }
                          }}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                            active
                              ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-2xs"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Hybrid batches can schedule Online, Offline, or Hybrid
                    sessions.
                  </p>
                </div>
              )}

              {usesLocation && batchLocationName && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2 text-xs font-medium text-emerald-800">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Classroom location: <strong>{batchLocationName}</strong>
                  </span>
                </div>
              )}

              {requiresMeetingLink && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-medium text-slate-700 select-none">
                      Meeting Link <span className="text-rose-500">*</span>
                    </label>
                    <Tooltip
                      content={generateMeetTooltip}
                      disabled={canGenerateMeet}
                    >
                      <span className="inline-flex">
                        <button
                          type="button"
                          onClick={handleGenerateGoogleMeet}
                          disabled={
                            googleMeetMutation.isPending || !canGenerateMeet
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Video className="h-3.5 w-3.5" />
                          {googleMeetMutation.isPending
                            ? "Generating Meet..."
                            : hasGoogleMeetLink
                              ? "Google Meet Added"
                              : "Generate Google Meet"}
                        </button>
                      </span>
                    </Tooltip>
                  </div>
                  <Input
                    type="url"
                    variant="filled"
                    leftIcon={<Video className="w-4 h-4" />}
                    placeholder="https://meet.google.com/..."
                    hint={
                      isFetchingBatchDetail
                        ? "Checking batch mode..."
                        : effectiveClassMode
                          ? `Class mode: ${effectiveClassMode}${
                              requiresMeetingLink
                                ? " — meeting link is required."
                                : " — meeting link is optional."
                            }`
                          : undefined
                    }
                    registration={register("meetingLink")}
                    error={errors.meetingLink?.message}
                  />
                </div>
              )}
            </>
          );
        })()}

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 select-none">
            Agenda / Notes{" "}
            <span className="text-slate-400 font-normal text-xs">
              (optional)
            </span>
          </label>
          <textarea
            rows={2}
            placeholder="Topics to cover, prerequisites, or instructions for students..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition resize-none"
            {...register("description")}
          />
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 pb-1 border-t border-slate-100">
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
            disabled={Boolean(batchEligibilityWarning)}
            leftIcon={<Check className="w-4 h-4" />}
          >
            {isEdit ? "Save Changes" : "Schedule Class"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleClassModal;
