"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { oauthService } from "@/services/auth/oauthService";
import { setAuthSession } from "@/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import { showToast } from "@/utils/toast";

type Status = "processing" | "success" | "pending" | "error";

/* ── Icons ── */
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

function CheckIcon() {
  return (
    <svg
      className="w-10 h-10 text-emerald-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function PendingIcon() {
  return (
    <svg
      className="w-10 h-10 text-amber-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      className="w-10 h-10 text-rose-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

/* ── Callback content ── */
function LinkedInCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [status, setStatus] = useState<Status>("processing");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const stateParam = searchParams.get("state");

    let tenantSlug: string | undefined;
    let tenantId: number | undefined;
    if (stateParam) {
      try {
        const parsedState = JSON.parse(atob(stateParam)) as {
          tenantSlug?: string;
          tenantId?: number;
        };
        if (parsedState.tenantSlug) tenantSlug = parsedState.tenantSlug;
        if (typeof parsedState.tenantId === "number") {
          tenantId = parsedState.tenantId;
        }
      } catch {
        // Ignore malformed OAuth state
      }
    }

    // Provider-side denial
    if (errorParam) {
      const desc =
        searchParams.get("error_description") ??
        "LinkedIn authentication was cancelled or denied.";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrorMessage(desc);
      setStatus("error");
      return;
    }

    if (!code) {
      setErrorMessage("No authorization code was returned by LinkedIn.");
      setStatus("error");
      return;
    }

    // Exchange the code via our social-login endpoint
    oauthService
      .socialLogin({
        provider: "LinkedIn",
        token: code,
        ...(tenantSlug ? { tenantSlug } : {}),
        ...(tenantId !== undefined ? { tenantId } : {}),
      })
      .then((response) => {
        const result = response.data;

        if (!result) {
          throw new Error(response.message || "Invalid response from authentication server.");
        }

        if (result.isNewUser) {
          // New user — save partial data for the registration form
          sessionStorage.setItem(
            "oauth_new_user",
            JSON.stringify({
              email: result.email,
              fullName: result.fullName,
              profileImage: result.profileImage,
              provider: result.provider,
              registrationToken: result.registrationToken,
              ...(tenantSlug ? { tenantSlug } : {}),
              ...(tenantId !== undefined ? { tenantId } : {}),
            }),
          );
          router.replace(withTenantSlug("/oauth-registration", tenantSlug));
          return;
        }

        // Existing user — log them in
        const auth = result.auth!;

        if (auth.loginApprovalStatus && auth.loginApprovalStatus !== "Approved") {
          setStatus("pending");
          setStatusMessage(
            `Your account is '${auth.loginApprovalStatus}'. An administrator must approve it before you can sign in.`,
          );
          return;
        }

        setAuthSession(auth);

        dispatch(
          setCredentials({
            user: {
              id: auth.userId,
              name: auth.fullName,
              email: auth.email,
              role: auth.role,
              tenantId: auth.tenantId,
              tenantSlug: auth.tenantSlug,
              mustChangePassword: Boolean(auth.mustChangePassword),
            },
            accessToken: auth.token,
          }),
        );

        setStatus("success");
        setStatusMessage("Signed in successfully.");
        showToast.success("Signed in with LinkedIn.");

        setTimeout(() => {
          const normalized = auth.role?.toLowerCase();
          const activeSlug = auth.tenantSlug ?? tenantSlug;
          if (auth.mustChangePassword) {
            const path =
              normalized === "superadmin" || normalized === "administrator"
                ? "/admin/change-password"
                : normalized === "mentor"
                  ? "/mentor/change-password"
                  : "/change-password";
            router.replace(withTenantSlug(path, activeSlug));
          } else if (normalized === "superadmin") {
            router.replace("/superadmin");
          } else if (normalized === "administrator") {
            router.replace(withTenantSlug("/admin", activeSlug));
          } else if (normalized === "mentor") {
            router.replace(withTenantSlug("/mentor", activeSlug));
          } else {
            router.replace(withTenantSlug("/dashboard", activeSlug));
          }
          router.refresh();
        }, 900);
      })
      .catch((err: unknown) => {
        let message = "LinkedIn authentication failed. Please try again.";
        if (err instanceof Error) {
          message = err.message;
        } else if (typeof err === "object" && err !== null && "response" in err) {
          const axiosErr = err as { response?: { data?: { message?: string } } };
          message = axiosErr.response?.data?.message ?? message;
        }
        setErrorMessage(message);
        setStatus("error");
      });
  }, [searchParams, router, dispatch]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 px-4">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200/70 bg-white/90 backdrop-blur p-8 shadow-xl shadow-indigo-900/10 text-center space-y-4">
        {status === "processing" && (
          <>
            <div className="flex justify-center">
              <Spinner />
            </div>
            <p className="text-base font-semibold text-slate-800">
              Completing LinkedIn sign-in…
            </p>
            <p className="text-xs text-slate-500">
              Verifying your account. This only takes a moment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="flex justify-center">
              <CheckIcon />
            </div>
            <p className="text-base font-semibold text-slate-800">{statusMessage}</p>
            <p className="text-xs text-slate-500">Redirecting you now…</p>
          </>
        )}

        {status === "pending" && (
          <>
            <div className="flex justify-center">
              <PendingIcon />
            </div>
            <p className="text-base font-semibold text-slate-800">Account Pending Approval</p>
            <p className="text-xs text-slate-500 leading-relaxed">{statusMessage}</p>
            <a
              href="/sign-in"
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
            >
              Back to Sign in
            </a>
          </>
        )}

        {status === "error" && (
          <>
            <div className="flex justify-center">
              <ErrorIcon />
            </div>
            <p className="text-base font-semibold text-slate-800">Authentication failed</p>
            <p className="text-xs text-slate-500 leading-relaxed">{errorMessage}</p>
            <a
              href="/sign-in"
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Sign in
            </a>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Page with Suspense ── */
export default function LinkedInCallbackPage() {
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
      <LinkedInCallbackContent />
    </Suspense>
  );
}
