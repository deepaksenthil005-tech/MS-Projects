"use client";

/**
 * Legacy OAuth callback page — kept for backward compatibility with any
 * existing deep-links or bookmarks.
 *
 * The new OAuth flow uses:
 *  - Google  → GSI one-tap in Socialauth.tsx (no redirect)
 *  - LinkedIn → /auth/callback/linkedin
 *
 * If someone lands here with a LinkedIn code, forward them to the new handler.
 */

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function Spinner() {
  return (
    <svg
      className="w-10 h-10 animate-spin text-indigo-500"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-20"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-80"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function OAuthCallbackRedirect() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    // Forward all query params to the LinkedIn callback handler
    const params = searchParams.toString();
    router.replace(`/auth/callback/linkedin${params ? `?${params}` : ""}`);
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 px-4">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200/70 bg-white/90 backdrop-blur p-8 shadow-xl shadow-indigo-900/10 text-center space-y-4">
        <div className="flex justify-center">
          <Spinner />
        </div>
        <p className="text-base font-semibold text-slate-800">Completing sign-in…</p>
        <p className="text-xs text-slate-500">Verifying your account. This only takes a moment.</p>
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950">
          <div className="flex flex-col items-center gap-3">
            <Spinner />
            <p className="text-sm text-white">Completing authentication...</p>
          </div>
        </div>
      }
    >
      <OAuthCallbackRedirect />
    </Suspense>
  );
}
