import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Public authentication routes (only accessible when logged out)
const PUBLIC_AUTH_ROUTES = [
  "/sign-in",
  "/register",
  "/forgot-password",
  "/reset-password",
  // OAuth callback pages — must stay public so unauthenticated redirect-backs are not blocked.
  "/oauth/callback",
  "/auth/callback",
  // OAuth registration completion page (new users filling in their profile after social login)
  "/oauth-registration",
];

// Admin routes prefix (ONLY accessible by Administrators)
const ADMIN_ROUTE_PREFIX = "/admin";
const SUPERADMIN_ROUTE_PREFIX = "/superadmin";
const MENTOR_ROUTE_PREFIX = "/mentor";

// Student private routes prefixes (ONLY accessible by Students / non-administrators)
const STUDENT_ROUTE_PREFIXES = [
  "/dashboard",
  "/courses",
  "/my-learning",
  "/schedule-classes",
  "/attendance",
  "/calendar",
  "/profile",
  "/resources",
  "/explore",
  "/change-password",
];

// Reserved first-level route segments that cannot be treated as tenant slugs
const RESERVED_SLUGS = new Set([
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
  "change-password",
  "terms",
  "privacy",
  "tenant-not-found",
  "oauth-registration",
  "oauth",
  "auth",
  "unauthorized",
  "batches",
  "enrolments",
  "students",
  "mentors",
  "locations",
  "schedule",
  "attendance",
  "calendar",
  "users",
  "settings",
]);

function isSlugAuthRoute(pathname: string): boolean {
  const match = pathname.match(/^\/([^/]+)\/(sign-in|register)$/);
  if (!match) return false;
  return !RESERVED_SLUGS.has(match[1].toLowerCase());
}

const SLUG_REWRITE_PREFIXES = [
  ADMIN_ROUTE_PREFIX,
  MENTOR_ROUTE_PREFIX,
  ...STUDENT_ROUTE_PREFIXES,
  "/forgot-password",
  "/reset-password",
  "/oauth-registration",
  "/terms",
  "/privacy",
];

function parseSlugPrefixedPath(
  pathname: string,
): { slug: string; restPath: string } | null {
  const match = pathname.match(/^\/([^/]+)(\/.*)$/);
  if (!match) return null;
  const [, slug, restPath] = match;
  if (RESERVED_SLUGS.has(slug.toLowerCase())) return null;
  const matchesKnownPrefix = SLUG_REWRITE_PREFIXES.some(
    (prefix) => restPath === prefix || restPath.startsWith(`${prefix}/`),
  );
  if (!matchesKnownPrefix) return null;
  return { slug, restPath };
}

function prefixWithSlug(path: string, slug?: string | null): string {
  if (!slug || path.startsWith("/superadmin")) return path;
  return `/${slug}${path.startsWith("/") ? path : `/${path}`}`;
}

interface DecodedJwt {
  sub?: string;
  email?: string;
  name?: string;
  role?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  exp?: number;
  [key: string]: unknown;
}

/**
 * Safely parse JWT payload in Next.js Middleware (Edge Runtime compatible)
 */
function parseJwt(token: string): DecodedJwt | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );

    return JSON.parse(jsonPayload) as DecodedJwt;
  } catch {
    return null;
  }
}

/**
 * Clears authentication cookies from a response when a session has expired
 */
function clearAuthCookies(response: NextResponse) {
  const cookieNames = [
    "auth_token",
    "access_token",
    "token",
    "user_role",
    "auth_user",
    "must_change_password",
    "tenant_slug",
    "refresh_token",
  ];
  cookieNames.forEach((name) => {
    response.cookies.delete(name);
  });
}

/**
 * Extracts authentication status and role from request cookies
 */
