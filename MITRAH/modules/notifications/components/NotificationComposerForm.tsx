"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Bell,
  Link2,
  Mail,
  MessageCircle,
  Send,
  Smartphone,
  X,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import Input from "@/components/ui/Input";
import { useInfiniteBatches } from "@/hooks/useBatches";
import { useInfiniteCourses } from "@/hooks/useCourses";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTenants } from "@/hooks/useTenants";
import {
  notificationComposerSchema,
  type NotificationComposerFormData,
} from "@/schemas/notification.schema";
import {
  NOTIFICATION_CHANNELS,
  type NotificationChannel,
  type SendNotificationRequestDto,
} from "@/types/notification";

interface NotificationComposerFormProps {
  mode: "broadcast" | "announcement";
  allowedChannels?: NotificationChannel[];
  isSubmitting?: boolean;
  onSubmit: (payload: SendNotificationRequestDto) => Promise<void>;
}

const CHANNEL_META: Record<
  NotificationChannel,
  { label: string; Icon: React.ElementType }
> = {
  InApp: { label: "In-App", Icon: Bell },
  Email: { label: "Email", Icon: Mail },
  Sms: { label: "SMS", Icon: Smartphone },
  WhatsApp: { label: "WhatsApp", Icon: MessageCircle },
};

const ROLE_LABELS: Record<string, string> = {
  Student: "Students",
  Mentor: "Mentors",
  Administrator: "Administrators",
};

const BROADCAST_ROLES = ["Student", "Mentor", "Administrator"] as const;
const ANNOUNCEMENT_ROLES = ["Student", "Mentor"] as const;

export const NotificationComposerForm: React.FC<
  NotificationComposerFormProps
