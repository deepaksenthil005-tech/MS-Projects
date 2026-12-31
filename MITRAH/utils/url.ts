/**
 * Ensures an external URL (e.g. a meeting link) has an explicit http/https
 * protocol so `<a href>` always opens externally instead of as a relative app route.
 */
export function normalizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}
