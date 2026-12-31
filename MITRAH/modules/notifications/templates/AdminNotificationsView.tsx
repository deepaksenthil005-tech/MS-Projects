"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Megaphone } from "lucide-react";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import AdminPageHeader from "@/modules/admin/components/shared/AdminPageHeader";
import {
  useMyTenantNotificationAccess,
  useSendTenantAnnouncement,
} from "@/hooks/useNotifications";
import { getUserData } from "@/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { sendNotificationRequestSchema } from "@/schemas/notification.schema";
import { useAppSelector } from "@/store/hooks";
import { showToast } from "@/utils/toast";
import type {
  NotificationChannel,
  SendNotificationRequestDto,
} from "@/types/notification";
import NotificationComposerForm from "../components/NotificationComposerForm";

export default function AdminNotificationsView() {
  const reduxTenantSlug = useAppSelector((state) => state.auth.user?.tenantSlug);
  const tenantSlug =
    reduxTenantSlug ??
    (typeof window !== "undefined" ? getUserData()?.tenantSlug : null) ??
    null;

  const accessQuery = useMyTenantNotificationAccess();
  const access = accessQuery.data?.data;

  const sendAnnouncementMutation = useSendTenantAnnouncement({
    onSuccess: (res) => {
      showToast.success(res.message || "Announcement queued successfully.");
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to send announcement.");
    },
  });

  const enabledChannels = useMemo<NotificationChannel[]>(() => {
    if (!access || !access.isEnabled) return [];
    const list: NotificationChannel[] = [];
    if (access.inAppEnabled) list.push("InApp");
    if (access.emailEnabled) list.push("Email");
    if (access.smsEnabled) list.push("Sms");
    if (access.whatsAppEnabled) list.push("WhatsApp");
    return list;
  }, [access]);

  const handleSend = async (payload: SendNotificationRequestDto) => {
    const parsed = sendNotificationRequestSchema.safeParse(payload);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Please fix the highlighted validation errors.";
      showToast.error(firstError);
      return;
    }

    const validChannels = parsed.data.channels?.filter((ch) =>
      enabledChannels.includes(ch),
    );
    if (!validChannels || validChannels.length === 0) {
      showToast.error("Select at least one enabled delivery channel.");
      return;
    }

    await sendAnnouncementMutation.mutateAsync({
      ...parsed.data,
      channels: validChannels,
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <AdminPageHeader
        icon={<Megaphone className="w-5 h-5" />}
        title="Announcements"
        description="Send targeted updates to students and mentors in your academy."
        refreshLabel="Refresh notification permissions"
        isFetching={accessQuery.isFetching}
        onRefresh={() => void accessQuery.refetch()}
        extraActions={
          <Link
            href={withTenantSlug("/admin", tenantSlug)}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        }
      />

      {accessQuery.isLoading ? (
        <Card className="overflow-hidden border border-slate-200/80 animate-pulse">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="h-10 w-full rounded-xl bg-slate-100" />
            <div className="h-32 w-full rounded-xl bg-slate-100" />
          </div>
          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/40 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="h-9 rounded-xl bg-slate-100" />
            <div className="h-9 rounded-xl bg-slate-100" />
            <div className="h-9 rounded-xl bg-slate-100" />
          </div>
          <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 flex justify-between">
            <div className="h-8 w-52 rounded-lg bg-slate-200/70" />
            <div className="h-9 w-36 rounded-xl bg-slate-200" />
          </div>
        </Card>
      ) : accessQuery.isError ? (
        <ErrorState
          title="Could not load notification permissions"
          description={accessQuery.error?.message}
          onRetry={() => accessQuery.refetch()}
        />
      ) : !access ? null : !access.isEnabled || !access.canSendAnnouncements ? (
        <EmptyState
          icon={<Lock className="w-7 h-7" />}
          title="Announcement access is not enabled"
          description="Ask your Platform Admin to enable notifications and grant announcement access for this academy."
        />
      ) : enabledChannels.length === 0 ? (
        <EmptyState
          icon={<Lock className="w-7 h-7" />}
          title="No delivery channels enabled"
          description="Notifications are enabled, but no delivery channels are currently turned on for this academy."
        />
      ) : (
        <Card className="overflow-hidden border border-slate-200/80">
          <NotificationComposerForm
            mode="announcement"
            allowedChannels={enabledChannels}
            isSubmitting={sendAnnouncementMutation.isPending}
            onSubmit={handleSend}
          />
        </Card>
      )}
    </div>
  );
}
