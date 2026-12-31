"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { oauthService } from "@/services/auth/oauthService";
import type { OAuthClientConfig } from "@/services/auth/oauthService";
import { setAuthSession } from "@/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import { showToast } from "@/utils/toast";

interface SocialAuthButtonsProps {
  mode: "signin" | "signup";
  tenantSlug?: string;
  tenantId?: number;
}

/* ── Google GSI types ── */
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (
            momentListener?: (notification: {
              isNotDisplayed: () => boolean;
              isSkippedMoment: () => boolean;
            }) => void,
          ) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>,
          ) => void;
          disableAutoSelect: () => void;
        };
        oauth2: {
          initCodeClient: (config: {
            client_id: string;
            scope: string;
            ux_mode?: "popup" | "redirect";
            callback: (response: { code?: string; error?: string }) => void;
            error_callback?: (error: unknown) => void;
          }) => {
            requestCode: () => void;
          };
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token: string;
              error?: string;
            }) => void;
            error_callback?: (error: unknown) => void;
          }) => {
            requestAccessToken: (
              overrideConfig?: Record<string, unknown>,
            ) => void;
          };
        };
      };
    };
  }
}

/* ── Brand icons ── */
const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0012 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.1a6.6 6.6 0 010-4.2V7.06H2.18a11 11 0 000 9.88l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 002.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
    />
  </svg>
);

const LinkedInIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="3" fill="#0A66C2" />
    <path
      fill="#fff"
      d="M7.75 9.5H5.25v9h2.5v-9zM6.5 8.4a1.45 1.45 0 110-2.9 1.45 1.45 0 010 2.9zM19 18.5h-2.5v-4.4c0-1.05-.02-2.4-1.46-2.4-1.47 0-1.7 1.15-1.7 2.33v4.47H10.9v-9h2.4v1.23h.03c.33-.63 1.15-1.3 2.37-1.3 2.54 0 3.3 1.67 3.3 3.84v5.23z"
    />
  </svg>
);

const SpinnerIcon = () => (
  <svg
    className="w-5 h-5 shrink-0 animate-spin"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
);

/* ── Shared button classes ── */
const baseBtnCls =
  "flex items-center justify-center gap-2.5 h-11 rounded-xl border text-sm font-semibold " +
  "shadow-sm transition-all duration-150 focus:outline-none " +
  "focus-visible:ring-4 focus-visible:ring-indigo-500/20 cursor-pointer " +
  "disabled:opacity-60 disabled:cursor-not-allowed";

const idleBtnCls =
  "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:shadow";

const loadingBtnCls = "border-slate-200 bg-slate-50 text-slate-500";

