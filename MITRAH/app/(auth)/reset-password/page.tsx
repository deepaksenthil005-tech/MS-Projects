"use client";

import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { getFallbackTenantSlug } from "@/lib/utils/cookies";
import { extractTenantSlug, withTenantSlug } from "@/lib/utils/tenantUrl";
import { resetPasswordService } from "@/services/auth";
import { showToast } from "@/utils/toast";
import { ApiError } from "@/services/api";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/schemas/auth.schema";

type TokenValidationState = "checking" | "valid" | "invalid";

/* ── Icons ── */
const LockIcon = () => (
  <svg
    className="h-4.5 w-4.5"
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

const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg
      className="h-4.5 w-4.5"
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
      className="h-4.5 w-4.5"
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

/* ── Password strength meter ── */
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase letter", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Special char", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const barColor = [
    "",
    "bg-rose-400",
    "bg-amber-400",
    "bg-emerald-400",
    "bg-emerald-500",
  ][score];
  const labelColor = [
    "",
    "text-rose-500",
    "text-amber-500",
    "text-emerald-500",
    "text-emerald-600",
  ][score];
  const label = ["", "Weak", "Fair", "Good", "Strong"][score];

  if (!password) return null;

  return (
    <div className="mt-2 rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= score ? barColor : "bg-slate-200"}`}
            />
          ))}
        </div>
        {score > 0 && (
          <span
            className={`text-[11px] font-bold w-10 text-right ${labelColor}`}
          >
            {label}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1.5 text-[11px] ${c.pass ? "text-emerald-600 font-medium" : "text-slate-400"}`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] ${c.pass ? "bg-emerald-100 text-emerald-600" : "bg-slate-200/70"}`}
            >
              {c.pass ? "✓" : ""}
            </span>
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Form Content ── */
function ResetPasswordForm() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [fallbackSlug, setFallbackSlug] = useState<string | undefined>(
    undefined,
  );

  const pathSlug = extractTenantSlug(pathname);

  useEffect(() => {
    if (pathSlug) return;
    const timer = window.setTimeout(() => {
      setFallbackSlug(getFallbackTenantSlug());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathSlug]);

  const activeSlug = pathSlug ?? fallbackSlug;
  const signInHref = withTenantSlug("/sign-in", activeSlug);
  const forgotPasswordHref = withTenantSlug("/forgot-password", activeSlug);

  // These come from the reset link: /reset-password?token=abc123
  const tokenFromUrl = searchParams.get("token") ?? "";

  const [validationState, setValidationState] = useState<TokenValidationState>(
    tokenFromUrl ? "checking" : "invalid",
  );
  const [validationError, setValidationError] = useState<string>(
    tokenFromUrl
      ? ""
      : "The reset link is missing required information. Please request a new link.",
  );

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPasswordValue = watch("newPassword");
  const confirmValue = watch("confirmPassword");
  const passwordsMatch = !!confirmValue && confirmValue === newPasswordValue;

  // Validate reset token on initial render
  useEffect(() => {
    if (tokenFromUrl) {
      const validateToken = async () => {
        setValidationState("checking");
        setValidationError("");

        try {
          const response =
            await resetPasswordService.validateResetToken(tokenFromUrl);

          if (response.success && response.data) {
            setValidationState("valid");
          } else {
            setValidationState("invalid");
            setValidationError(
              response.message ||
                "The password reset token is invalid or has expired.",
            );
          }
        } catch (error: unknown) {
          const message =
            error instanceof ApiError || error instanceof Error
              ? error.message
              : "The password reset token is invalid or has expired.";

          setValidationState("invalid");
          setValidationError(message);
        }
      };

      validateToken();
    } else {
      setValidationState("invalid");
      setValidationError(
        "The reset link is missing required information. Please request a new link.",
      );
    }
  }, [tokenFromUrl]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    setServerError("");

    const payload = {
      token: tokenFromUrl,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
    };

    try {
      const response = await resetPasswordService.resetPassword(payload);
      setSuccess(true);
      showToast.success(
        response.message || "Password has been reset successfully!",
      );
    } catch (error: unknown) {
      let message = "Unable to reset your password. The link may have expired.";

      if (error instanceof ApiError) {
        message = error.message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      setServerError(message);
      showToast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Success state ── */
  if (success) {
    return (
      <div className="animate-[fadeSlideIn_0.4s_ease_both] flex flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <svg
            className="h-8 w-8 text-emerald-600"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 mb-2">
          All done
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-3">
          Password reset successful!
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed mb-8 max-w-xs">
          Your password has been updated. You can now sign in with your new
          password.
        </p>
        <Link
          href={signInHref}
          className="inline-flex items-center justify-center gap-2 px-7 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all whitespace-nowrap"
        >
          Go to sign in
          <svg
            className="h-4 w-4 shrink-0"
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
        </Link>
      </div>
    );
  }

  /* ── Validating token state ── */
  if (validationState === "checking") {
    return (
      <div className="animate-[fadeSlideIn_0.4s_ease_both] flex flex-col items-center text-center py-6">
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600 border border-indigo-100 shadow-sm">
          <div className="absolute inset-0 rounded-2xl border-2 border-indigo-600 border-t-transparent animate-spin" />
          <svg
            className="h-7 w-7 text-indigo-600"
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
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
          Security Check
        </p>
        <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Verifying reset link...
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
          Please wait a moment while we validate your password reset token.
        </p>
      </div>
    );
  }

  /* ── Invalid / expired token state ── */
  if (validationState === "invalid") {
    return (
      <div className="animate-[fadeSlideIn_0.4s_ease_both] flex flex-col items-center text-center py-4">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 shadow-sm">
          <svg
            className="h-8 w-8 text-rose-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-rose-600">
          Invalid Link
        </p>
        <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Reset Link Expired or Invalid
        </h1>
        <p className="mb-7 text-sm text-slate-500 leading-relaxed max-w-sm">
          {validationError ||
            "The password reset token is invalid or has expired."}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
          <Link
            href={forgotPasswordHref}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all whitespace-nowrap"
          >
            Request new link
            <svg
              className="h-4 w-4 shrink-0"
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
          </Link>
          <Link
            href={signInHref}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-sm hover:border-slate-300 transition-all whitespace-nowrap"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  /* ── Main form (Valid token) ── */
  return (
    <div className="animate-[fadeSlideIn_0.4s_ease_both]">
      {/* Header */}
      <div className="mb-7">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <svg
            className="h-6 w-6"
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
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
          Account recovery
        </p>
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Reset your{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            password
          </span>
        </h1>
        <p className="text-sm text-slate-500">
          Enter a new, strong password to regain access to your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* New password */}
        <div>
          <Input
            label="New password"
            type={showNew ? "text" : "password"}
            id="reset-new-password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
            leftIcon={<LockIcon />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Hide password" : "Show password"}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <EyeIcon open={showNew} />
              </button>
            }
            error={errors.newPassword?.message}
            registration={register("newPassword")}
          />
          <PasswordStrength password={newPasswordValue} />
        </div>

        {/* Confirm password */}
        <div>
          <Input
            label="Confirm new password"
            type={showConfirm ? "text" : "password"}
            id="reset-confirm-password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            required
            leftIcon={<LockIcon />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <EyeIcon open={showConfirm} />
              </button>
            }
            error={errors.confirmPassword?.message}
            registration={register("confirmPassword")}
          />
          {passwordsMatch && !errors.confirmPassword && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <svg
                className="h-3.5 w-3.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Passwords match
            </p>
          )}
        </div>

        {/* Server error */}
        {serverError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-sm text-rose-700"
          >
            <svg
              className="h-4 w-4 shrink-0 text-rose-500"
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
            {serverError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          id="reset-password-submit-btn"
          rightIcon={
            !isLoading && (
              <svg
                className="h-4 w-4"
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
          Reset password
        </Button>
      </form>

      {/* Back to sign in */}
      <div className="mt-7 text-center">
        <Link
          href={signInHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 12H5m7 7l-7-7 7-7"
            />
          </svg>
          Back to sign in
        </Link>
      </div>

      {/* Security note */}
      <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">
        <svg
          className="h-4 w-4 shrink-0 text-emerald-500"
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
        Your account security matters to us.
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
