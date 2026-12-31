"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { ApiError } from "@/services/api";
import { notificationService } from "@/services/notifications";
import { isNotificationHubConnected } from "@/services/notifications/signalr";
import { getAccessToken } from "@/lib/utils/cookies";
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

interface MarkReadRollbackContext {
  previousUnread?: ApiResponse<number>;
  previousLists: Array<
    [readonly unknown[], ApiResponse<NotificationsPagedResult> | undefined]
  >;
}

export type NotificationQueryOptions<TData> = Omit<
  UseQueryOptions<ApiResponse<TData>, ApiError, ApiResponse<TData>>,
  "queryKey" | "queryFn"
>;

export type NotificationMutationOptions<TData, TVariables> = UseMutationOptions<
  ApiResponse<TData>,
  ApiError,
  TVariables
>;

export const notificationKeys = {
  all: ["notifications"] as const,
  myRoot: () => [...notificationKeys.all, "my"] as const,
  my: (params?: GetMyNotificationsParams) =>
    [...notificationKeys.myRoot(), params ?? {}] as const,
  unreadCount: () => [...notificationKeys.all, "unreadCount"] as const,
  myAccess: () => [...notificationKeys.all, "myAccess"] as const,
  types: () => [...notificationKeys.all, "types"] as const,
  tenantsAccessRoot: () => [...notificationKeys.all, "tenantsAccess"] as const,
  tenantsAccess: (params?: GetAllTenantsAccessParams) =>
    [...notificationKeys.tenantsAccessRoot(), params ?? {}] as const,
  tenantAccess: (tenantId: number) =>
    [...notificationKeys.all, "tenantAccess", tenantId] as const,
  logsRoot: () => [...notificationKeys.all, "logs"] as const,
  logs: (params?: GetNotificationDeliveryLogsParams) =>
    [...notificationKeys.logsRoot(), params ?? {}] as const,
};

export function useUnreadNotificationCount(
  options?: NotificationQueryOptions<number>,
) {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => notificationService.getUnreadNotificationCount(),
    enabled:
      typeof window !== "undefined" &&
      Boolean(getAccessToken()) &&
      (options?.enabled ?? true),
    refetchInterval: () => (isNotificationHubConnected() ? false : 30_000),
    refetchOnWindowFocus: true,
    ...options,
  });
}

export function useMyNotifications(
  params?: GetMyNotificationsParams,
  options?: NotificationQueryOptions<NotificationsPagedResult>,
) {
  return useQuery({
    queryKey: notificationKeys.my(params),
    queryFn: () => notificationService.getMyNotifications(params),
    enabled:
      typeof window !== "undefined" &&
      Boolean(getAccessToken()) &&
      (options?.enabled ?? true),
    staleTime: 0,
    ...options,
  });
}

export function useMarkNotificationAsRead(
  options?: NotificationMutationOptions<boolean, string>,
) {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<boolean>,
    ApiError,
    string,
    MarkReadRollbackContext
  >({
    mutationFn: (recipientId: string) =>
      notificationService.markNotificationAsRead(recipientId),
    onMutate: async (recipientId) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.myRoot() });
      await queryClient.cancelQueries({
        queryKey: notificationKeys.unreadCount(),
      });

      const previousUnread = queryClient.getQueryData<ApiResponse<number>>(
        notificationKeys.unreadCount(),
      );
      const previousLists = queryClient.getQueriesData<
        ApiResponse<NotificationsPagedResult>
      >({
        queryKey: notificationKeys.myRoot(),
      });

      const readAt = new Date().toISOString();
      let decremented = false;

      for (const [queryKey, cached] of previousLists) {
        if (!cached?.data) continue;
        const params = queryKey[2] as GetMyNotificationsParams | undefined;
        const target = cached.data.items.find(
          (item) => item.recipientId === recipientId,
        );
        if (target && !target.isRead) {
          decremented = true;
        }

        if (params?.unreadOnly) {
          const nextItems = cached.data.items.filter(
            (item) => item.recipientId !== recipientId,
          );
          const removedCount = cached.data.items.length - nextItems.length;
          const nextTotal = Math.max(0, cached.data.totalCount - removedCount);
          const pageSize = cached.data.pageSize || 1;
          queryClient.setQueryData<ApiResponse<NotificationsPagedResult>>(
            queryKey,
            {
              ...cached,
              data: {
                ...cached.data,
                items: nextItems,
                totalCount: nextTotal,
                totalPages: Math.ceil(nextTotal / pageSize),
              },
            },
          );
        } else {
          queryClient.setQueryData<ApiResponse<NotificationsPagedResult>>(
            queryKey,
            {
              ...cached,
              data: {
                ...cached.data,
                items: cached.data.items.map((item) =>
                  item.recipientId === recipientId
                    ? { ...item, isRead: true, readAt: item.readAt ?? readAt }
                    : item,
                ),
              },
            },
          );
        }
      }

      if (previousUnread && (decremented || previousLists.length === 0)) {
        queryClient.setQueryData<ApiResponse<number>>(
          notificationKeys.unreadCount(),
          {
            ...previousUnread,
            data: Math.max(0, (previousUnread.data ?? 0) - 1),
          },
        );
      }

      return { previousUnread, previousLists };
    },
    onError: (error, variables, onMutateResult, context) => {
      if (onMutateResult?.previousUnread !== undefined) {
        queryClient.setQueryData(
          notificationKeys.unreadCount(),
          onMutateResult.previousUnread,
        );
      }
      if (onMutateResult?.previousLists) {
        for (const [queryKey, cached] of onMutateResult.previousLists) {
          queryClient.setQueryData(queryKey, cached);
        }
      }
      options?.onError?.(error, variables, undefined, context);
    },
    onSuccess: (data, variables, _onMutateResult, context) => {
      options?.onSuccess?.(data, variables, undefined, context);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.myRoot(),
      });
      if (!isNotificationHubConnected()) {
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.unreadCount(),
        });
      }
    },
  });
}

