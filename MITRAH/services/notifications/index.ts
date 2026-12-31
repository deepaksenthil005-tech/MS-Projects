import { api, ApiEndpoints } from "@/services/api";
import type { ApiResponse } from "@/types/api";
import type {
  GetAllTenantsAccessParams,
  GetMyNotificationsParams,
  GetNotificationDeliveryLogsParams,
  NotificationDeliveryLogsPagedResult,
  NotificationsPagedResult,
  NotificationTypeDto,
  SendNotificationRequestDto,
  TenantNotificationAccessDto,
  TenantNotificationAccessPagedResult,
  UpdateTenantNotificationAccessRequestDto,
} from "@/types/notification";

export function getNotificationTypes(): Promise<
  ApiResponse<NotificationTypeDto[]>
> {
  return api.get<NotificationTypeDto[]>(ApiEndpoints.Notification.getTypes.url);
}

export function getAllTenantsNotificationAccess(
  params?: GetAllTenantsAccessParams,
): Promise<ApiResponse<TenantNotificationAccessPagedResult>> {
  const url = ApiEndpoints.Notification.getAllTenantsAccess.withQuery({
    start: params?.start,
    length: params?.length,
    search: params?.search,
  });
  return api.get<TenantNotificationAccessPagedResult>(url);
}

export function getTenantNotificationAccess(
  tenantId: number,
): Promise<ApiResponse<TenantNotificationAccessDto>> {
  return api.get<TenantNotificationAccessDto>(
    ApiEndpoints.Notification.getTenantAccess(tenantId),
  );
}

export function updateTenantNotificationAccess(
  tenantId: number,
  payload: UpdateTenantNotificationAccessRequestDto,
): Promise<ApiResponse<TenantNotificationAccessDto>> {
  return api.put<TenantNotificationAccessDto>(
    ApiEndpoints.Notification.updateTenantAccess(tenantId),
    payload,
  );
}

export function getMyTenantNotificationAccess(): Promise<
  ApiResponse<TenantNotificationAccessDto>
> {
  return api.get<TenantNotificationAccessDto>(
    ApiEndpoints.Notification.getMyAccess.url,
  );
}

export function sendPlatformBroadcast(
  payload: SendNotificationRequestDto,
): Promise<ApiResponse<number>> {
  return api.post<number>(ApiEndpoints.Notification.sendBroadcast.url, payload);
}

export function sendTenantAnnouncement(
  payload: SendNotificationRequestDto,
): Promise<ApiResponse<number>> {
  return api.post<number>(
    ApiEndpoints.Notification.sendAnnouncement.url,
    payload,
  );
}

export function getNotificationDeliveryLogs(
  params?: GetNotificationDeliveryLogsParams,
): Promise<ApiResponse<NotificationDeliveryLogsPagedResult>> {
  const url = ApiEndpoints.Notification.getLogs.withQuery({
    start: params?.start,
    length: params?.length,
    tenantId: params?.tenantId,
    channel: params?.channel,
    status: params?.status,
    eventCode: params?.eventCode,
  });
  return api.get<NotificationDeliveryLogsPagedResult>(url);
}

export function getMyNotifications(
  params?: GetMyNotificationsParams,
): Promise<ApiResponse<NotificationsPagedResult>> {
  const url = ApiEndpoints.Notification.getMy.withQuery({
    start: params?.start,
    length: params?.length,
    unreadOnly: params?.unreadOnly,
  });
  return api.get<NotificationsPagedResult>(url);
}

export function getUnreadNotificationCount(): Promise<ApiResponse<number>> {
  return api.get<number>(ApiEndpoints.Notification.getUnreadCount.url);
}

export function markNotificationAsRead(
  recipientId: string,
): Promise<ApiResponse<boolean>> {
  return api.put<boolean>(ApiEndpoints.Notification.markAsRead(recipientId));
}

export function markAllNotificationsAsRead(): Promise<ApiResponse<number>> {
  return api.put<number>(ApiEndpoints.Notification.markAllAsRead.url);
}

export const notificationService = {
  getNotificationTypes,
  getAllTenantsNotificationAccess,
  getTenantNotificationAccess,
  updateTenantNotificationAccess,
  getMyTenantNotificationAccess,
  sendPlatformBroadcast,
  sendTenantAnnouncement,
  getNotificationDeliveryLogs,
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};

export default notificationService;
