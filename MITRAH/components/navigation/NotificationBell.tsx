"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpenCheck,
  CalendarClock,
  Check,
  CheckCheck,
  FileText,
  Inbox,
  Megaphone,
  RefreshCw,
  RotateCcw,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useMyNotifications,
  useMyTenantNotificationAccess,
  useUnreadNotificationCount,
} from "@/hooks/useNotifications";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { showToast } from "@/utils/toast";
import type { NotificationResponseDto } from "@/types/notification";

interface NotificationBellProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  tenantSlug?: string | null;
  isSuperAdmin?: boolean;
  isTenantAdmin?: boolean;
  isMentor?: boolean;
}

const DROPDOWN_PAGE_SIZE = 7;
const DRAWER_PAGE_SIZE = 12;
const EMPTY_ITEMS: NotificationResponseDto[] = [];

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000),
  );
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatFullDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function isLongMessage(message: string): boolean {
  const trimmed = message.trim();
  return trimmed.length > 130 || trimmed.includes("\n");
}

function resolveNotificationTarget(
  item: NotificationResponseDto,
  context: {
    tenantSlug?: string | null;
    isSuperAdmin: boolean;
    isTenantAdmin: boolean;
    isMentor: boolean;
  },
): { url: string; external: boolean } | null {
  const eventCode = (item.eventCode || "").trim().toUpperCase();
  const refType = (item.referenceType || "").trim().toLowerCase();
  const refId = item.referenceId?.trim() || null;

  let rawPath: string | null = null;

  if (refType === "enrolment" || eventCode.startsWith("ENROLMENT_")) {
    if (eventCode === "ENROLMENT_REQUESTED") {
      rawPath = refId
        ? `/admin/enrollments?enrolmentId=${encodeURIComponent(refId)}`
        : "/admin/enrollments";
    } else if (eventCode === "ENROLMENT_REJECTED") {
      rawPath = "/courses";
    } else {
      rawPath = refId
        ? `/my-learning?enrolmentId=${encodeURIComponent(refId)}`
        : "/my-learning";
    }
  } else if (refType === "student" || eventCode.startsWith("STUDENT_")) {
    if (eventCode === "STUDENT_REGISTERED") {
      rawPath = refId
        ? `/admin/approve-students/${encodeURIComponent(refId)}`
        : "/admin/approve-students";
    } else if (eventCode === "STUDENT_APPROVED") {
      rawPath = "/dashboard";
    } else {
      rawPath = null;
    }
  } else if (refType === "material" || eventCode === "MATERIAL_UPLOADED") {
    rawPath = refId
      ? `/resources?materialId=${encodeURIComponent(refId)}`
      : "/resources";
  } else if (
    refType === "scheduledclass" ||
    eventCode.startsWith("CLASS_")
  ) {
    const basePath = context.isMentor
      ? "/mentor/schedule-classes"
      : context.isTenantAdmin
        ? "/admin/schedule-classes"
        : "/schedule-classes";
    rawPath = refId ? `${basePath}?classId=${encodeURIComponent(refId)}` : basePath;
  } else if (!refType && !refId && item.actionUrl?.trim()) {
    const trimmed = item.actionUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return { url: trimmed, external: true };
    }
    rawPath = trimmed;
  }

  if (!rawPath) return null;

  return {
    url: withTenantSlug(rawPath, context.isSuperAdmin ? null : context.tenantSlug),
    external: false,
  };
}

function getDateGroupLabel(isoDate: string): "Today" | "Yesterday" | "Earlier" {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Earlier";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) return "Today";
  if (date >= startOfYesterday) return "Yesterday";
  return "Earlier";
}

interface VisualMeta {
  Icon: React.ElementType;
  iconBg: string;
  badgeVariant:
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "neutral";
}

