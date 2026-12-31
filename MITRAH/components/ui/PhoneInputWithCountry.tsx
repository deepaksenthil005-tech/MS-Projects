"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Phone } from "lucide-react";
import { useController } from "react-hook-form";
import { lookupService } from "@/services/lookup";
import type { CountryDto } from "@/types/lookup";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";

export interface PhoneInputWithCountryProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue?: any;
  name: string;
  countryName?: string;
  dialCode?: string | null;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
}

function normalizeDialCode(value?: string | null): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
}

export function PhoneInputWithCountry({
  control,
  setValue,
  name,
  countryName = "countryId",
  dialCode,
  label = "Phone number",
  error,
  required = false,
  disabled,
  placeholder,
  autoComplete = "tel",
}: PhoneInputWithCountryProps) {
  const [countries, setCountries] = useState<CountryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    lookupService
      .getCountries()
      .then((res) => {
        if (!cancelled) {
          setCountries(res?.data ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { field: phoneField } = useController({
    control,
    name,
    defaultValue: "",
    rules: {
      validate: (v) => {
        const trimmed = typeof v === "string" ? v.trim() : "";
        if (!trimmed) {
          return required ? "Phone number is required" : true;
        }
        const digits = trimmed.replace(/\D/g, "");
        if (digits.length < 7 || digits.length > 16) {
          return "Phone number must contain between 7 and 16 digits";
        }
        return true;
      },
    },
  });

  const { field: countryField } = useController({
    control,
    name: countryName,
    defaultValue: "",
  });

  const rawPhone = typeof phoneField.value === "string" ? phoneField.value : "";
  const rawCountryId =
    countryField.value != null ? String(countryField.value) : "";

  const matchedCountry = useMemo(() => {
    if (countries.length === 0) return undefined;

    if (rawCountryId) {
      const byId = countries.find((c) => String(c.id) === rawCountryId);
      if (byId) return byId;
    }

    const trimmedPhone = rawPhone.trim();
    if (trimmedPhone.startsWith("+")) {
      const byPrefix = [...countries]
        .filter((c) => {
          const code = normalizeDialCode(c.dialCode);
          return Boolean(code) && trimmedPhone.startsWith(code);
        })
        .sort(
          (a, b) =>
            normalizeDialCode(b.dialCode).length -
            normalizeDialCode(a.dialCode).length,
        )[0];
      if (byPrefix) return byPrefix;
    }

    const propDial = normalizeDialCode(dialCode);
    if (propDial) {
      const byDial = countries.find(
        (c) => normalizeDialCode(c.dialCode) === propDial,
      );
      if (byDial) return byDial;
    }

    return undefined;
  }, [countries, rawCountryId, rawPhone, dialCode]);

  const effectiveCountryId =
    rawCountryId || (matchedCountry ? String(matchedCountry.id) : "");

  // Auto-populate countryId from dialCode when editing an existing record
  // where countryId is missing but countryDialCode (or phone +XX prefix) is present
  useEffect(() => {
    if (!rawCountryId && matchedCountry && setValue) {
      setValue(countryName, String(matchedCountry.id));
    }
  }, [matchedCountry, rawCountryId, countryName, setValue]);

  const displayDigits = useMemo(() => {
    const trimmed = rawPhone.trim();
    const matchedCode = normalizeDialCode(matchedCountry?.dialCode);
    if (trimmed.startsWith("+") && matchedCode) {
      if (trimmed.startsWith(matchedCode)) {
        return trimmed
          .slice(matchedCode.length)
          .replace(/\D/g, "")
          .slice(0, 16);
      }
    }
    return trimmed.replace(/\D/g, "").slice(0, 16);
  }, [rawPhone, matchedCountry]);

  const countryOptions: DropdownOption<string>[] = useMemo(
    () =>
      countries
        .filter((c) => Boolean(normalizeDialCode(c.dialCode)))
        .map((c: CountryDto) => {
          const code = normalizeDialCode(c.dialCode);
          return {
            value: String(c.id),
            label: code,
            tooltip: c.countryName ? `${c.countryName} (${code})` : code,
          };
        }),
    [countries],
  );

  const handleCountryChange = (val: string) => {
    countryField.onChange(val);

    // If hydrating from an existing +XX phone number, strip old dial prefix cleanly
    if (rawPhone.trim().startsWith("+")) {
      phoneField.onChange(displayDigits);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 16);
    if (!rawCountryId && matchedCountry) {
      countryField.onChange(String(matchedCountry.id));
    }
    phoneField.onChange(digitsOnly);
  };

  return (
    <div className="flex flex-col gap-1.5 w-full min-w-0">
      {label && (
        <label className="text-sm font-medium text-slate-700 select-none">
          {label}
          {required && (
            <span className="text-rose-500 ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div
        className={`flex items-stretch w-full min-w-0 rounded-xl border transition-all duration-200 outline-none ${
          error
            ? "border-rose-400 bg-rose-50/50 focus-within:ring-2 focus-within:ring-rose-500/20 focus-within:border-rose-500"
            : "border-slate-200 bg-white hover:border-slate-300 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500"
        }`}
      >
        <div className="w-[75px] shrink-0 border-r border-slate-200">
          <Dropdown
            options={countryOptions}
            value={effectiveCountryId}
            onChange={handleCountryChange}
            placeholder={
              loading
                ? "..."
                : normalizeDialCode(matchedCountry?.dialCode) ||
                  normalizeDialCode(dialCode) ||
                  "+91"
            }
            label=""
            size="sm"
            align="left"
            fullWidth
            className="w-full h-full"
            menuClassName="!min-w-0 !p-1"
            optionClassName="!px-2 !py-1.5 !gap-1 !text-xs"
            disabled={disabled || loading}
            buttonClassName="h-full border-0 bg-transparent shadow-none !rounded-none !rounded-l-xl !px-1.5 sm:!px-2.5 !py-2.5 !gap-1 !text-sm focus:ring-0"
          />
        </div>
        <div className="relative flex-1 min-w-0 flex items-center">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4 pointer-events-none" />
          <input
            type="tel"
            inputMode="numeric"
            maxLength={16}
            disabled={disabled}
            autoComplete={autoComplete}
            placeholder={placeholder ?? "9876543210"}
            aria-invalid={!!error}
            value={displayDigits}
            onChange={handlePhoneChange}
            onBlur={phoneField.onBlur}
            className="w-full py-2.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 outline-none border-0 bg-transparent focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      </div>
      {error && (
        <p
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
}