function getAuthContext(request: NextRequest): {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isMentor: boolean;
  mustChangePassword: boolean;
  tenantSlug: string | null;
  isExpired: boolean;
} {
  const token =
    request.cookies.get("auth_token")?.value ||
    request.cookies.get("access_token")?.value ||
    request.cookies.get("token")?.value;

  const rawRoleCookie = request.cookies.get("user_role")?.value;
  const rawAuthUserCookie = request.cookies.get("auth_user")?.value;
  const mustChangePasswordCookie =
    request.cookies.get("must_change_password")?.value === "true";
  const tenantSlugCookie = request.cookies.get("tenant_slug")?.value || null;

  if (!token) {
    return {
      isAuthenticated: false,
      isAdmin: false,
      isSuperAdmin: false,
      isMentor: false,
      mustChangePassword: false,
      tenantSlug: null,
      isExpired: false,
    };
  }

  const payload = parseJwt(token);

  // Check token expiration if exp claim is present
  if (payload?.exp && Date.now() >= payload.exp * 1000) {
    return {
      isAuthenticated: false,
      isAdmin: false,
      isSuperAdmin: false,
      isMentor: false,
      mustChangePassword: false,
      tenantSlug: null,
      isExpired: true,
    };
  }

  // Extract role from token claims, user_role cookie, or auth_user cookie
  let role: string | undefined = undefined;
  let mustChangePassword = mustChangePasswordCookie;
  let tenantSlug: string | null = tenantSlugCookie;

  if (payload) {
    role =
      (payload[
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
      ] as string) || (payload.role as string);
  }

  if (!role && rawRoleCookie) {
    role = rawRoleCookie;
  }

  if (rawAuthUserCookie) {
    try {
      const parsedUser = JSON.parse(decodeURIComponent(rawAuthUserCookie));
      if (!role) {
        role = parsedUser.role;
      }
      if (parsedUser.mustChangePassword === true) {
        mustChangePassword = true;
      }
      if (!tenantSlug && parsedUser.tenantSlug) {
        tenantSlug = parsedUser.tenantSlug;
      }
    } catch {
      // Ignore json parse error
    }
  }

  const normalizedRole = role?.toLowerCase();
  const isSuperAdmin = normalizedRole === "superadmin";
  const isMentor = normalizedRole === "mentor";
  const isAdmin =
    normalizedRole === "administrator" ||
    normalizedRole === "admin" ||
    isSuperAdmin;

  return {
    isAuthenticated: true,
    isAdmin,
    isSuperAdmin,
    isMentor,
    mustChangePassword,
    tenantSlug,
    isExpired: false,
  };
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Normalize legacy or alias URL paths
  if (pathname === "/signin" || pathname === "/login") {
    return NextResponse.redirect(new URL(`/sign-in${search}`, request.url));
  }
  if (pathname === "/signup") {
    return NextResponse.redirect(new URL(`/register${search}`, request.url));
  }

  const slugAliasMatch = pathname.match(/^\/([^/]+)\/(signin|login|signup)$/);
  if (slugAliasMatch && !RESERVED_SLUGS.has(slugAliasMatch[1].toLowerCase())) {
    const targetSuffix =
      slugAliasMatch[2] === "signup" ? "register" : "sign-in";
    return NextResponse.redirect(
      new URL(`/${slugAliasMatch[1]}/${targetSuffix}${search}`, request.url),
    );
  }

  const {
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    isMentor,
    mustChangePassword,
    tenantSlug: userTenantSlug,
    isExpired,
  } = getAuthContext(request);

  const defaultPortal = isSuperAdmin
    ? "/superadmin"
    : isAdmin
      ? "/admin"
      : isMentor
        ? "/mentor"
        : "/dashboard";

  const changePasswordRoute = isAdmin
    ? "/admin/change-password"
    : isMentor
      ? "/mentor/change-password"
      : "/change-password";

  const activeTenantSlug = isSuperAdmin ? null : userTenantSlug;

  // ---------------------------------------------------------------------------
  // Case 0: Slug-prefixed routes (/{slug}/admin/*, /{slug}/dashboard, etc.)
  // Native Next.js [slug] routes handle rendering; middleware enforces auth/role.
  // ---------------------------------------------------------------------------
  const slugPrefixed = parseSlugPrefixedPath(pathname);
  if (slugPrefixed) {
    const { slug, restPath } = slugPrefixed;
    if (restPath === "/terms" || restPath === "/privacy") {
      return NextResponse.next();
    }

    const isSlugPublicAuth =
      restPath === "/forgot-password" ||
      restPath.startsWith("/forgot-password/") ||
      restPath === "/reset-password" ||
      restPath.startsWith("/reset-password/") ||
      restPath === "/oauth-registration";

    if (isSlugPublicAuth) {
      if (restPath === "/oauth-registration") {
        return NextResponse.next();
      }
      if (isAuthenticated) {
        const target = mustChangePassword
          ? prefixWithSlug(changePasswordRoute, activeTenantSlug ?? slug)
          : prefixWithSlug(defaultPortal, activeTenantSlug ?? slug);
        return NextResponse.redirect(new URL(target, request.url));
      }
      return NextResponse.next();
    }

    if (!isAuthenticated) {
      const signInUrl = new URL(`/${slug}/sign-in`, request.url);
      const returnUrl = pathname + search;
      if (returnUrl && returnUrl !== "/") {
        signInUrl.searchParams.set("returnUrl", returnUrl);
      }
      const response = NextResponse.redirect(signInUrl);
      if (isExpired) clearAuthCookies(response);
      return response;
    }

    if (isSuperAdmin) {
      return NextResponse.rewrite(new URL("/tenant-not-found", request.url));
    }

    if (
      activeTenantSlug &&
      slug.toLowerCase() !== activeTenantSlug.toLowerCase()
    ) {
      return NextResponse.rewrite(new URL("/tenant-not-found", request.url));
    }

    if (mustChangePassword && restPath !== changePasswordRoute) {
      return NextResponse.redirect(
        new URL(prefixWithSlug(changePasswordRoute, slug), request.url),
      );
    }

    const isRestAdmin =
      restPath === ADMIN_ROUTE_PREFIX ||
      restPath.startsWith(`${ADMIN_ROUTE_PREFIX}/`);
    const isRestMentor =
      restPath === MENTOR_ROUTE_PREFIX ||
      restPath.startsWith(`${MENTOR_ROUTE_PREFIX}/`);
    const isRestStudent = STUDENT_ROUTE_PREFIXES.some(
      (prefix) => restPath === prefix || restPath.startsWith(`${prefix}/`),
    );

    if (
      (isRestAdmin &&
        (!isAdmin || restPath.startsWith("/admin/administrators"))) ||
      (isRestMentor && !isMentor) ||
      (isRestStudent && (isAdmin || isMentor))
    ) {
      return NextResponse.redirect(
        new URL(prefixWithSlug(defaultPortal, slug), request.url),
      );
    }

    return NextResponse.next();
  }

  const isPublicAuthRoute =
    PUBLIC_AUTH_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) || isSlugAuthRoute(pathname);

  const isSuperAdminRoute =
    pathname === SUPERADMIN_ROUTE_PREFIX ||
    pathname.startsWith(`${SUPERADMIN_ROUTE_PREFIX}/`);
  const isAdminRoute =
    pathname === ADMIN_ROUTE_PREFIX ||
    pathname.startsWith(`${ADMIN_ROUTE_PREFIX}/`) ||
    isSuperAdminRoute;
  const isMentorRoute =
    pathname === MENTOR_ROUTE_PREFIX ||
    pathname.startsWith(`${MENTOR_ROUTE_PREFIX}/`);

  const isStudentRoute = STUDENT_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // Keep tenant slug in URL for authenticated non-superadmin users
  if (
    isAuthenticated &&
    activeTenantSlug &&
    (isMentorRoute || isStudentRoute || (isAdminRoute && !isSuperAdminRoute))
  ) {
    return NextResponse.redirect(
      new URL(`/${activeTenantSlug}${pathname}${search}`, request.url),
    );
  }

  if (
    isAuthenticated &&
    mustChangePassword &&
    pathname !== changePasswordRoute &&
    !pathname.startsWith("/oauth/") &&
    !pathname.startsWith("/auth/callback/")
  ) {
    return NextResponse.redirect(
      new URL(
        prefixWithSlug(changePasswordRoute, activeTenantSlug),
        request.url,
      ),
    );
  }

  const isRootRoute = pathname === "/";

  // ---------------------------------------------------------------------------
  // Case 1: Root route ("/")
  // ---------------------------------------------------------------------------
  if (isRootRoute) {
    if (isAuthenticated) {
      const slugAuthMatch = pathname.match(/^\/([^/]+)\/(sign-in|register)$/);
      if (
        slugAuthMatch &&
        !RESERVED_SLUGS.has(slugAuthMatch[1].toLowerCase())
      ) {
        const requestedSlug = slugAuthMatch[1].toLowerCase();
        if (
          isSuperAdmin ||
          (activeTenantSlug && requestedSlug !== activeTenantSlug.toLowerCase())
        ) {
          return NextResponse.rewrite(
            new URL("/tenant-not-found", request.url),
          );
        }
      }

      return NextResponse.redirect(
        new URL(prefixWithSlug(defaultPortal, activeTenantSlug), request.url),
      );
    }
    const response = NextResponse.redirect(new URL("/sign-in", request.url));
    if (isExpired) clearAuthCookies(response);
    return response;
  }

  // ---------------------------------------------------------------------------
  // Case 2: Public Auth Routes (/sign-in, /register, /forgot-password, /reset-password)
  // If already authenticated, redirect to appropriate portal
  // ---------------------------------------------------------------------------
  if (isPublicAuthRoute) {
    // The OAuth callback pages must always be passthrough — they handle their own
    // post-auth redirect after exchanging the code for a JWT. Bouncing an
    // already-authenticated request here would break the back-button case.
    if (
      pathname === "/oauth/callback" ||
      pathname.startsWith("/oauth/callback/") ||
      pathname === "/auth/callback/linkedin" ||
      pathname === "/oauth-registration"
    ) {
      return NextResponse.next();
    }

    if (isAuthenticated) {
      const slugAuthMatch = pathname.match(/^\/([^/]+)\/(sign-in|register)$/);
      if (
        slugAuthMatch &&
        !RESERVED_SLUGS.has(slugAuthMatch[1].toLowerCase())
      ) {
        const requestedSlug = slugAuthMatch[1].toLowerCase();
        if (
          isSuperAdmin ||
          (activeTenantSlug && requestedSlug !== activeTenantSlug.toLowerCase())
        ) {
          return NextResponse.rewrite(
            new URL("/tenant-not-found", request.url),
          );
        }
      }

      return NextResponse.redirect(
        new URL(prefixWithSlug(defaultPortal, activeTenantSlug), request.url),
      );
    }
    return NextResponse.next();
  }

  // ---------------------------------------------------------------------------
  // Case 2b: Mentor Routes (/mentor, /mentor/*)
  // - Requires authentication and Mentor role
  // ---------------------------------------------------------------------------
  if (isMentorRoute) {
    if (!isAuthenticated) {
      const signInUrl = new URL("/sign-in", request.url);
      const returnUrl = pathname + search;
      if (returnUrl && returnUrl !== "/") {
        signInUrl.searchParams.set("returnUrl", returnUrl);
      }
      const response = NextResponse.redirect(signInUrl);
      if (isExpired) clearAuthCookies(response);
      return response;
    }

    if (!isMentor) {
      return NextResponse.redirect(new URL(defaultPortal, request.url));
    }

    if (mustChangePassword && pathname !== changePasswordRoute) {
      return NextResponse.redirect(
        new URL(prefixWithSlug(changePasswordRoute, activeTenantSlug), request.url),
      );
    }

    return NextResponse.next();
  }

  // ---------------------------------------------------------------------------
  // Case 3: Admin Routes (/admin, /admin/*)
  // - Requires authentication
  // - Students/non-admins CANNOT access admin routes
  // ---------------------------------------------------------------------------
  if (isAdminRoute) {
    if (!isAuthenticated) {
      const signInUrl = new URL("/sign-in", request.url);
      const returnUrl = pathname + search;
      if (returnUrl && returnUrl !== "/") {
        signInUrl.searchParams.set("returnUrl", returnUrl);
      }
      const response = NextResponse.redirect(signInUrl);
      if (isExpired) clearAuthCookies(response);
      return response;
    }

    if (!isAdmin) {
      // Non-admin attempting to access admin route -> redirect to default portal
      return NextResponse.redirect(new URL(defaultPortal, request.url));
    }

    // Superadmin can access superadmin dashboard and administrator management only.
    if (
      isSuperAdmin &&
      pathname !== "/superadmin" &&
      !pathname.startsWith("/superadmin/") &&
      !pathname.startsWith("/admin/administrators")
    ) {
      return NextResponse.redirect(new URL("/superadmin", request.url));
    }

    // Regular administrators cannot access superadmin-only routes.
    if (
      !isSuperAdmin &&
      (pathname.startsWith("/admin/administrators") ||
        pathname.startsWith("/superadmin"))
    ) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    if (mustChangePassword && pathname !== changePasswordRoute) {
      return NextResponse.redirect(
        new URL(prefixWithSlug(changePasswordRoute, activeTenantSlug), request.url),
      );
    }

    return NextResponse.next();
  }

  // ---------------------------------------------------------------------------
  // Case 4: Student Routes (/dashboard, /courses, /my-learning, /profile, /resources, etc.)
  // - Requires authentication
  // - Admins CANNOT access student routes
  // ---------------------------------------------------------------------------
  if (isStudentRoute) {
    if (!isAuthenticated) {
      const signInUrl = new URL("/sign-in", request.url);
      const returnUrl = pathname + search;
      if (returnUrl && returnUrl !== "/") {
        signInUrl.searchParams.set("returnUrl", returnUrl);
      }
      const response = NextResponse.redirect(signInUrl);
      if (isExpired) clearAuthCookies(response);
      return response;
    }

    if (isAdmin || isMentor) {
      // Admin/Mentor attempting to access student route -> redirect to their portal
      return NextResponse.redirect(new URL(defaultPortal, request.url));
    }

    if (mustChangePassword && pathname !== changePasswordRoute) {
      return NextResponse.redirect(
        new URL(prefixWithSlug(changePasswordRoute, activeTenantSlug), request.url),
      );
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export default middleware;

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (/api/*)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets with extensions (e.g. svg, png, jpg, jpeg, gif, webp, ico)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