function getNotificationVisualMeta(
  eventCode: string,
  category: string,
): VisualMeta {
  const code = eventCode.toUpperCase();
  const cat = category.toLowerCase();

  if (code.includes("REJECTED") || code.includes("CANCELLED")) {
    return {
      Icon: code.includes("CLASS") ? CalendarClock : UserCheck,
      iconBg: "bg-rose-50 text-rose-600 border-rose-100",
      badgeVariant: "danger",
    };
  }
  if (code.includes("STUDENT_REGISTERED")) {
    return {
      Icon: UserPlus,
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
      badgeVariant: "primary",
    };
  }
  if (code.includes("STUDENT_APPROVED")) {
    return {
      Icon: UserCheck,
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      badgeVariant: "success",
    };
  }
  if (code.includes("ENROLMENT") || cat.includes("enrol")) {
    return {
      Icon: BookOpenCheck,
      iconBg: "bg-violet-50 text-violet-600 border-violet-100",
      badgeVariant: "secondary",
    };
  }
  if (
    code.includes("CLASS") ||
    cat.includes("class") ||
    cat.includes("sched")
  ) {
    return {
      Icon: CalendarClock,
      iconBg: "bg-amber-50 text-amber-600 border-amber-100",
      badgeVariant: "warning",
    };
  }
  if (code.includes("MATERIAL") || cat.includes("material")) {
    return {
      Icon: FileText,
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      badgeVariant: "success",
    };
  }
  if (
    code.includes("ANNOUNCEMENT") ||
    code.includes("BROADCAST") ||
    cat.includes("broadcast")
  ) {
    return {
      Icon: Megaphone,
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
      badgeVariant: "primary",
    };
  }

  return {
    Icon: Bell,
    iconBg: "bg-slate-100 text-slate-600 border-slate-200",
    badgeVariant: "neutral",
  };
}

const NotificationSkeletonList: React.FC<{ count?: number }> = ({
  count = 3,
}) => (
  <div className="space-y-2.5">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="p-3 rounded-2xl border border-slate-100 bg-slate-50/40 flex gap-3 animate-pulse"
      >
        <div className="w-9 h-9 rounded-xl bg-slate-200/80 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="h-3.5 w-36 rounded bg-slate-200/80" />
            <div className="h-2.5 w-10 rounded bg-slate-200/70" />
          </div>
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-2/3 rounded bg-slate-100" />
        </div>
      </div>
    ))}
  </div>
);

