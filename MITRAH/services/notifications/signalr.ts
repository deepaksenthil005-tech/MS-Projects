import {
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";
import { API_ORIGIN } from "@/lib/config";
import { getAccessToken } from "@/lib/utils/cookies";

let hubConnected = false;

export function isNotificationHubConnected(): boolean {
  return hubConnected;
}

export function setNotificationHubConnected(connected: boolean): void {
  hubConnected = connected;
}

export function getNotificationHubUrl(): string {
  return `${API_ORIGIN}/hubs/notifications`;
}

export function createNotificationHubConnection(): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(getNotificationHubUrl(), {
      accessTokenFactory: () => getAccessToken() ?? "",
      withCredentials: true,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
    .configureLogging(LogLevel.Warning)
    .build();
}

export async function safeStopHubConnection(
  connection: HubConnection | null,
): Promise<void> {
  setNotificationHubConnected(false);
  if (!connection) return;
  if (connection.state === HubConnectionState.Disconnected) return;
  try {
    await connection.stop();
  } catch {
    // Ignore errors when stopping during teardown/navigation
  }
}
