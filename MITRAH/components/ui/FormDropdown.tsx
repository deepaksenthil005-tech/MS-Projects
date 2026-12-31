"use client";

import React from "react";
import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import Dropdown, { DropdownOption } from "./Dropdown";

export interface FormDropdownProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: DropdownOption<string>[];
  placeholder?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  error?: string;
  className?: string;
}

export function FormDropdown<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = "Select…",
  required = false,
  leftIcon,
  error,
  className = "",
}: FormDropdownProps<T>) {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      <label className="text-sm font-medium text-slate-700 select-none">
        {label}
        {required && (
          <span className="text-rose-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <Controller
        control={control}
        name={name}
        rules={required ? { required: `${label} is required` } : undefined}
        render={({ field }) => (
          <Dropdown
            options={options}
            value={field.value}
            onChange={field.onChange}
            placeholder={placeholder}
            leftIcon={leftIcon}
            error={error}
            fullWidth
            size="md"
            buttonClassName="py-2.5 px-4"
          />
        )}
      />
    </div>
  );
}

export default FormDropdown;