export function useMarkAllNotificationsAsRead(
  options?: NotificationMutationOptions<number, void>,
) {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<number>,
    ApiError,
    void,
    MarkReadRollbackContext
  >({
    mutationFn: () => notificationService.markAllNotificationsAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.myRoot() });
      await queryClient.cancelQueries({
        queryKey: notificationKeys.unreadCount(),
      });

      const previousUnread = queryClient.getQueryData<ApiResponse<number>>(
        notificationKeys.unreadCount(),
      );
      const previousLists = queryClient.getQueriesData<
        ApiResponse<NotificationsPagedResult>
      >({
        queryKey: notificationKeys.myRoot(),
      });

      const readAt = new Date().toISOString();

      for (const [queryKey, cached] of previousLists) {
        if (!cached?.data) continue;
        const params = queryKey[2] as GetMyNotificationsParams | undefined;

        if (params?.unreadOnly) {
          queryClient.setQueryData<ApiResponse<NotificationsPagedResult>>(
            queryKey,
            {
              ...cached,
              data: {
                ...cached.data,
                items: [],
                totalCount: 0,
                totalPages: 0,
              },
            },
          );
        } else {
          queryClient.setQueryData<ApiResponse<NotificationsPagedResult>>(
            queryKey,
            {
              ...cached,
              data: {
                ...cached.data,
                items: cached.data.items.map((item) =>
                  item.isRead
                    ? item
                    : { ...item, isRead: true, readAt: item.readAt ?? readAt },
                ),
              },
            },
          );
        }
      }

      if (previousUnread) {
        queryClient.setQueryData<ApiResponse<number>>(
          notificationKeys.unreadCount(),
          {
            ...previousUnread,
            data: 0,
          },
        );
      }

      return { previousUnread, previousLists };
    },
    onError: (error, variables, onMutateResult, context) => {
      if (onMutateResult?.previousUnread !== undefined) {
        queryClient.setQueryData(
          notificationKeys.unreadCount(),
          onMutateResult.previousUnread,
        );
      }
      if (onMutateResult?.previousLists) {
        for (const [queryKey, cached] of onMutateResult.previousLists) {
          queryClient.setQueryData(queryKey, cached);
        }
      }
      options?.onError?.(error, variables, undefined, context);
    },
    onSuccess: (data, variables, _onMutateResult, context) => {
      options?.onSuccess?.(data, variables, undefined, context);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.myRoot(),
      });
      if (!isNotificationHubConnected()) {
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.unreadCount(),
        });
      }
    },
  });
}

export function useMyTenantNotificationAccess(
  options?: NotificationQueryOptions<TenantNotificationAccessDto>,
) {
  return useQuery({
    queryKey: notificationKeys.myAccess(),
    queryFn: () => notificationService.getMyTenantNotificationAccess(),
    ...options,
  });
}

export function useNotificationTypes(
  options?: NotificationQueryOptions<NotificationTypeDto[]>,
) {
  return useQuery({
    queryKey: notificationKeys.types(),
    queryFn: () => notificationService.getNotificationTypes(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useAllTenantsNotificationAccess(
  params?: GetAllTenantsAccessParams,
  options?: NotificationQueryOptions<TenantNotificationAccessPagedResult>,
) {
  return useQuery({
    queryKey: notificationKeys.tenantsAccess(params),
    queryFn: () => notificationService.getAllTenantsNotificationAccess(params),
    ...options,
  });
}

export function useUpdateTenantNotificationAccess(
  options?: NotificationMutationOptions<
    TenantNotificationAccessDto,
    { tenantId: number; payload: UpdateTenantNotificationAccessRequestDto }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantId, payload }) =>
      notificationService.updateTenantNotificationAccess(tenantId, payload),
    ...options,
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.tenantsAccessRoot(),
      });
      queryClient.invalidateQueries({
        queryKey: notificationKeys.tenantAccess(variables.tenantId),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useSendPlatformBroadcast(
  options?: NotificationMutationOptions<number, SendNotificationRequestDto>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendNotificationRequestDto) =>
      notificationService.sendPlatformBroadcast(payload),
    ...options,
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.logsRoot() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.myRoot() });
      queryClient.invalidateQueries({
        queryKey: notificationKeys.unreadCount(),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useSendTenantAnnouncement(
  options?: NotificationMutationOptions<number, SendNotificationRequestDto>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendNotificationRequestDto) =>
      notificationService.sendTenantAnnouncement(payload),
    ...options,
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.logsRoot() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.myRoot() });
      queryClient.invalidateQueries({
        queryKey: notificationKeys.unreadCount(),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useNotificationDeliveryLogs(
  params?: GetNotificationDeliveryLogsParams,
  options?: NotificationQueryOptions<NotificationDeliveryLogsPagedResult>,
) {
  return useQuery({
    queryKey: notificationKeys.logs(params),
    queryFn: () => notificationService.getNotificationDeliveryLogs(params),
    ...options,
  });
}