> = ({ mode, allowedChannels, isSubmitting = false, onSubmit }) => {
  const isBroadcast = mode === "broadcast";
  const availableChannels = useMemo<NotificationChannel[]>(() => {
    if (allowedChannels && allowedChannels.length > 0) {
      return allowedChannels;
    }
    return [...NOTIFICATION_CHANNELS];
  }, [allowedChannels]);

  const [showActionUrl, setShowActionUrl] = useState(false);

  const [selectedBatchLabel, setSelectedBatchLabel] = useState<string>("");
  const [batchSearch, setBatchSearch] = useState("");
  const debouncedBatchSearch = useDebouncedValue(batchSearch, 300);

  const [selectedCourseLabel, setSelectedCourseLabel] = useState<string>("");
  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 300);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<NotificationComposerFormData>({
    resolver: zodResolver(notificationComposerSchema),
    mode: "onTouched",
    defaultValues: {
      title: "",
      actionUrl: "",
      message: "",
      tenantId: "",
      batchId: "",
      courseId: "",
      targetRoles: [],
      channels: availableChannels,
    },
  });

  const watchedTitle = useWatch({ control, name: "title", defaultValue: "" });
  const watchedActionUrl = useWatch({
    control,
    name: "actionUrl",
    defaultValue: "",
  });
  const watchedMessage = useWatch({
    control,
    name: "message",
    defaultValue: "",
  });
  const selectedTenantId = useWatch({
    control,
    name: "tenantId",
    defaultValue: "",
  });
  const selectedBatchId = useWatch({
    control,
    name: "batchId",
    defaultValue: "",
  });
  const selectedCourseId = useWatch({
    control,
    name: "courseId",
    defaultValue: "",
  });
  const selectedRoles = useWatch({
    control,
    name: "targetRoles",
    defaultValue: [],
  });
  const selectedChannels = useWatch({
    control,
    name: "channels",
    defaultValue: availableChannels,
  });

  // Keep selected channels aligned if tenant permissions change
  useEffect(() => {
    const filtered = selectedChannels.filter((ch) =>
      availableChannels.includes(ch),
    );
    if (filtered.length !== selectedChannels.length) {
      setValue(
        "channels",
        filtered.length > 0 ? filtered : availableChannels,
        { shouldValidate: true },
      );
    }
  }, [availableChannels, selectedChannels, setValue]);

  const tenantsQuery = useTenants(
    { start: 0, length: 100, sortCol: "tenantName", sortDir: "asc" },
    { enabled: isBroadcast },
  );

  const batchesQuery = useInfiniteBatches(
    {
      search: debouncedBatchSearch.trim() || undefined,
      isActive: true,
      sortCol: "batchName",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: !isBroadcast },
  );

  const coursesQuery = useInfiniteCourses(
    {
      search: debouncedCourseSearch.trim() || undefined,
      sortCol: "title",
      sortDir: "asc",
      isDropdown: true,
    },
    15,
    { enabled: !isBroadcast },
  );

  const tenantOptions = useMemo<DropdownOption[]>(() => {
    const items = tenantsQuery.data?.data?.items ?? [];
    return [
      { value: "", label: "All Tenants (Platform-wide)" },
      ...items.map((t) => ({
        value: String(t.id),
        label: t.tenantName,
      })),
    ];
  }, [tenantsQuery.data?.data?.items]);

  const batchOptions = useMemo<DropdownOption[]>(() => {
    const rawItems =
      batchesQuery.data?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const seen = new Set<string>();
    const options: DropdownOption[] = [
      { value: "", label: "All Batches / Not Filtered" },
    ];

    for (const item of rawItems) {
      const b = item as typeof item & { name?: string };
      const id = b.id;
      const label = b.name ?? b.batchName;
      if (id && label && !seen.has(id)) {
        seen.add(id);
        options.push({ value: id, label });
      }
    }

    return options;
  }, [batchesQuery.data?.pages]);

  const courseOptions = useMemo<DropdownOption[]>(() => {
    const rawItems =
      coursesQuery.data?.pages.flatMap((p) => p?.data?.items ?? []) ?? [];
    const seen = new Set<string>();
    const options: DropdownOption[] = [
      { value: "", label: "All Courses / Not Filtered" },
    ];

    for (const item of rawItems) {
      const c = item as typeof item & { id?: string; name?: string };
      const id = c.id ?? c.courseId;
      const label = c.name ?? c.title;
      if (id && label && !seen.has(id)) {
        seen.add(id);
        options.push({ value: id, label });
      }
    }

    return options;
  }, [coursesQuery.data?.pages]);

  const effectiveChannels = useMemo(
    () => selectedChannels.filter((ch) => availableChannels.includes(ch)),
    [selectedChannels, availableChannels],
  );

  const audienceSummary = useMemo(() => {
    const parts: string[] = [];
    if (selectedRoles.length > 0) {
      parts.push(
        selectedRoles.map((r) => ROLE_LABELS[r] ?? r).join(" & "),
      );
    } else {
      parts.push(isBroadcast ? "All active users" : "All students & mentors");
    }

    if (isBroadcast && selectedTenantId) {
      const tenantName = tenantOptions.find(
        (t) => t.value === selectedTenantId,
      )?.label;
      if (tenantName) parts.push(tenantName);
    }
    if (!isBroadcast && selectedBatchId) {
      parts.push(selectedBatchLabel || "Batch filtered");
    }
    if (!isBroadcast && selectedCourseId) {
      parts.push(selectedCourseLabel || "Course filtered");
    }

    return parts.join(" · ");
  }, [
    isBroadcast,
    selectedRoles,
    selectedTenantId,
    tenantOptions,
    selectedBatchId,
    selectedBatchLabel,
    selectedCourseId,
    selectedCourseLabel,
  ]);

  const toggleRole = (role: string) => {
    const next = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];
    setValue("targetRoles", next, { shouldValidate: true });
  };

  const toggleChannel = (channel: NotificationChannel) => {
    const next = effectiveChannels.includes(channel)
      ? effectiveChannels.filter((c) => c !== channel)
      : [...effectiveChannels, channel];
    setValue("channels", next, { shouldValidate: true });
  };

  const onFormSubmit = async (data: NotificationComposerFormData) => {
    const payload: SendNotificationRequestDto = {
      title: data.title.trim(),
      message: data.message.trim(),
      actionUrl: data.actionUrl.trim() || null,
      channels: data.channels.filter((ch) => availableChannels.includes(ch)),
      targetRoles: data.targetRoles.length > 0 ? data.targetRoles : null,
      tenantId: isBroadcast && data.tenantId ? Number(data.tenantId) : null,
      batchId: !isBroadcast && data.batchId ? data.batchId : null,
      courseId: !isBroadcast && data.courseId ? data.courseId : null,
    };

    await onSubmit(payload);

    reset({
      title: "",
      actionUrl: "",
      message: "",
      tenantId: "",
      batchId: "",
      courseId: "",
      targetRoles: [],
      channels: availableChannels,
    });
    setShowActionUrl(false);
    setSelectedBatchLabel("");
    setBatchSearch("");
    setSelectedCourseLabel("");
    setCourseSearch("");
  };

  const roleChoices = isBroadcast ? BROADCAST_ROLES : ANNOUNCEMENT_ROLES;
  const actionUrlVisible =
    showActionUrl ||
    Boolean(watchedActionUrl.trim()) ||
    Boolean(errors.actionUrl);

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} noValidate>
      {/* 1. Message Zone */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div className="flex-1 min-w-0">
            <Input
              label={
                <span className="flex items-center justify-between w-full">
                  <span>
                    Subject / Title <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] font-normal text-slate-400">
                    {watchedTitle.trim().length}/250
                  </span>
                </span>
              }
              maxLength={250}
              placeholder={
                isBroadcast
                  ? "e.g., Scheduled Platform Maintenance"
                  : "e.g., Holiday Notice or Class Update"
              }
              registration={register("title")}
              error={errors.title?.message}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="notification-message"
              className="block text-sm font-semibold text-slate-700"
            >
              Message <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">
              {watchedMessage.trim().length}/2000
            </span>
          </div>
          <textarea
            id="notification-message"
            rows={5}
            maxLength={2000}
            {...register("message")}
            placeholder="Write your announcement message..."
            className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all leading-relaxed ${
              errors.message
                ? "border-rose-400 bg-rose-50/50 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                : "border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 hover:border-slate-300"
            }`}
          />
          {errors.message?.message && (
            <p className="mt-1.5 text-xs font-medium text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.message.message}</span>
            </p>
          )}
        </div>

        {actionUrlVisible ? (
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <Input
                label="Action URL (Optional)"
                maxLength={500}
                leftIcon={<Link2 className="w-4 h-4 text-slate-400" />}
                placeholder="e.g., /courses or https://..."
                registration={register("actionUrl")}
                error={errors.actionUrl?.message}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setValue("actionUrl", "", { shouldValidate: true });
                setShowActionUrl(false);
              }}
              className="mt-7 p-2.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Remove action URL"
              title="Remove action link"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div>
            <button
              type="button"
              onClick={() => setShowActionUrl(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Add action link (optional)</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Audience Zone */}
      <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/40 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Audience
          </span>
          <span className="text-xs text-slate-500 truncate max-w-full">
            {audienceSummary}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className={isBroadcast ? "lg:col-span-6" : "lg:col-span-4"}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Roles
            </p>
            <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1 max-w-full">
              <button
                type="button"
                aria-pressed={selectedRoles.length === 0}
                onClick={() =>
                  setValue("targetRoles", [], { shouldValidate: true })
                }
                className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  selectedRoles.length === 0
                    ? "bg-indigo-600 text-white font-semibold shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium"
                }`}
              >
                Everyone
              </button>
              {roleChoices.map((role) => {
                const active = selectedRoles.includes(role);
                const label = ROLE_LABELS[role] ?? role;

                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleRole(role)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white font-semibold shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {isBroadcast ? (
            <div className="lg:col-span-6">
              <Dropdown
                label="Tenant"
                options={tenantOptions}
                value={selectedTenantId}
                onChange={(val) =>
                  setValue("tenantId", val, { shouldValidate: true })
                }
                placeholder="All Tenants (Platform-wide)"
                searchable
                isOptionsLoading={tenantsQuery.isLoading}
                fullWidth
                align="left"
              />
            </div>
          ) : (
            <>
              <div className="lg:col-span-4">
                <Dropdown
                  label="Batch"
                  options={batchOptions}
                  value={selectedBatchId}
                  selectedLabel={selectedBatchLabel}
                  onChange={(val) => {
                    setValue("batchId", val, { shouldValidate: true });
                    const matched = batchOptions.find((o) => o.value === val);
                    setSelectedBatchLabel(val ? (matched?.label ?? "") : "");
                  }}
                  placeholder="All Batches"
                  searchable
                  searchValue={batchSearch}
                  onSearchChange={setBatchSearch}
                  searchPlaceholder="Search batches..."
                  isOptionsLoading={batchesQuery.isLoading}
                  hasMore={Boolean(batchesQuery.hasNextPage)}
                  isLoadingMore={batchesQuery.isFetchingNextPage}
                  onLoadMore={() => {
                    if (
                      batchesQuery.hasNextPage &&
                      !batchesQuery.isFetchingNextPage
                    ) {
                      void batchesQuery.fetchNextPage();
                    }
                  }}
                  emptyMessage="No active batches found"
                  fullWidth
                  align="left"
                />
              </div>

              <div className="lg:col-span-4">
                <Dropdown
                  label="Course"
                  options={courseOptions}
                  value={selectedCourseId}
                  selectedLabel={selectedCourseLabel}
                  onChange={(val) => {
                    setValue("courseId", val, { shouldValidate: true });
                    const matched = courseOptions.find((o) => o.value === val);
                    setSelectedCourseLabel(val ? (matched?.label ?? "") : "");
                  }}
                  placeholder="All Courses"
                  searchable
                  searchValue={courseSearch}
                  onSearchChange={setCourseSearch}
                  searchPlaceholder="Search courses..."
                  isOptionsLoading={coursesQuery.isLoading}
                  hasMore={Boolean(coursesQuery.hasNextPage)}
                  isLoadingMore={coursesQuery.isFetchingNextPage}
                  onLoadMore={() => {
                    if (
                      coursesQuery.hasNextPage &&
                      !coursesQuery.isFetchingNextPage
                    ) {
                      void coursesQuery.fetchNextPage();
                    }
                  }}
                  emptyMessage="No courses found"
                  fullWidth
                  align="left"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. Footer Send Bar */}
      <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Via
            </span>
            <div
              className={`inline-flex flex-wrap items-center p-1 rounded-xl border gap-1 max-w-full transition-colors ${
                errors.channels
                  ? "bg-rose-50/70 border-rose-300"
                  : "bg-slate-100 border-slate-200/80"
              }`}
            >
              {availableChannels.map((channel) => {
                const active = effectiveChannels.includes(channel);
                const { label, Icon } = CHANNEL_META[channel];

                return (
                  <button
                    key={channel}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleChannel(channel)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white font-semibold shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium"
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        active ? "text-white" : "text-slate-400"
                      }`}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {errors.channels?.message && (
            <p className="mt-1.5 text-xs font-medium text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.channels.message}</span>
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          leftIcon={<Send className="w-4 h-4" />}
          className="w-full sm:w-auto shrink-0"
        >
          {isBroadcast ? "Send Broadcast" : "Send Announcement"}
        </Button>
      </div>
    </form>
  );
};

export default NotificationComposerForm;
