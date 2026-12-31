"use client";

import React, { forwardRef } from "react";
import { UseFormRegisterReturn } from "react-hook-form";

export type InputVariant = "default" | "filled";
export type InputSize = "sm" | "md" | "lg";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  registration?: UseFormRegisterReturn;
  variant?: InputVariant;
  inputSize?: InputSize;
  required?: boolean;
  phoneOnly?: boolean;
}

const sizeClasses: Record<InputSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-4 py-3 text-base",
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      registration,
      variant = "default",
      inputSize = "md",
      required = false,
      phoneOnly = false,
      className = "",
      id,
      onChange,
      inputMode,
      ...props
    },
    ref,
  ) => {
    const inputId =
      id ||
      registration?.name ||
      (typeof label === "string"
        ? label.toLowerCase().replace(/\s+/g, "-")
        : undefined);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (phoneOnly || props.type === "tel") {
        const raw = e.target.value;
        const hasLeadingPlus = raw.startsWith("+");
        const digits = raw.replace(/\D/g, "");
        e.target.value = hasLeadingPlus ? `+${digits}` : digits;
      }
      registration?.onChange?.(e);
      onChange?.(e);
    };

    const baseInputClasses = `
      w-full rounded-xl border transition-all duration-200 outline-none
      placeholder:text-slate-400 text-slate-800
      focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500
      disabled:opacity-50 disabled:cursor-not-allowed
      ${sizeClasses[inputSize]}
      ${leftIcon ? "pl-11" : ""}
      ${rightIcon ? "pr-11" : ""}
      ${
        error
          ? "border-rose-400 bg-rose-50/50 focus:ring-rose-500/20 focus:border-rose-500"
          : variant === "filled"
            ? "border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300"
            : "border-slate-200 bg-white hover:border-slate-300"
      }
      ${className}
    `;

    return (
      <div className="flex flex-col gap-1.5 w-full min-w-0">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-slate-700 select-none"
          >
            {label}
            {required && (
              <span className="text-rose-500 ml-1" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            className={baseInputClasses.trim().replace(/\s+/g, " ")}
            inputMode={inputMode ?? (phoneOnly ? "tel" : undefined)}
            {...registration}
            {...props}
            onChange={handleChange}
          />

          {rightIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>

        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-slate-500">
            {hint}
          </p>
        )}

        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="flex items-center gap-1.5 text-xs text-rose-500 font-medium animate-[fadeIn_0.2s_ease]"
          >
            <svg
              className="w-3.5 h-3.5 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
