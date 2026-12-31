"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import Input from "@/components/ui/Input";
import { securitySchema, SecurityFormData } from "@/schemas/profile.schema";
import { changePasswordService } from "@/services/auth/changePasswordService";
import { ApiError } from "@/services/api";
import { getUserData, updateStoredUser } from "@/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { useAppDispatch } from "@/store/hooks";
import { updateUser } from "@/store/slices/authSlice";
import { showToast } from "@/utils/toast";

/* ── Password strength meter ── */
function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;

  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase letter", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Special character", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][score];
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

  return (
    <div className="mt-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" role="presentation">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i <= score ? barColor : "bg-slate-200"
              }`}
            />
          ))}
        </div>
        {score > 0 && (
          <span
            className={`text-[11px] font-bold w-12 text-right ${labelColor}`}
          >
            {strengthLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1.5 text-[11px] transition-colors ${
              c.pass ? "text-emerald-600 font-medium" : "text-slate-400"
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] shrink-0 ${
                c.pass ? "bg-emerald-100 text-emerald-600" : "bg-slate-200/70"
              }`}
              aria-hidden="true"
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

/* ── Eye-toggle button ── */
function ToggleBtn({
  visible,
  onToggle,
  label,
}: {
  visible: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
    >
      {visible ? (
        <EyeOff className="w-4.5 h-4.5" aria-hidden="true" />
      ) : (
        <Eye className="w-4.5 h-4.5" aria-hidden="true" />
      )}
    </button>
  );
}

/* ════════════════════════ Main View ════════════════════════ */
export default function ChangePasswordView({
  profileHref = "/profile",
}: {
  profileHref?: string;
} = {}) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [userRole, setUserRole] = useState<string | undefined>(undefined);
  const [tenantSlug, setTenantSlug] = useState<string | null | undefined>(
    undefined,
  );

  useEffect(() => {
    const stored = getUserData();
    setMustChangePassword(Boolean(stored?.mustChangePassword));
    setUserRole(stored?.role);
    setTenantSlug(stored?.tenantSlug);
  }, []);

  const effectiveProfileHref = withTenantSlug(profileHref, tenantSlug);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SecurityFormData>({
    resolver: zodResolver(securitySchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordValue = watch("newPassword");

  const onSubmit = async (data: SecurityFormData) => {
    try {
      const response = await changePasswordService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      showToast.success(response.message || "Password updated successfully.");
      const wasMandatory = mustChangePassword;
      updateStoredUser({ mustChangePassword: false });
      dispatch(updateUser({ mustChangePassword: false }));
      setMustChangePassword(false);
      reset();
      setSubmitSuccess(true);

      setTimeout(() => {
        if (wasMandatory) {
          const normalized = userRole?.toLowerCase();
          const portal =
            normalized === "superadmin"
              ? "/superadmin"
              : normalized === "administrator" || normalized === "admin"
                ? "/admin"
                : normalized === "mentor"
                  ? "/mentor"
                  : "/dashboard";
          router.replace(withTenantSlug(portal, tenantSlug));
          router.refresh();
        } else {
          setSubmitSuccess(false);
          router.push(effectiveProfileHref);
        }
      }, 1200);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to update password. Please try again.";
      showToast.error(message);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link (hidden during mandatory password change) */}
      {!mustChangePassword && (
        <Link
          href={effectiveProfileHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Profile
        </Link>
      )}

      {mustChangePassword && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 flex items-start gap-3 text-amber-900"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-amber-950">
              Password change required
            </p>
            <p className="mt-0.5">
              You signed in with a temporary password. Please set a new
              password to continue to your academy portal.
            </p>
          </div>
        </div>
      )}

      {/* Page header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 leading-tight tracking-tight">
            Change Password
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Update your password to keep your account secure.
          </p>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
        {submitSuccess ? (
          /* ── Success state ── */
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">
                Password updated successfully!
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Redirecting you back to your profile…
              </p>
            </div>
          </div>
        ) : (
          /* ── Form ── */
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
          >
            {/* Current password */}
            <Input
              id="currentPassword"
              type={showCurrent ? "text" : "password"}
              label="Current Password"
              required
              placeholder="Enter your current password"
              autoComplete="current-password"
              error={errors.currentPassword?.message}
              registration={register("currentPassword")}
              rightIcon={
                <ToggleBtn
                  visible={showCurrent}
                  onToggle={() => setShowCurrent((v) => !v)}
                  label="current password"
                />
              }
            />

            {/* New password + strength meter */}
            <div>
              <Input
                id="newPassword"
                type={showNew ? "text" : "password"}
                label="New Password"
                required
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                error={errors.newPassword?.message}
                registration={register("newPassword")}
                rightIcon={
                  <ToggleBtn
                    visible={showNew}
                    onToggle={() => setShowNew((v) => !v)}
                    label="new password"
                  />
                }
              />
              <PasswordStrengthMeter password={newPasswordValue} />
            </div>

            {/* Confirm new password */}
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              label="Confirm New Password"
              required
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              registration={register("confirmPassword")}
              rightIcon={
                <ToggleBtn
                  visible={showConfirm}
                  onToggle={() => setShowConfirm((v) => !v)}
                  label="confirm password"
                />
              }
            />

            {/* Hint */}
            <p className="text-[11px] text-slate-400">
              After saving, you&apos;ll stay signed in on this device. Other
              active sessions may be invalidated.
            </p>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating…
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Update Password
                  </>
                )}
              </button>

              {!mustChangePassword && (
                <Link
                  href={effectiveProfileHref}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </Link>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
