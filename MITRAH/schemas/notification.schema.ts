import { z } from "zod";
import { NOTIFICATION_CHANNELS } from "@/types/notification";

export const notificationChannelSchema = z.enum(NOTIFICATION_CHANNELS);

export function isValidActionUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const notificationComposerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Notification title is required.")
    .min(3, "Title must be at least 3 characters.")
    .max(250, "Title cannot exceed 250 characters."),

  actionUrl: z
    .string()
    .trim()
    .max(500, "Action URL cannot exceed 500 characters.")
    .refine(
      isValidActionUrl,
      "Action URL must start with '/' (e.g. /courses) or be a valid http(s) URL.",
    ),

  message: z
    .string()
    .trim()
    .min(1, "Notification message is required.")
    .min(5, "Message must be at least 5 characters.")
    .max(2000, "Message cannot exceed 2000 characters."),

  tenantId: z.string(),
  batchId: z.string(),
  courseId: z.string(),
  targetRoles: z.array(z.string()),
  channels: z
    .array(notificationChannelSchema)
    .min(1, "Select at least one delivery channel."),
});

export type NotificationComposerFormData = z.infer<
  typeof notificationComposerSchema
>;

export const sendNotificationRequestSchema = z.object({
  title: notificationComposerSchema.shape.title,
  message: notificationComposerSchema.shape.message,
  actionUrl: z
    .string()
    .trim()
    .max(500, "Action URL cannot exceed 500 characters.")
    .refine(
      isValidActionUrl,
      "Action URL must start with '/' (e.g. /courses) or be a valid http(s) URL.",
    )
    .nullable()
    .optional(),
  tenantId: z.number().int().positive().nullable().optional(),
  targetRoles: z.array(z.string().min(1)).nullable().optional(),
  recipientUserIds: z.array(z.string().uuid()).nullable().optional(),
  batchId: z.string().uuid().nullable().optional(),
  courseId: z.string().uuid().nullable().optional(),
  channels: z
    .array(notificationChannelSchema)
    .min(1, "Select at least one delivery channel.")
    .nullable()
    .optional(),
});
