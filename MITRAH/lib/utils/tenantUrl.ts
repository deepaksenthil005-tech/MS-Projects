const NON_TENANT_SEGMENTS = new Set([
  "api",
  "admin",
  "superadmin",
  "mentor",
  "sign-in",
  "signin",
  "login",
  "register",
  "signup",
  "forgot-password",
  "reset-password",
  "dashboard",
  "courses",
  "profile",
  "resources",
  "explore",
  "my-learning",
  "batches",
  "schedule-classes",
  "attendance",
  "calendar",
  "change-password",
  "terms",
  "privacy",
  "tenant-not-found",
  "oauth-registration",
  "oauth",
  "auth",
  "unauthorized",
]);

/**
 * Extracts a leading tenant slug from a pathname when the first segment is not
 * a reserved platform/portal segment.
 */
export function extractTenantSlug(
  pathname?: string | null,
): string | undefined {
  if (!pathname) return undefined;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return undefined;
  if (NON_TENANT_SEGMENTS.has(segments[0].toLowerCase())) {
    return undefined;
  }
  return segments[0];
}

/**
 * Prefixes an app path with `/{tenantSlug}` when a tenant slug is present
 * (except for Superadmin routes or paths already prefixed with that slug).
 */
export function withTenantSlug(
  path: string,
  tenantSlug?: string | null,
): string {
  const slug = tenantSlug?.trim();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (
    !slug ||
    normalizedPath === "/superadmin" ||
    normalizedPath.startsWith("/superadmin/") ||
    normalizedPath === `/${slug}` ||
    normalizedPath.startsWith(`/${slug}/`)
  ) {
    return normalizedPath;
  }

  return `/${slug}${normalizedPath}`;
}

/**
 * Strips a leading `/{tenantSlug}` prefix from a pathname so role/route checks
 * work identically for slug-prefixed and unprefixed paths.
 */
export function stripTenantSlug(
  pathname: string,
  tenantSlug?: string | null,
): string {
  const slug = tenantSlug?.trim();
  if (slug) {
    if (pathname === `/${slug}`) return "/";
    if (pathname.startsWith(`/${slug}/`)) {
      return pathname.slice(slug.length + 1) || "/";
    }
  }

  const portalMatch = pathname.match(
    /^\/[^/]+(\/(?:admin|mentor|dashboard|courses|my-learning|schedule-classes|attendance|calendar|profile|resources|explore|change-password|terms|privacy)(?:\/.*)?)$/,
  );
  if (portalMatch) {
    return portalMatch[1];
  }

  return pathname;
}
