"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { forgotPasswordService } from "@/services/auth";
import { showToast } from "@/utils/toast";
import { ApiError } from "@/services/api";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "@/schemas/auth.schema";

const MailIcon = () => (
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
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setSuccess(false);
    setServerError("");
    setSuccessMessage("");

    try {
      const response = await forgotPasswordService.forgotPassword({
        email: data.email,
      });

      const message =
        response.message ||
        "If an account with this email exists, password reset instructions have been sent.";

      setSuccessMessage(message);
      setSuccess(true);
      showToast.success(message);
    } catch (error: unknown) {
      let message = "Unable to process your request. Please try again.";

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

  return (
    <div className="animate-[fadeSlideIn_0.4s_ease_both]">
      {/* Header */}
      <div className="mb-8">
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
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
          Account recovery
        </p>

        <h1 className="mb-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Forgot your password?
        </h1>

        <p className="text-sm leading-relaxed text-slate-500">
          No worries! Enter the email address associated with your account and
          we&apos;ll help you reset your password.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          label="Email address"
          type="email"
          id="forgot-password-email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          leftIcon={<MailIcon />}
          error={errors.email?.message}
          registration={register("email")}
        />

        {serverError && (
          <p role="alert" className="text-sm text-red-600">
            {serverError}
          </p>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1"
          >
            <p className="text-sm font-semibold text-emerald-800">
              Check your inbox
            </p>
            <p className="text-sm text-emerald-700">
              {successMessage ||
                "If an account exists for that email, a reset link has been sent. Click the link in the email to set a new password."}
            </p>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          id="forgot-password-submit-btn"
        >
          Send reset instructions
        </Button>
      </form>

      {/* Back to sign in */}
      <div className="mt-7 text-center">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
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
        </button>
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
