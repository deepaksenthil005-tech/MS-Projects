"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import SocialAuthButtons, { OrDivider } from "@/components/Socialauth";
import { TenantNotFoundCard } from "@/components/TenantBrandBanner";
import { usePublicTenant } from "@/hooks/useTenants";
import loginService from "@/services/auth/loginService";
import { setAuthSession } from "@/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import { showToast } from "@/utils/toast";
import { signInSchema, type SignInFormData } from "@/schemas/auth.schema";

const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg
      className="w-4.5 h-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
    <svg
      className="w-4.5 h-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );

const MailIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const LockIcon = () => (
  <svg
    className="w-4.5 h-4.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

export default function SignInForm({
  tenantSlug,
}: {
  tenantSlug?: string;
} = {}) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const {
    data: publicTenantRes,
    isLoading: isTenantLoading,
    error: tenantError,
    isFetched: isTenantFetched,
  } = usePublicTenant(tenantSlug);
  const resolvedTenant = publicTenantRes?.data;
  const isTenantNotFound = Boolean(
    tenantSlug &&
    !isTenantLoading &&
    (tenantError?.statusCode === 404 ||
      (isTenantFetched && !tenantError && !resolvedTenant)),
  );

  const isRegistrationPending = searchParams.get("registered") === "pending";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (data: SignInFormData) => {
    setIsLoading(true);
    setAuthError(null);

    try {
      const response = await loginService.login({
        email: data.email,
        password: data.password,
        ...(tenantSlug ? { tenantSlug } : {}),
        ...(resolvedTenant?.tenantId
          ? { tenantId: resolvedTenant.tenantId }
          : {}),
      });

      const result = response.data;

      if (!result || !result.token) {
        throw new Error(
          response.message || "Invalid login response from server.",
        );
      }

      // Check account approval status
      if (
        result.loginApprovalStatus &&
        result.loginApprovalStatus !== "Approved"
      ) {
        throw new Error(
          `Your account status is '${result.loginApprovalStatus}'. An administrator must approve your account before you can log in.`,
        );
      }

      const isSuperAdminRole = ["Superadmin", "SuperAdmin"].includes(
        result.role,
      );

      // Store the token and user session in cookie & localStorage
      setAuthSession(result);

      // Update Redux state (cookies/session handles expiration internally)
      dispatch(
        setCredentials({
          user: {
            id: result.userId,
            name: result.fullName,
            email: result.email,
            role: result.role,
            tenantId: result.tenantId,
            tenantSlug: result.tenantSlug,
            mustChangePassword: Boolean(result.mustChangePassword),
          },
          accessToken: result.token,
        }),
      );

      showToast.success(response.message || "Login successful.");
      reset();
      // Check for returnUrl
      let returnUrl: string | null = null;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        returnUrl = params.get("returnUrl");
      }

      const isAdminRole = isSuperAdminRole || result.role === "Administrator";
      const isMentorRole = result.role?.toLowerCase() === "mentor";

      const activeSlug = result.tenantSlug ?? tenantSlug;

      if (result.mustChangePassword) {
        const changePasswordPath = isAdminRole
          ? "/admin/change-password"
          : isMentorRole
            ? "/mentor/change-password"
            : "/change-password";
        router.push(withTenantSlug(changePasswordPath, activeSlug));
        router.refresh();
        return;
      }

      // Navigate based on the user's role or returnUrl
      if (isSuperAdminRole) {
        if (
          returnUrl &&
          (returnUrl.startsWith("/superadmin") ||
            returnUrl.startsWith("/admin/administrators"))
        ) {
          router.push(returnUrl);
        } else {
          router.push("/superadmin");
        }
      } else if (isAdminRole) {
        if (
          returnUrl &&
          (returnUrl.startsWith("/admin") ||
            (activeSlug && returnUrl.startsWith(`/${activeSlug}/admin`)))
        ) {
          router.push(withTenantSlug(returnUrl, activeSlug));
        } else {
          router.push(withTenantSlug("/admin", activeSlug));
        }
      } else if (isMentorRole) {
        if (
          returnUrl &&
          (returnUrl.startsWith("/mentor") ||
            (activeSlug && returnUrl.startsWith(`/${activeSlug}/mentor`)))
        ) {
          router.push(withTenantSlug(returnUrl, activeSlug));
        } else {
          router.push(withTenantSlug("/mentor", activeSlug));
        }
      } else {
        if (
          returnUrl &&
          !returnUrl.startsWith("/admin") &&
          !returnUrl.startsWith("/mentor") &&
          !returnUrl.startsWith("/sign-in") &&
          !returnUrl.startsWith("/register")
        ) {
          router.push(withTenantSlug(returnUrl, activeSlug));
        } else {
          router.push(withTenantSlug("/dashboard", activeSlug));
        }
      }

      router.refresh();
    } catch (error: unknown) {
      let message = "Unable to sign in. Please try again.";

      if (typeof error === "object" && error !== null && "response" in error) {
        const axiosError = error as {
          response?: {
            data?: {
              message?: string;
              title?: string;
            };
          };
        };

        message =
          axiosError.response?.data?.message ??
          axiosError.response?.data?.title ??
          message;
      } else if (error instanceof Error) {
        message = error.message;
        if (message === "Network Error") {
          message = "Unable to sign in. Please check your network connection.";
        }
      }

      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isTenantNotFound) {
    return <TenantNotFoundCard message={tenantError?.message} />;
  }

  return (
    <div className="animate-[fadeSlideIn_0.4s_ease_both]">
      {/* Header */}
      <div className="mb-5">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
            />
          </svg>
        </div>
        <p className="text-xs font-semibold tracking-widest uppercase text-indigo-600 mb-1">
          Welcome back
        </p>
        <h2 className="text-2xl font-extrabold text-slate-900 leading-tight tracking-tight mb-1">
          Sign in to{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            continue
          </span>
        </h2>
        <p className="text-slate-500 text-xs leading-relaxed">
          Enter your details to access your learning workspace.
        </p>
      </div>

      {/* OAuth registration pending banner */}
      {isRegistrationPending && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-800">
          <svg
            className="w-4 h-4 shrink-0 mt-0.5 text-amber-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p>
            Your account has been created and is{" "}
            <strong>awaiting administrator approval</strong>. You will be able
            to sign in once your account is approved.
          </p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Email address"
          type="email"
          id="signin-email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          leftIcon={<MailIcon />}
          error={errors.email?.message}
          registration={register("email")}
        />

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          id="signin-password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          leftIcon={<LockIcon />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <EyeIcon open={showPassword} />
            </button>
          }
          error={errors.password?.message}
          registration={register("password")}
        />

        {/* Forgot password (tenant portals only) */}
        {tenantSlug && (
          <div className="flex items-center justify-end">
            <Link
              href={withTenantSlug("/forgot-password", tenantSlug)}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        )}

        {/* Auth error */}
        {authError && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-sm text-rose-700">
            <svg
              className="w-4 h-4 shrink-0 text-rose-500"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {authError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          id="signin-submit-btn"
          rightIcon={
            !isLoading && (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            )
          }
        >
          Sign in to{" "}
          {resolvedTenant ? resolvedTenant.academyName : "Mitrah Career Labs"}
        </Button>
      </form>

      {tenantSlug && (
        <>
          <OrDivider />
          <SocialAuthButtons
            mode="signin"
            tenantSlug={tenantSlug}
            tenantId={resolvedTenant?.tenantId}
          />

          {/* Footer */}
          <p className="mt-4 text-center text-xs text-slate-500">
            New to{" "}
            {resolvedTenant ? resolvedTenant.academyName : "Mitrah Career Labs"}
            ?{" "}
            <Link
              href={`/${tenantSlug}/register`}
              className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              Create an account
            </Link>
          </p>
        </>
      )}

      {/* Security note */}
      <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800/80">
        <svg
          className="w-4 h-4 shrink-0 text-emerald-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
        Secure access protected by encrypted authentication
      </div>
    </div>
  );
}