/* ── OrDivider ── */
export function OrDivider({
  text = "or continue with",
  className = "my-5",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`} role="separator">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200" />
      <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
        {text}
      </span>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200" />
    </div>
  );
}

/* ── Load GSI script once ── */
function loadGoogleScript(): Promise<void> {
  return new Promise((resolve) => {
    if (document.getElementById("google-gsi-script")) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}

/* ── Main component ── */
export default function SocialAuthButtons({
  mode,
  tenantSlug,
  tenantId,
}: SocialAuthButtonsProps) {
  const [loadingProvider, setLoadingProvider] = useState<
    "google" | "linkedin" | null
  >(null);
  const [clientConfig, setClientConfig] = useState<OAuthClientConfig | null>(
    null,
  );
  const router = useRouter();
  const dispatch = useAppDispatch();

  const verb = mode === "signin" ? "Sign in" : "Sign up";

  useEffect(() => {
    const handlePageShow = () => {
      setLoadingProvider(null);
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setLoadingProvider(null);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  /* Fetch client config lazily on demand, cached in component state */
  const ensureClientConfig = async (): Promise<OAuthClientConfig | null> => {
    if (clientConfig) return clientConfig;
    try {
      const res = await oauthService.getClientConfig();
      if (res.data) {
        setClientConfig(res.data);
        return res.data;
      }
      return null;
    } catch {
      return null;
    }
  };

  /* ── Handle successful social-login response ── */
  const handleSocialLoginResponse = useCallback(
    (
      result: Awaited<ReturnType<typeof oauthService.socialLogin>>["data"],
      responseMessage: string,
    ) => {
      if (!result) return;

      if (result.isNewUser) {
        // New user — persist partial info and redirect to registration completion page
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
        setLoadingProvider(null);
        showToast.info(
          "Almost there! Please complete your profile to continue.",
        );
        router.push(withTenantSlug("/oauth-registration", tenantSlug));
        return;
      }

      // Existing user — log them in
      const auth = result.auth!;

      if (auth.loginApprovalStatus && auth.loginApprovalStatus !== "Approved") {
        setLoadingProvider(null);
        showToast.error(
          `Your account status is '${auth.loginApprovalStatus}'. An administrator must approve your account before you can log in.`,
        );
        return;
      }

      setAuthSession({
        ...auth,
        profileImage: result.profileImage || "",
        avatarUrl: result.profileImage || "",
      });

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
            avatarUrl: result.profileImage || "",
          },
          accessToken: auth.token,
        }),
      );

      showToast.success(responseMessage || "Signed in successfully.");

      const isSuperAdminRole = ["Superadmin", "SuperAdmin"].includes(auth.role);
      const isAdminRole = isSuperAdminRole || auth.role === "Administrator";
      const isMentorRole = auth.role?.toLowerCase() === "mentor";
      const activeSlug = auth.tenantSlug ?? tenantSlug;
      const targetPath = auth.mustChangePassword
        ? isAdminRole
          ? "/admin/change-password"
          : isMentorRole
            ? "/mentor/change-password"
            : "/change-password"
        : isSuperAdminRole
          ? "/superadmin"
          : auth.role === "Administrator"
            ? "/admin"
            : isMentorRole
              ? "/mentor"
              : "/dashboard";
      window.location.href = withTenantSlug(targetPath, activeSlug);
    },
    [dispatch, router, tenantId, tenantSlug],
  );

  /* ── Google ── */
  const handleGoogle = async () => {
    if (loadingProvider) return;
    setLoadingProvider("google");

    const config = await ensureClientConfig();
    if (!config?.google?.clientId) {
      setLoadingProvider(null);
      showToast.error(
        "Google sign-in is not configured. Please try again later.",
      );
      return;
    }

    try {
      await loadGoogleScript();

      await new Promise<void>((resolve, reject) => {
        let attempts = 0;
        const check = setInterval(() => {
          if (window.google?.accounts?.id) {
            clearInterval(check);
            resolve();
          } else if (++attempts > 30) {
            clearInterval(check);
            reject(new Error("Google Sign-In failed to initialise."));
          }
        }, 100);
      });

      // Always initialize the ID token flow (credential = ID token JWT)
      window.google!.accounts.id.initialize({
        client_id: config.google.clientId,
        callback: async (response) => {
          try {
            const res = await oauthService.socialLogin({
              provider: "Google",
              token: response.credential,
              ...(tenantSlug ? { tenantSlug } : {}),
              ...(tenantId !== undefined ? { tenantId } : {}),
            });
            handleSocialLoginResponse(res.data, res.message);
          } catch (err: unknown) {
            const message =
              err instanceof Error
                ? err.message
                : "Google authentication failed.";
            showToast.error(message);
            setLoadingProvider(null);
          }
        },
        cancel_on_tap_outside: true,
      });

      // Render hidden standard button to trigger popup with ID token
      const hiddenContainerId = "google-signin-btn-hidden";
      let container = document.getElementById(hiddenContainerId);
      if (!container) {
        container = document.createElement("div");
        container.id = hiddenContainerId;
        container.style.position = "fixed";
        container.style.top = "-9999px";
        container.style.left = "-9999px";
        container.style.opacity = "0";
        document.body.appendChild(container);
      }
      container.innerHTML = "";

      window.google!.accounts.id.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
      });

      // Simulate click on rendered button to open Google's account chooser modal
      setTimeout(() => {
        const btn = container?.querySelector(
          'div[role="button"]',
        ) as HTMLElement | null;
        if (btn) {
          btn.click();
        } else {
          // If click couldn't be simulated, prompt One Tap
          window.google!.accounts.id.prompt((notification) => {
            if (
              notification.isNotDisplayed() ||
              notification.isSkippedMoment()
            ) {
              setLoadingProvider(null);
              showToast.error("Google sign-in was blocked. Please try again.");
            }
          });
        }
      }, 50);

      // Reset loading state if user cancels or closes popup without finishing
      const onWindowFocus = () => {
        setTimeout(() => {
          setLoadingProvider((prev) => (prev === "google" ? null : prev));
        }, 1500);
        window.removeEventListener("focus", onWindowFocus);
      };
      window.addEventListener("focus", onWindowFocus);
    } catch (err: unknown) {
      setLoadingProvider(null);
      const message =
        err instanceof Error
          ? err.message
          : "Unable to connect to Google. Please try again.";
      showToast.error(message);
    }
  };

  /* ── LinkedIn ── */
  const handleLinkedIn = async () => {
    if (loadingProvider) return;
    setLoadingProvider("linkedin");

    const config = await ensureClientConfig();
    if (!config?.linkedIn?.clientId) {
      setLoadingProvider(null);
      showToast.error(
        "LinkedIn sign-in is not configured. Please try again later.",
      );
      return;
    }

    const { clientId, redirectUri } = config.linkedIn;
    const scope = "openid profile email";
    const state = btoa(
      JSON.stringify({
        provider: "linkedin",
        mode,
        ...(tenantSlug ? { tenantSlug } : {}),
        ...(tenantId !== undefined ? { tenantId } : {}),
      }),
    );

    const authUrl =
      `https://www.linkedin.com/oauth/v2/authorization` +
      `?response_type=code` +
      `&client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&scope=${encodeURIComponent(scope)}` +
      `&state=${encodeURIComponent(state)}`;

    // Full-page redirect — callback page will handle the code exchange
    window.location.href = authUrl;
    // Keep spinner until navigation completes
  };

  const isGoogleLoading = loadingProvider === "google";
  const isLinkedInLoading = loadingProvider === "linkedin";
  const anyLoading = loadingProvider !== null;

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Google */}
      <button
        type="button"
        onClick={handleGoogle}
        disabled={anyLoading}
        aria-label={`${verb} with Google`}
        aria-busy={isGoogleLoading}
        className={`${baseBtnCls} ${isGoogleLoading ? loadingBtnCls : idleBtnCls}`}
      >
        {isGoogleLoading ? <SpinnerIcon /> : <GoogleIcon />}
        <span>{isGoogleLoading ? "Connecting…" : "Google"}</span>
      </button>

      {/* LinkedIn */}
      <button
        type="button"
        onClick={handleLinkedIn}
        disabled={anyLoading}
        aria-label={`${verb} with LinkedIn`}
        aria-busy={isLinkedInLoading}
        className={`${baseBtnCls} ${isLinkedInLoading ? loadingBtnCls : idleBtnCls}`}
      >
        {isLinkedInLoading ? <SpinnerIcon /> : <LinkedInIcon />}
        <span>{isLinkedInLoading ? "Redirecting…" : "LinkedIn"}</span>
      </button>
    </div>
  );
}
