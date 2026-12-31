import type { PagedResult } from "./api";

export type NotificationChannel = "InApp" | "Email" | "Sms" | "WhatsApp";

export type NotificationDeliveryStatus =
  | "Pending"
  | "Sent"
  | "Failed"
  | "Skipped";

export const NOTIFICATION_CHANNELS: readonly NotificationChannel[] = [
  "InApp",
  "Email",
  "Sms",
  "WhatsApp",
] as const;

export interface NotificationTypeDto {
  notificationTypeId: number;
  code: string;
  displayName: string;
  category: string;
  description?: string | null;
  isSystemMandatory: boolean;
  isActive: boolean;
}

export interface TenantNotificationAccessDto {
  tenantId: number;
  tenantName: string;
  tenantSlug: string;
  isTenantActive: boolean;
  isEnabled: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsAppEnabled: boolean;
  canSendAnnouncements: boolean;
  updatedAt?: string | null;
  updatedByName?: string | null;
}

export interface UpdateTenantNotificationAccessRequestDto {
  isEnabled: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsAppEnabled: boolean;
  canSendAnnouncements: boolean;
}

export interface SendNotificationRequestDto {
  title: string;
  message: string;
  actionUrl?: string | null;
  tenantId?: number | null;
  targetRoles?: string[] | null;
  recipientUserIds?: string[] | null;
  batchId?: string | null;
  courseId?: string | null;
  channels?: NotificationChannel[] | null;
}

export interface NotificationResponseDto {
  recipientId: string;
  notificationId: string;
  tenantId?: number | null;
  eventCode: string;
  category: string;
  title: string;
  message: string;
  actionUrl?: string | null;
  referenceType?: string | null;
  referenceId?: string | null;
  senderName?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationDeliveryLogDto {
  recipientId: string;
  notificationId: string;
  tenantId?: number | null;
  tenantName?: string | null;
  eventCode: string;
  title: string;
  userId: string;
  recipientName: string;
  channel: string;
  destination?: string | null;
  deliveryStatus: string;
  isRead: boolean;
  sentAt?: string | null;
  errorMessage?: string | null;
  createdAt: string;
}

export interface GetMyNotificationsParams {
  start?: number;
  length?: number;
  unreadOnly?: boolean;
}

export interface GetAllTenantsAccessParams {
  start?: number;
  length?: number;
  search?: string;
}

export interface GetNotificationDeliveryLogsParams {
  start?: number;
  length?: number;
  tenantId?: number;
  channel?: string;
  status?: string;
  eventCode?: string;
}

export type NotificationsPagedResult = PagedResult<NotificationResponseDto>;
export type TenantNotificationAccessPagedResult =
  PagedResult<TenantNotificationAccessDto>;
export type NotificationDeliveryLogsPagedResult =
  PagedResult<NotificationDeliveryLogDto>;
