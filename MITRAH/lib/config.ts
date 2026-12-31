/**
 * Centralized application configuration.
 *
 * Environment variables are injected at build time:
 *   - In Docker, the pipeline generates .env.production from a per-environment
 *     JSON config file (.github/env-config/dev.json or qa.json).
 *     Next.js reads .env.production automatically during 'next build'
 *     and inlines all NEXT_PUBLIC_* variables into the client bundle.
 *   - For local development (npm run dev), falls back to the fallback URL.
 *
 * To add a new build-time variable:
 *   1. Add it to .github/env-config/dev.json and qa.json
 *   2. Use it in the frontend code via process.env.NEXT_PUBLIC_*
 *   3. (optional) Export it here for centralized access
 * No changes needed to the Dockerfile, docker-compose.yml, or pipeline.
 */

/** Local development fallback API base URL. */
const DEV_API_FALLBACK = "http://122.165.127.76:5051";

/**
 * Resolves the API base URL used by all HTTP clients.
 *
 * Resolution order:
 *   1. API_BASE_URL / NEXT_PUBLIC_API_URL - environment variables
 *   2. NEXT_PUBLIC_API_BASE_URL + /api/v1 - alternative pattern
 *   3. DEV_API_FALLBACK + /api/v1 - local development default
 *
 * NOTE: the env vars must be checked BEFORE being interpolated into a
 * template literal, because `${undefined}` produces the string
 * "undefined" which is truthy and would short-circuit the fallback chain.
 */
export const API_BASE_URL = process.env.API_BASE_URL
  ? `${process.env.API_BASE_URL}/api/v1`
  : process.env.NEXT_PUBLIC_API_URL
    ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1`
    : `${process.env.NEXT_PUBLIC_API_BASE_URL || DEV_API_FALLBACK}/api/v1`;

/** Origin URL of the backend server (without `/api/v1`) for static assets such as `/uploads/...`. */
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/i, "");
