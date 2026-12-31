"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AUTH_SESSION_CHANGE_EVENT,
  getAccessToken,
  isTokenExpired,
} from "@/lib/utils/cookies";
import { notificationKeys } from "@/hooks/useNotifications";
import {
  createNotificationHubConnection,
  safeStopHubConnection,
  setNotificationHubConnected,
} from "@/services/notifications/signalr";
import type { ApiResponse } from "@/types/api";
import type { NotificationResponseDto } from "@/types/notification";
import { showToast } from "@/utils/toast";

function subscribeToAuthSession(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_SESSION_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_SESSION_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getAuthTokenSnapshot(): string | null {
  const token = getAccessToken();
  if (!token || isTokenExpired(token)) {
    return null;
  }
  return token;
}

function getServerAuthTokenSnapshot(): string | null {
  return null;
}

export function useNotificationRealtime(): void {
  const queryClient = useQueryClient();
  const accessToken = useSyncExternalStore(
    subscribeToAuthSession,
    getAuthTokenSnapshot,
    getServerAuthTokenSnapshot,
  );

  useEffect(() => {
    if (!accessToken) {
      setNotificationHubConnected(false);
      return;
    }

    let cancelled = false;
    const connection = createNotificationHubConnection();

    connection.on(
      "ReceiveNotification",
      (notification: NotificationResponseDto) => {
        if (cancelled) return;
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.myRoot(),
        });
        if (notification?.title) {
          showToast.info(notification.title);
        }
      },
    );

    connection.on(
      "UnreadCountUpdated",
      (payload: { unreadCount?: number } | number) => {
        if (cancelled) return;
        const nextCount =
          typeof payload === "number" ? payload : payload?.unreadCount;
        if (typeof nextCount !== "number") return;

        const prev = queryClient.getQueryData<ApiResponse<number>>(
          notificationKeys.unreadCount(),
        );
        const prevCount = prev?.data;

        queryClient.setQueryData<ApiResponse<number>>(
          notificationKeys.unreadCount(),
          (existing) => ({
            success: existing?.success ?? true,
            statusCode: existing?.statusCode ?? 200,
            message:
              existing?.message ?? "Unread notification count updated.",
            errorCode: existing?.errorCode ?? null,
            data: nextCount,
          }),
        );

        if (prevCount !== nextCount) {
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.myRoot(),
          });
        }
      },
    );

    connection.onreconnecting(() => {
      setNotificationHubConnected(false);
    });

    connection.onreconnected(() => {
      if (cancelled) return;
      setNotificationHubConnected(true);
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.unreadCount(),
      });
      void queryClient.invalidateQueries({
        queryKey: notificationKeys.myRoot(),
      });
    });

    connection.onclose(() => {
      setNotificationHubConnected(false);
    });

    const startConnection = async () => {
      try {
        await connection.start();
        if (cancelled) {
          await safeStopHubConnection(connection);
          return;
        }
        setNotificationHubConnected(true);
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.unreadCount(),
        });
      } catch {
        setNotificationHubConnected(false);
        // Polling fallback in useUnreadNotificationCount handles transient/proxy blocks
      }
    };

    void startConnection();

    return () => {
      cancelled = true;
      void safeStopHubConnection(connection);
    };
  }, [accessToken, queryClient]);
}

export function NotificationRealtimeListener() {
  useNotificationRealtime();
  return null;
}