export const NotificationBell: React.FC<NotificationBellProps> = ({
  isOpen,
  onToggle,
  onClose,
  tenantSlug,
  isSuperAdmin = false,
  isTenantAdmin = false,
  isMentor = false,
}) => {
  const router = useRouter();
  const [dropdownFilter, setDropdownFilter] = useState<"all" | "unread">("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPage, setDrawerPage] = useState(1);
  const [drawerFilter, setDrawerFilter] = useState<"all" | "unread">("all");
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationResponseDto | null>(null);

  const unreadCountQuery = useUnreadNotificationCount();
  const unreadCount = unreadCountQuery.data?.data ?? 0;

  const myAccessQuery = useMyTenantNotificationAccess({
    enabled: isTenantAdmin,
  });
  const myAccess = myAccessQuery.data?.data;
  const canSendAnnouncement = Boolean(
    isTenantAdmin && myAccess?.isEnabled && myAccess?.canSendAnnouncements,
  );

  const handleOpenAnnouncements = () => {
    onClose();
    setDrawerOpen(false);
    router.push(withTenantSlug("/admin/notifications", tenantSlug));
  };

  const dropdownListQuery = useMyNotifications(
    {
      start: 0,
      length: DROPDOWN_PAGE_SIZE,
      unreadOnly: dropdownFilter === "unread",
    },
    { enabled: isOpen },
  );

  const drawerListQuery = useMyNotifications(
    {
      start: (drawerPage - 1) * DRAWER_PAGE_SIZE,
      length: DRAWER_PAGE_SIZE,
      unreadOnly: drawerFilter === "unread",
    },
    { enabled: drawerOpen },
  );

  const handleRefreshNotifications = () => {
    void unreadCountQuery.refetch();
    if (isOpen) {
      void dropdownListQuery.refetch();
    }
    if (drawerOpen) {
      void drawerListQuery.refetch();
    }
  };

  const isRefreshingDropdown =
    unreadCountQuery.isFetching || dropdownListQuery.isFetching;
  const isRefreshingDrawer =
    unreadCountQuery.isFetching || drawerListQuery.isFetching;

  const markAsReadMutation = useMarkNotificationAsRead({
    onError: (err) => {
      showToast.error(err.message || "Failed to mark notification as read.");
    },
  });

  const markAllMutation = useMarkAllNotificationsAsRead({
    onSuccess: (res) => {
      if ((res.data ?? 0) > 0) {
        showToast.success("All notifications marked as read.");
      }
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to mark all as read.");
    },
  });

  const handleMarkAllRead = () => {
    if (unreadCount === 0 || markAllMutation.isPending) return;
    if (drawerFilter === "unread" && drawerPage > 1) {
      setDrawerPage(1);
    }
    markAllMutation.mutate();
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedNotification(null);
  };

  useEffect(() => {
    if (!isOpen && !drawerOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (drawerOpen) {
          closeDrawer();
        } else if (isOpen) {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPaddingRight;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, drawerOpen, onClose]);

  const navigateToTarget = (target: { url: string; external: boolean }) => {
    onClose();
    closeDrawer();
    if (target.external) {
      window.open(target.url, "_blank", "noopener,noreferrer");
    } else {
      router.push(target.url);
    }
  };

  const getItemTarget = (item: NotificationResponseDto) =>
    resolveNotificationTarget(item, {
      tenantSlug,
      isSuperAdmin,
      isTenantAdmin,
      isMentor,
    });

  const handleOpenReader = (item: NotificationResponseDto) => {
    if (!item.isRead) {
      markAsReadMutation.mutate(item.recipientId);
    }
    onClose();
    setSelectedNotification({ ...item, isRead: true });
    setDrawerOpen(true);
  };

  const handleItemClick = (item: NotificationResponseDto, compact: boolean) => {
    if (!item.isRead) {
      if (
        !compact &&
        drawerFilter === "unread" &&
        drawerItems.length === 1 &&
        drawerPage > 1
      ) {
        setDrawerPage((prev) => Math.max(1, prev - 1));
      }
      markAsReadMutation.mutate(item.recipientId);
    }
    const target = getItemTarget(item);
    if (compact && target && !isLongMessage(item.message)) {
      navigateToTarget(target);
      return;
    }
    handleOpenReader(item);
  };

  const dropdownItems = dropdownListQuery.data?.data?.items ?? EMPTY_ITEMS;
  const drawerItems = drawerListQuery.data?.data?.items ?? EMPTY_ITEMS;
  const drawerTotalCount = drawerListQuery.data?.data?.totalCount ?? 0;
  const drawerTotalPages = Math.max(
    1,
    Math.ceil(drawerTotalCount / DRAWER_PAGE_SIZE),
  );

  const groupedDrawerItems = useMemo(() => {
    const groups: Record<
      "Today" | "Yesterday" | "Earlier",
      NotificationResponseDto[]
    > = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    for (const item of drawerItems) {
      groups[getDateGroupLabel(item.createdAt)].push(item);
    }
    return (["Today", "Yesterday", "Earlier"] as const)
      .map((label) => ({ label, items: groups[label] }))
      .filter((g) => g.items.length > 0);
  }, [drawerItems]);

  const handleMarkSingleRead = (
    e: React.MouseEvent,
    item: NotificationResponseDto,
    compact: boolean,
  ) => {
    e.stopPropagation();
    if (
      item.isRead ||
      (markAsReadMutation.isPending &&
        markAsReadMutation.variables === item.recipientId)
    ) {
      return;
    }
    if (
      !compact &&
      drawerFilter === "unread" &&
      drawerItems.length === 1 &&
      drawerPage > 1
    ) {
      setDrawerPage((prev) => Math.max(1, prev - 1));
    }
    markAsReadMutation.mutate(item.recipientId);
  };

  const renderCard = (item: NotificationResponseDto, compact = false) => {
    const { Icon, iconBg, badgeVariant } = getNotificationVisualMeta(
      item.eventCode,
      item.category,
    );
    const longText = isLongMessage(item.message);
    const target = getItemTarget(item);

    return (
      <div
        key={item.recipientId}
        role="button"
        tabIndex={0}
        onClick={() => handleItemClick(item, compact)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleItemClick(item, compact);
          }
        }}
        className={`group relative rounded-2xl border transition-all duration-150 cursor-pointer flex items-start gap-3 ${
          compact ? "p-3" : "p-4"
        } ${
          item.isRead
            ? "bg-white border-slate-200/70 hover:border-slate-300/80 hover:bg-slate-50/70"
            : "bg-indigo-50/45 border-indigo-200/80 hover:bg-indigo-50/80 shadow-2xs"
        }`}
      >
        {/* Unread indicator bar */}
        {!item.isRead && (
          <span
            className="absolute left-1.5 top-4 bottom-4 w-0.5 rounded-full bg-indigo-600"
            aria-hidden="true"
          />
        )}

        {/* Category icon */}
        <div
          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}
        >
          <Icon className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-xs sm:text-[13px] leading-snug ${
                item.isRead
                  ? "font-semibold text-slate-800"
                  : "font-bold text-slate-900"
              }`}
            >
              {item.title}
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
                {formatRelativeTime(item.createdAt)}
              </span>
              {!item.isRead && (
                <button
                  type="button"
                  title="Mark as read"
                  aria-label="Mark notification as read"
                  disabled={
                    markAsReadMutation.isPending &&
                    markAsReadMutation.variables === item.recipientId
                  }
                  onClick={(e) => handleMarkSingleRead(e, item, compact)}
                  className="w-5 h-5 rounded-md flex items-center justify-center text-indigo-600 bg-indigo-100/70 hover:bg-indigo-600 hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Check className="w-3 h-3 stroke-[2.5]" />
                </button>
              )}
            </div>
          </div>

          <p
            className={`text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line break-words ${
              compact ? "line-clamp-2" : "line-clamp-3"
            }`}
          >
            {item.message}
          </p>

          <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {item.category && (
                <Badge variant={badgeVariant} size="sm">
                  {item.category}
                </Badge>
              )}
              {item.senderName && (
                <span className="text-[11px] text-slate-400">
                  by{" "}
                  <span className="font-medium text-slate-500">
                    {item.senderName}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {longText && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenReader(item);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Read full
                </button>
              )}
              {target && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!item.isRead) {
                      markAsReadMutation.mutate(item.recipientId);
                    }
                    navigateToTarget(target);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-indigo-600 bg-indigo-50/80 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                >
                  View
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderReaderView = (item: NotificationResponseDto) => {
    const { Icon, iconBg, badgeVariant } = getNotificationVisualMeta(
      item.eventCode,
      item.category,
    );
    const target = getItemTarget(item);

    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${iconBg}`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              {item.category && (
                <Badge variant={badgeVariant} size="sm">
                  {item.category}
                </Badge>
              )}
              <span className="text-[11px] font-medium text-slate-400">
                {formatFullDateTime(item.createdAt)}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words">
              {item.title}
            </h3>
            {item.senderName && (
              <p className="text-xs text-slate-500">
                Sent by{" "}
                <span className="font-semibold text-slate-700">
                  {item.senderName}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-700 leading-7 whitespace-pre-line break-words">
            {item.message}
          </p>
        </div>

        {target && (
          <div className="border-t border-slate-100 pt-4 flex justify-end">
            <button
              type="button"
              onClick={() => navigateToTarget(target)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <span>Open Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const drawerContent = drawerOpen ? (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Notification Inbox"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-full sm:max-w-lg h-dvh bg-slate-50 shadow-2xl border-l border-slate-200/90 flex flex-col animate-in slide-in-from-right duration-200">
        {/* Sticky Drawer Header */}
        <div className="bg-white px-4 sm:px-6 pt-4 sm:pt-5 pb-4 border-b border-slate-200/80 shrink-0 space-y-3.5 sm:space-y-4">
          <div className="flex items-start justify-between gap-3">
            {selectedNotification ? (
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to inbox</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                      Notifications
                    </h2>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Updates on classes, enrolments, materials, and announcements
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={closeDrawer}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!selectedNotification && (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerFilter("all");
                    setDrawerPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    drawerFilter === "all"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerFilter("unread");
                    setDrawerPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    drawerFilter === "unread"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>

              <div className="flex items-center gap-2">
                {canSendAnnouncement && (
                  <button
                    type="button"
                    onClick={handleOpenAnnouncements}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    New Announcement
                  </button>
                )}

                <button
                  type="button"
                  disabled={unreadCount === 0 || markAllMutation.isPending}
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>

                <button
                  type="button"
                  onClick={handleRefreshNotifications}
                  disabled={isRefreshingDrawer}
                  aria-label="Refresh notifications"
                  title="Refresh notifications"
                  className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/60 disabled:opacity-60 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshingDrawer ? "animate-spin text-indigo-600" : ""}`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
          {selectedNotification ? (
            renderReaderView(selectedNotification)
          ) : drawerListQuery.isLoading ? (
            <NotificationSkeletonList count={5} />
          ) : drawerListQuery.isError ? (
            <div className="bg-white rounded-2xl border border-rose-200/80 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-700">
                {drawerListQuery.error?.message ||
                  "Could not load your notifications."}
              </p>
              <button
                type="button"
                onClick={() => drawerListQuery.refetch()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : drawerItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <Inbox className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-900">
                {drawerFilter === "unread"
                  ? "No unread notifications"
                  : "You're all caught up"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                New updates and announcements will appear here.
              </p>
            </div>
          ) : (
            groupedDrawerItems.map((group) => (
              <div key={group.label} className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  {group.label}
                </p>
                <div className="space-y-2.5">
                  {group.items.map((item) => renderCard(item, false))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {!selectedNotification && drawerTotalCount > 0 && (
          <div className="bg-white px-5 sm:px-6 py-3 border-t border-slate-200/80 shrink-0">
            <Pagination
              page={drawerPage}
              totalPages={drawerTotalPages}
              totalCount={drawerTotalCount}
              pageSize={DRAWER_PAGE_SIZE}
              isLoading={drawerListQuery.isFetching}
              onPageChange={setDrawerPage}
              itemLabel="notifications"
              alwaysShow
            />
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="relative">
        <button
          type="button"
          id="topbar-notifications-btn"
          onClick={onToggle}
          className={`w-10 h-10 relative flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
            isOpen
              ? "bg-indigo-50 text-indigo-600"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
          aria-label="Notifications"
          aria-expanded={isOpen}
        >
          <Bell className="w-4.5 h-4.5 stroke-[2]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-xs">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="fixed inset-x-3 top-[4.25rem] sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2.5 sm:w-[400px] max-h-[calc(100dvh-5.5rem)] flex flex-col rounded-2xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
            {/* Popover Header */}
            <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 bg-slate-50/60 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                      {unreadCount} unread
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={unreadCount === 0 || markAllMutation.isPending}
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:underline disabled:opacity-40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                  <button
                    type="button"
                    onClick={handleRefreshNotifications}
                    disabled={isRefreshingDropdown}
                    aria-label="Refresh notifications"
                    title="Refresh notifications"
                    className="w-7 h-7 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-200/70 disabled:opacity-60 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRefreshingDropdown ? "animate-spin text-indigo-600" : ""}`}
                    />
                  </button>
                </div>
              </div>

              <div className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-xl gap-0.5">
                <button
                  type="button"
                  onClick={() => setDropdownFilter("all")}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    dropdownFilter === "all"
                      ? "bg-white text-indigo-600 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setDropdownFilter("unread")}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    dropdownFilter === "unread"
                      ? "bg-white text-indigo-600 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>
            </div>

            {/* Popover List */}
            <div className="p-3 space-y-2 flex-1 min-h-0 max-h-[52dvh] sm:max-h-[360px] overflow-y-auto overscroll-contain bg-slate-50/30">
              {dropdownListQuery.isLoading ? (
                <NotificationSkeletonList count={3} />
              ) : dropdownListQuery.isError ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-xs text-rose-600 font-medium">
                    Could not load notifications.
                  </p>
                  <button
                    type="button"
                    onClick={() => dropdownListQuery.refetch()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Try again
                  </button>
                </div>
              ) : dropdownItems.length === 0 ? (
                <div className="py-8 text-center">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                    <Inbox className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {dropdownFilter === "unread"
                      ? "No unread notifications"
                      : "You're all caught up"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    New updates will appear here.
                  </p>
                </div>
              ) : (
                dropdownItems.map((item) => renderCard(item, true))
              )}
            </div>

            {/* Popover Footer */}
            <div className="px-3 py-2.5 border-t border-slate-100 bg-white shrink-0 flex items-center gap-2">
              {canSendAnnouncement && (
                <button
                  type="button"
                  onClick={handleOpenAnnouncements}
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Announce</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setSelectedNotification(null);
                  setDrawerPage(1);
                  setDrawerOpen(true);
                }}
                className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-indigo-600 hover:bg-indigo-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Open full inbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {drawerContent && typeof document !== "undefined"
        ? createPortal(drawerContent, document.body)
        : null}
    </>
  );
};

export default NotificationBell;
