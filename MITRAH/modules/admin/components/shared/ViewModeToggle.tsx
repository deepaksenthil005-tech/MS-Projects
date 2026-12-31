"use client";

import React from "react";

export interface ViewModeOption<T extends string> {
  value: T;
  label: string;
  icon: React.ReactNode;
}

export interface ViewModeToggleProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ViewModeOption<T>[];
}

/**
 * Minimal segmented toggle for switching between admin list presentations.
 */
export function ViewModeToggle<T extends string>({
  value,
  onChange,
  options,
}: ViewModeToggleProps<T>) {
  return (
    <div
      className="inline-flex items-center rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/70"
      role="group"
      aria-label="View mode"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            title={opt.label}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              active
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ViewModeToggle;
