"use client";

import React, {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useCallback,
  useId,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { UseFormRegisterReturn } from "react-hook-form";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  RotateCcw,
} from "lucide-react";
import Tooltip from "./Tooltip";

export type DatePickerVariant = "default" | "filled";
export type DatePickerSize = "sm" | "md" | "lg";

export interface DatePickerProps {
  label?: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  value?: string; // Format: YYYY-MM-DD
  defaultValue?: string; // Format: YYYY-MM-DD
  onChange?: (value: string) => void;
  onBlur?: () => void;
  registration?: UseFormRegisterReturn;
  id?: string;
  name?: string;
  variant?: DatePickerVariant;
  size?: DatePickerSize;
  required?: boolean;
  disabled?: boolean;
  min?: string; // Format: YYYY-MM-DD
  max?: string; // Format: YYYY-MM-DD
  className?: string;
  leftIcon?: React.ReactNode;
  clearable?: boolean;
  direction?: "down" | "up" | "auto";
  selectionMode?: "day" | "week" | "month";
  allowInvalidInput?: boolean;
  trigger?: (props: {
    open: boolean;
    toggle: () => void;
    value: string;
  }) => React.ReactNode;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const sizeClasses: Record<DatePickerSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-4 py-3 text-base",
};

// Utilities for date calculations
function isValidDate(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  const daysInMonth = new Date(year, month, 0).getDate();
  return day >= 1 && day <= daysInMonth;
}

function padZero(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatDateISO(year: number, month: number, day: number): string {
  return `${year}-${padZero(month)}-${padZero(day)}`;
}

function parseDate(
  dateStr?: string | null,
): { year: number; month: number; day: number } | null {
  if (!dateStr || typeof dateStr !== "string") return null;
  const str = dateStr.trim();
  const cleanStr = str.includes("T") ? str.split("T")[0] : str;

  // Match YYYY-MM-DD
  const isoMatch = cleanStr.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    const day = parseInt(isoMatch[3], 10);
    if (isValidDate(year, month, day)) return { year, month, day };
  }

  // Match DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = cleanStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);
    if (isValidDate(year, month, day)) return { year, month, day };
  }

  return null;
}

function formatDisplayDate(isoString: string): string {
  if (!isoString) return "";
  const parts = isoString.split("-");
  if (parts.length !== 3) return isoString;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (!isValidDate(year, month, day)) return isoString;

  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function clampViewYearMonth(
  year: number,
  month: number,
  min?: string,
  max?: string,
): { year: number; month: number } {
  const parsedMin = parseDate(min);
  const parsedMax = parseDate(max);
  let nextYear = year;
  let nextMonth = month;

  if (
    parsedMax &&
    (nextYear > parsedMax.year ||
      (nextYear === parsedMax.year && nextMonth > parsedMax.month))
  ) {
    nextYear = parsedMax.year;
    nextMonth = parsedMax.month;
  }

  if (
    parsedMin &&
    (nextYear < parsedMin.year ||
      (nextYear === parsedMin.year && nextMonth < parsedMin.month))
  ) {
    nextYear = parsedMin.year;
    nextMonth = parsedMin.month;
  }

  return { year: nextYear, month: nextMonth };
}

function getAlignedYearPageStart(
  year: number,
  min?: string,
  max?: string,
): number {
  const parsedMin = parseDate(min);
  const parsedMax = parseDate(max);
  let start = Math.floor(year / 12) * 12;

  if (parsedMax && start + 11 > parsedMax.year) {
    start = Math.max(1900, parsedMax.year - 11);
  }
  if (parsedMin && start < parsedMin.year) {
    start = parsedMin.year;
  }

  return start;
}

const emptySubscribe = () => () => {};
const getServerTodayISO = () => "";
function getClientTodayISO(): string {
  const now = new Date();
  return formatDateISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      label,
      error,
      hint,
      placeholder = "YYYY-MM-DD",
      value: controlledValue,
      defaultValue = "",
      onChange,
      onBlur,
      registration,
      id,
      name,
      variant = "default",
      size = "md",
      required = false,
      disabled = false,
      min,
      max,
      className = "",
      leftIcon,
      clearable = true,
      direction = "auto",
      selectionMode = "day",
      allowInvalidInput = false,
      trigger,
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const inputId =
      id || registration?.name || name || `datepicker-${generatedId}`;
    const inputName = registration?.name || name || inputId;

    // Determine initial date
    const initialDate = parseDate(controlledValue ?? defaultValue);
    // Client-side today state to prevent Next.js blocking-prerender-current-time-client SSR errors
    const todayISO = useSyncExternalStore(
      emptySubscribe,
      getClientTodayISO,
      getServerTodayISO,
    );
    const todayInfo = parseDate(todayISO);

    const todayYear = todayInfo?.year ?? initialDate?.year ?? 2026;
    const todayMonth = todayInfo?.month ?? initialDate?.month ?? 1;
    const todayDay = todayInfo?.day ?? 1;
    const defaultView = clampViewYearMonth(
      initialDate?.year ?? todayYear,
      initialDate?.month ?? todayMonth,
      min,
      max,
    );

    // Current selected date string (YYYY-MM-DD)
    const [selectedDate, setSelectedDate] = useState<string>(
      initialDate
        ? formatDateISO(initialDate.year, initialDate.month, initialDate.day)
        : (controlledValue ?? defaultValue ?? ""),
    );
    // User typed string inside input
    const [textInput, setTextInput] = useState<string>(
      controlledValue ?? defaultValue ?? "",
    );

    // View state inside calendar popup: "days" | "months" | "years"
    const [calendarView, setCalendarView] = useState<
      "days" | "months" | "years"
    >(selectionMode === "month" ? "months" : "days");
    const [hoveredWeekIso, setHoveredWeekIso] = useState<string | null>(null);

    // Current visible month/year in the calendar
    const [viewYear, setViewYear] = useState<number>(defaultView.year);
    const [viewMonth, setViewMonth] = useState<number>(defaultView.month);

    // Year range page for the "years" view
    const [yearPageStart, setYearPageStart] = useState<number>(
      getAlignedYearPageStart(defaultView.year, min, max),
    );

    // Popover open state
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
      if (isOpen) {
        setCalendarView(selectionMode === "month" ? "months" : "days");
        const parsedToday = parseDate(todayISO);
        if (!selectedDate && parsedToday) {
          const clamped = clampViewYearMonth(
            parsedToday.year,
            parsedToday.month,
            min,
            max,
          );
          setViewYear(clamped.year);
          setViewMonth(clamped.month);
          setYearPageStart(getAlignedYearPageStart(clamped.year, min, max));
        }
      } else {
        setHoveredWeekIso(null);
      }
    }, [isOpen, selectionMode, min, max, selectedDate, todayISO]);
    const [openUpward, setOpenUpward] = useState(false);
    const [popoverCoords, setPopoverCoords] = useState<{
      top?: number;
      bottom?: number;
      left: number;
      width: number;
      maxHeight: number;
    } | null>(null);

    // Refs
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    // Keep internal state updated when controlledValue changes
    useEffect(() => {
      if (controlledValue !== undefined) {
        const val =
          controlledValue && controlledValue.includes("T")
            ? controlledValue.split("T")[0]
            : controlledValue;
        const parsed = parseDate(val);
        setSelectedDate(
          parsed ? formatDateISO(parsed.year, parsed.month, parsed.day) : val,
        );
        setTextInput(val);
        if (inputRef.current) {
          inputRef.current.value = val;
        }
        if (parsed) {
          setViewYear(parsed.year);
          setViewMonth(parsed.month);
          setYearPageStart(getAlignedYearPageStart(parsed.year, min, max));
        } else if (!val) {
          const parsedToday = parseDate(todayISO);
          if (parsedToday) {
            const clamped = clampViewYearMonth(
              parsedToday.year,
              parsedToday.month,
              min,
              max,
            );
            setViewYear(clamped.year);
            setViewMonth(clamped.month);
            setYearPageStart(getAlignedYearPageStart(clamped.year, min, max));
          }
        }
      }
    }, [controlledValue, min, max, todayISO]);

    useEffect(() => {
      if (!isOpen) return;

      const updatePosition = () => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        const upward =
          direction === "up"
            ? true
            : direction === "down"
              ? false
              : spaceBelow < 340 && spaceAbove > spaceBelow;

        setOpenUpward(upward);

        const popoverWidth = Math.min(
          Math.max(rect.width, 272),
          Math.max(240, window.innerWidth - 16),
        );
        const clampedLeft = Math.max(
          8,
          Math.min(rect.left, window.innerWidth - popoverWidth - 8),
        );

        const availableSpace = upward ? spaceAbove : spaceBelow;
        setPopoverCoords(
          upward
            ? {
                bottom: window.innerHeight - rect.top + 6,
                left: clampedLeft,
                width: popoverWidth,
                maxHeight: Math.max(220, availableSpace - 12),
              }
            : {
                top: rect.bottom + 6,
                left: clampedLeft,
                width: popoverWidth,
                maxHeight: Math.max(220, availableSpace - 12),
              },
        );
      };

      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }, [isOpen, direction]);

    // Listen to parent form "reset" event to clear internal state when form is reset
    useEffect(() => {
      const form = inputRef.current?.closest("form");
      if (!form) return;

      const handleFormReset = () => {
        const resetVal = defaultValue || "";
        setSelectedDate(resetVal);
        setTextInput(resetVal);
        if (inputRef.current) {
          inputRef.current.value = resetVal;
        }
      };

      form.addEventListener("reset", handleFormReset);
      return () => {
        form.removeEventListener("reset", handleFormReset);
      };
    }, [defaultValue]);

    // Handle outside click & escape key
    useEffect(() => {
      if (!isOpen) return;

      const handleOutsideClick = (e: MouseEvent) => {
        const target = e.target as Node;
        if (
          containerRef.current &&
          !containerRef.current.contains(target) &&
          (!popoverRef.current || !popoverRef.current.contains(target))
        ) {
          setIsOpen(false);
          setCalendarView("days");
          if (onBlur) onBlur();
          if (registration?.onBlur) {
            const currentVal = inputRef.current?.value ?? "";
            const target = inputRef.current || {
              name: inputName,
              value: currentVal,
              type: "text",
            };
            registration.onBlur({
              target,
              currentTarget: target,
              type: "blur",
            } as unknown as React.FocusEvent<HTMLInputElement>);
          }
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsOpen(false);
          setCalendarView("days");
          inputRef.current?.focus();
        }
      };

      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("mousedown", handleOutsideClick);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen, inputName, onBlur, registration]);

    // Commit a date change
    const commitDateChange = useCallback(
      (newDateISO: string) => {
        setSelectedDate(newDateISO);
        setTextInput(newDateISO);

        if (inputRef.current) {
          inputRef.current.value = newDateISO;
        }

        if (newDateISO) {
          const parsed = parseDate(newDateISO);
          if (parsed) {
            setViewYear(parsed.year);
            setViewMonth(parsed.month);
            setYearPageStart(getAlignedYearPageStart(parsed.year, min, max));
          }
        } else {
          const parsedToday = parseDate(todayISO);
          if (parsedToday) {
            const clamped = clampViewYearMonth(
              parsedToday.year,
              parsedToday.month,
              min,
              max,
            );
            setViewYear(clamped.year);
            setViewMonth(clamped.month);
            setYearPageStart(getAlignedYearPageStart(clamped.year, min, max));
          }
        }

        // Notify parent onChange
        if (onChange) {
          onChange(newDateISO);
        }

        // Notify react-hook-form registration
        if (registration?.onChange) {
          const target = inputRef.current || {
            name: inputName,
            value: newDateISO,
            type: "text",
          };
          registration.onChange({
            target,
            currentTarget: target,
            type: "change",
          } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
      },
      [inputName, onChange, registration, min, max, todayISO],
    );

    // Check if a date string or day is disabled by min/max
    const isDateDisabled = useCallback(
      (y: number, m: number, d: number) => {
        const iso = formatDateISO(y, m, d);
        if (min && iso < min) return true;
        if (max && iso > max) return true;
        return false;
      },
      [min, max],
    );

    // Select a day
    const handleDaySelect = (year: number, month: number, day: number) => {
      if (isDateDisabled(year, month, day) || disabled) return;
      const iso = formatDateISO(year, month, day);
      commitDateChange(iso);
      setIsOpen(false);
      setCalendarView(selectionMode === "month" ? "months" : "days");
    };

    const parsedMin = parseDate(min);
    const parsedMax = parseDate(max);
    const isPrevMonthDisabled = Boolean(
      parsedMin &&
      (viewYear < parsedMin.year ||
        (viewYear === parsedMin.year && viewMonth <= parsedMin.month)),
    );
    const isNextMonthDisabled = Boolean(
      parsedMax &&
      (viewYear > parsedMax.year ||
        (viewYear === parsedMax.year && viewMonth >= parsedMax.month)),
    );
    const isPrevYearPageDisabled = Boolean(
      parsedMin && yearPageStart <= parsedMin.year,
    );
    const isNextYearPageDisabled = Boolean(
      parsedMax && yearPageStart + 11 >= parsedMax.year,
    );

    // Month Navigation
    const handlePrevMonth = () => {
      if (isPrevMonthDisabled) return;
      if (viewMonth === 1) {
        setViewMonth(12);
        setViewYear((y) => y - 1);
      } else {
        setViewMonth((m) => m - 1);
      }
    };

    const handleNextMonth = () => {
      if (isNextMonthDisabled) return;
      if (viewMonth === 12) {
        setViewMonth(1);
        setViewYear((y) => y + 1);
      } else {
        setViewMonth((m) => m + 1);
      }
    };

    // Year Page Navigation
    const handlePrevYearPage = () => {
      if (isPrevYearPageDisabled) return;
      setYearPageStart((y) =>
        parsedMin ? Math.max(y - 12, parsedMin.year) : y - 12,
      );
    };

    const handleNextYearPage = () => {
      if (isNextYearPageDisabled) return;
      setYearPageStart((y) =>
        parsedMax
          ? Math.min(y + 12, Math.max(1900, parsedMax.year - 11))
          : y + 12,
      );
    };

    // Quick Action: Today
    const handleSelectToday = () => {
      if (isDateDisabled(todayYear, todayMonth, todayDay)) return;
      commitDateChange(todayISO);
      setIsOpen(false);
      setCalendarView(selectionMode === "month" ? "months" : "days");
    };

    // Quick Action: Clear
    const handleClear = (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      commitDateChange("");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    };

    // Handle manual keyboard input typing
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setTextInput(val);

      const parsed = parseDate(val);
      if (parsed) {
        const iso = formatDateISO(parsed.year, parsed.month, parsed.day);
        if (!isDateDisabled(parsed.year, parsed.month, parsed.day)) {
          setSelectedDate(iso);
          setViewYear(parsed.year);
          setViewMonth(parsed.month);
          setYearPageStart(getAlignedYearPageStart(parsed.year, min, max));
          if (inputRef.current) {
            inputRef.current.value = iso;
          }
          if (onChange) onChange(iso);
          if (registration?.onChange) {
            const target = inputRef.current || e.target;
            registration.onChange({
              target,
              type: "change",
            });
          }
          return;
        }
      }

      // If empty or invalid while typing, still pass along to RHF
      if (!val || allowInvalidInput) {
        if (!val) {
          setSelectedDate("");
          if (inputRef.current) {
            inputRef.current.value = "";
          }
        }
        if (onChange) onChange(val);
        if (registration?.onChange) {
          const target = inputRef.current || e.target;
          registration.onChange({
            target,
            type: "change",
          });
        }
      }
    };

    // Formatting on input blur
    const handleInputBlur = () => {
      let finalVal = textInput;
      const parsed = parseDate(textInput);
      if (parsed && !isDateDisabled(parsed.year, parsed.month, parsed.day)) {
        finalVal = formatDateISO(parsed.year, parsed.month, parsed.day);
        if (finalVal !== selectedDate) {
          commitDateChange(finalVal);
        }
      } else if (!textInput.trim()) {
        finalVal = "";
        if (selectedDate !== "") {
          commitDateChange("");
        }
      } else if (!allowInvalidInput) {
        finalVal = selectedDate;
        setTextInput(selectedDate);
      }

      if (inputRef.current) {
        inputRef.current.value = finalVal;
      }

      if (onBlur) onBlur();
      if (registration?.onBlur) {
        const target = inputRef.current || {
          name: inputName,
          value: finalVal,
          type: "text",
        };
        registration.onBlur({
          target,
          type: "blur",
        });
      }
    };

    // Merge forwarded ref and local inputRef
    const assignRef = (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        (
          forwardedRef as React.MutableRefObject<HTMLInputElement | null>
        ).current = node;
      }
      if (registration?.ref) {
        registration.ref(node);
      }
    };

    // Generate days for viewMonth & viewYear (42 cells: prev month overflow, current month, next month overflow)
    const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0 is Sunday
    const daysInCurrentMonth = new Date(viewYear, viewMonth, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth - 1, 0).getDate();

    const calendarGridCells: {
      year: number;
      month: number;
      day: number;
      isCurrentMonth: boolean;
      iso: string;
    }[] = [];

    // Previous month padding
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const prevMonth = viewMonth === 1 ? 12 : viewMonth - 1;
      const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
      calendarGridCells.push({
        year: prevYear,
        month: prevMonth,
        day,
        isCurrentMonth: false,
        iso: formatDateISO(prevYear, prevMonth, day),
      });
    }

    // Current month days
    for (let day = 1; day <= daysInCurrentMonth; day++) {
      calendarGridCells.push({
        year: viewYear,
        month: viewMonth,
        day,
        isCurrentMonth: true,
        iso: formatDateISO(viewYear, viewMonth, day),
      });
    }

    // Next month padding to fill standard 42-cell (6 rows x 7 days) grid
    const remainingCells = 42 - calendarGridCells.length;
    for (let day = 1; day <= remainingCells; day++) {
      const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1;
      const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
      calendarGridCells.push({
        year: nextYear,
        month: nextMonth,
        day,
        isCurrentMonth: false,
        iso: formatDateISO(nextYear, nextMonth, day),
      });
    }

    const getWeekBounds = (iso: string) => {
      const parsed = parseDate(iso);
      if (!parsed) return null;
      const base = new Date(parsed.year, parsed.month - 1, parsed.day);
      const start = new Date(base);
      start.setDate(base.getDate() - base.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return {
        startIso: formatDateISO(
          start.getFullYear(),
          start.getMonth() + 1,
          start.getDate(),
        ),
        endIso: formatDateISO(
          end.getFullYear(),
          end.getMonth() + 1,
          end.getDate(),
        ),
      };
    };

    const selectedWeek =
      selectionMode === "week" && selectedDate
        ? getWeekBounds(selectedDate)
        : null;
    const hoveredWeek =
      selectionMode === "week" && hoveredWeekIso
        ? getWeekBounds(hoveredWeekIso)
        : null;

    // Input styling matching standard Input component
    const baseInputClasses = `
      w-full rounded-xl border transition-all duration-200 outline-none
      placeholder:text-slate-400 text-slate-800
      focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500
      ${sizeClasses[size]}
      ${leftIcon ? "pl-11" : "pl-4"}
      ${clearable && selectedDate ? "pr-20" : "pr-11"}
      ${
        error
          ? "border-rose-400 bg-rose-50/50 focus-within:ring-rose-500/20 focus-within:border-rose-500"
          : variant === "filled"
            ? "border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300"
            : "border-slate-200 bg-white hover:border-slate-300"
      }
      ${disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : ""}
      ${className}
    `;

    return (
      <div
        ref={containerRef}
        className={
          trigger
            ? "relative inline-flex"
            : "relative flex flex-col gap-1.5 w-full"
        }
      >
        {label && !trigger && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-slate-700 select-none cursor-pointer"
            onClick={() => {
              if (!disabled) {
                setIsOpen(true);
                inputRef.current?.focus({ preventScroll: true });
              }
            }}
          >
            {label}
            {required && (
              <span className="text-rose-500 ml-1" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        {/* Custom trigger or default Input box trigger */}
        {trigger ? (
          trigger({
            open: isOpen,
            toggle: () => {
              if (!disabled) setIsOpen((prev) => !prev);
            },
            value: selectedDate,
          })
        ) : (
          <div className="relative flex items-center">
            {/* Optional Left Icon if explicitly passed */}
            {leftIcon && (
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                {leftIcon}
              </div>
            )}

            <input
              id={inputId}
              ref={assignRef}
              name={inputName}
              type="text"
              value={textInput}
              placeholder={placeholder}
              disabled={disabled}
              required={required}
              autoComplete="off"
              aria-invalid={!!error}
              aria-describedby={
                error
                  ? `${inputId}-error`
                  : hint
                    ? `${inputId}-hint`
                    : undefined
              }
              onClick={() => {
                if (!disabled) setIsOpen(true);
              }}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              className={baseInputClasses.trim().replace(/\s+/g, " ")}
            />

            {/* Right Action Icons: Clear + Dedicated Calendar Icon Button */}
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {clearable && selectedDate && !disabled && (
                <Tooltip content="Clear date">
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear date"
                    className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              )}
              <Tooltip content={isOpen ? "Close calendar" : "Open calendar"}>
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={disabled}
                  onClick={() => {
                    if (!disabled) {
                      setIsOpen((prev) => !prev);
                      inputRef.current?.focus({ preventScroll: true });
                    }
                  }}
                  aria-label={isOpen ? "Close calendar" : "Open calendar"}
                  className={`p-1.5 rounded-lg transition-all ${
                    isOpen
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                  } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                >
                  <CalendarIcon className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        )}

        {/* Calendar Dropdown Popover (portaled to body so scroll/overflow containers never clip it) */}
        {isOpen &&
          !disabled &&
          typeof document !== "undefined" &&
          popoverCoords &&
          createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-modal="true"
              aria-label="Date Picker"
              onMouseDown={(e) => e.preventDefault()}
              style={{
                position: "fixed",
                top: popoverCoords.top,
                bottom: popoverCoords.bottom,
                left: popoverCoords.left,
                width: popoverCoords.width,
                maxWidth: "calc(100vw - 16px)",
                maxHeight: popoverCoords.maxHeight,
              }}
              className={`z-[9999] overflow-y-auto bg-white rounded-2xl border border-slate-200/90 shadow-xl p-3 select-none animate-[fadeIn_0.15s_ease] ${
                openUpward ? "origin-bottom" : "origin-top"
              }`}
            >
              {/* View 1: Days Grid (Default) */}
              {calendarView === "days" && (
                <div className="space-y-2">
                  {/* Header: Month / Year Jump + Navigation */}
                  <div className="flex items-center justify-between px-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCalendarView("months")}
                        className="px-2 py-1 text-xs font-bold text-slate-800 hover:text-indigo-600 hover:bg-indigo-50/70 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        {MONTH_NAMES[viewMonth - 1]}
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setYearPageStart(
                            getAlignedYearPageStart(viewYear, min, max),
                          );
                          setCalendarView("years");
                        }}
                        className="px-2 py-1 text-xs font-bold text-slate-800 hover:text-indigo-600 hover:bg-indigo-50/70 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        {viewYear}
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <Tooltip content="Previous month">
                        <button
                          type="button"
                          onClick={handlePrevMonth}
                          disabled={isPrevMonthDisabled}
                          aria-label="Previous month"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isPrevMonthDisabled
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Next month">
                        <button
                          type="button"
                          onClick={handleNextMonth}
                          disabled={isNextMonthDisabled}
                          aria-label="Next month"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isNextMonthDisabled
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Weekdays Row */}
                  <div className="grid grid-cols-7 text-center">
                    {WEEKDAYS.map((day) => (
                      <span
                        key={day}
                        className="text-[11px] font-semibold text-slate-400 py-1"
                      >
                        {day}
                      </span>
                    ))}
                  </div>

                  {/* Days Grid (42 cells) */}
                  <div
                    className={`grid grid-cols-7 ${selectionMode === "week" ? "gap-y-0.5 gap-x-0" : "gap-0.5"}`}
                    onMouseLeave={() => {
                      if (selectionMode === "week") setHoveredWeekIso(null);
                    }}
                  >
                    {calendarGridCells.map((cell, idx) => {
                      const isSelectedDay = cell.iso === selectedDate;
                      const isInSelectedWeek = Boolean(
                        selectedWeek &&
                        cell.iso >= selectedWeek.startIso &&
                        cell.iso <= selectedWeek.endIso,
                      );
                      const isInHoveredWeek = Boolean(
                        hoveredWeek &&
                        cell.iso >= hoveredWeek.startIso &&
                        cell.iso <= hoveredWeek.endIso,
                      );
                      const isToday = cell.iso === todayISO;
                      const isDisabled = isDateDisabled(
                        cell.year,
                        cell.month,
                        cell.day,
                      );
                      const colIdx = idx % 7;
                      const weekRoundClass =
                        colIdx === 0
                          ? "rounded-l-lg"
                          : colIdx === 6
                            ? "rounded-r-lg"
                            : "rounded-none";

                      let cellClasses =
                        selectionMode === "week"
                          ? `h-7 w-full flex items-center justify-center text-xs font-medium transition-colors ${weekRoundClass} `
                          : "h-7 w-7 mx-auto flex items-center justify-center text-xs rounded-lg font-medium transition-all ";

                      if (isDisabled) {
                        cellClasses +=
                          "text-slate-300 cursor-not-allowed pointer-events-none ";
                      } else if (selectionMode === "week" && isInSelectedWeek) {
                        cellClasses += isSelectedDay
                          ? "bg-indigo-600 text-white font-bold cursor-pointer "
                          : "bg-indigo-100 text-indigo-800 font-semibold cursor-pointer ";
                      } else if (selectionMode === "week" && isInHoveredWeek) {
                        cellClasses +=
                          "bg-indigo-50 text-indigo-700 font-semibold cursor-pointer ";
                      } else if (selectionMode !== "week" && isSelectedDay) {
                        cellClasses +=
                          "bg-indigo-600 text-white font-bold shadow-xs scale-105 cursor-pointer ";
                      } else if (isToday) {
                        cellClasses +=
                          "text-indigo-600 font-bold bg-indigo-50 border border-indigo-200/80 hover:bg-indigo-100 cursor-pointer ";
                      } else if (cell.isCurrentMonth) {
                        cellClasses +=
                          "text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer ";
                      } else {
                        // Overflow from prev/next month
                        cellClasses +=
                          "text-slate-300 hover:bg-slate-100 hover:text-slate-500 cursor-pointer ";
                      }

                      return (
                        <Tooltip
                          key={cell.iso}
                          content={formatDisplayDate(cell.iso)}
                          delay={300}
                        >
                          <button
                            type="button"
                            disabled={isDisabled}
                            onMouseEnter={() => {
                              if (selectionMode === "week") {
                                setHoveredWeekIso(cell.iso);
                              }
                            }}
                            onClick={() =>
                              handleDaySelect(cell.year, cell.month, cell.day)
                            }
                            className={cellClasses}
                            aria-label={formatDisplayDate(cell.iso)}
                          >
                            {cell.day}
                          </button>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* View 2: Month Selector Grid */}
              {calendarView === "months" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    {selectionMode === "month" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setYearPageStart(
                              getAlignedYearPageStart(viewYear, min, max),
                            );
                            setCalendarView("years");
                          }}
                          className="px-2 py-1 text-xs font-bold text-slate-800 hover:text-indigo-600 hover:bg-indigo-50/70 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          {viewYear}
                          <ChevronDown className="w-3 h-3 text-slate-400" />
                        </button>
                        <div className="flex items-center gap-0.5">
                          <Tooltip content="Previous year">
                            <button
                              type="button"
                              onClick={() => {
                                const clamped = clampViewYearMonth(
                                  viewYear - 1,
                                  viewMonth,
                                  min,
                                  max,
                                );
                                setViewYear(clamped.year);
                                setViewMonth(clamped.month);
                              }}
                              disabled={Boolean(
                                parsedMin && viewYear <= parsedMin.year,
                              )}
                              aria-label="Previous year"
                              className={`p-1.5 rounded-lg transition-colors ${
                                parsedMin && viewYear <= parsedMin.year
                                  ? "text-slate-300 cursor-not-allowed"
                                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                              }`}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                          </Tooltip>
                          <Tooltip content="Next year">
                            <button
                              type="button"
                              onClick={() => {
                                const clamped = clampViewYearMonth(
                                  viewYear + 1,
                                  viewMonth,
                                  min,
                                  max,
                                );
                                setViewYear(clamped.year);
                                setViewMonth(clamped.month);
                              }}
                              disabled={Boolean(
                                parsedMax && viewYear >= parsedMax.year,
                              )}
                              aria-label="Next year"
                              className={`p-1.5 rounded-lg transition-colors ${
                                parsedMax && viewYear >= parsedMax.year
                                  ? "text-slate-300 cursor-not-allowed"
                                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                              }`}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </Tooltip>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-xs font-bold text-slate-700">
                          Select Month ({viewYear})
                        </span>
                        <button
                          type="button"
                          onClick={() => setCalendarView("days")}
                          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium px-2 py-0.5 rounded hover:bg-indigo-50 cursor-pointer"
                        >
                          Back to Days
                        </button>
                      </>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    {MONTH_NAMES_SHORT.map((name, idx) => {
                      const monthNum = idx + 1;
                      const parsedSelected = parseDate(selectedDate);
                      const isCurrent =
                        selectionMode === "month" && parsedSelected
                          ? monthNum === parsedSelected.month &&
                            viewYear === parsedSelected.year
                          : monthNum === viewMonth;
                      const isMonthDisabled = Boolean(
                        (parsedMin &&
                          (viewYear < parsedMin.year ||
                            (viewYear === parsedMin.year &&
                              monthNum < parsedMin.month))) ||
                        (parsedMax &&
                          (viewYear > parsedMax.year ||
                            (viewYear === parsedMax.year &&
                              monthNum > parsedMax.month))),
                      );
                      return (
                        <button
                          key={name}
                          type="button"
                          disabled={isMonthDisabled}
                          onClick={() => {
                            if (isMonthDisabled) return;
                            setViewMonth(monthNum);
                            if (selectionMode === "month") {
                              handleDaySelect(viewYear, monthNum, 1);
                            } else {
                              setCalendarView("days");
                            }
                          }}
                          className={`py-2 text-xs font-medium rounded-xl transition-all ${
                            isMonthDisabled
                              ? "text-slate-300 bg-slate-50/40 cursor-not-allowed pointer-events-none"
                              : isCurrent
                                ? "bg-indigo-600 text-white font-bold shadow-xs cursor-pointer"
                                : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 bg-slate-50/70 cursor-pointer"
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* View 3: Year Selector Grid */}
              {calendarView === "years" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1">
                      <Tooltip content="Previous 12 years">
                        <button
                          type="button"
                          onClick={handlePrevYearPage}
                          disabled={isPrevYearPageDisabled}
                          aria-label="Previous 12 years"
                          className={`p-1 rounded-lg ${
                            isPrevYearPageDisabled
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                      <span className="text-xs font-bold text-slate-700">
                        {yearPageStart} - {yearPageStart + 11}
                      </span>
                      <Tooltip content="Next 12 years">
                        <button
                          type="button"
                          onClick={handleNextYearPage}
                          disabled={isNextYearPageDisabled}
                          aria-label="Next 12 years"
                          className={`p-1 rounded-lg ${
                            isNextYearPageDisabled
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarView(
                          selectionMode === "month" ? "months" : "days",
                        )
                      }
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium px-2 py-0.5 rounded hover:bg-indigo-50 cursor-pointer"
                    >
                      {selectionMode === "month"
                        ? "Back to Months"
                        : "Back to Days"}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    {Array.from(
                      { length: 12 },
                      (_, i) => yearPageStart + i,
                    ).map((y) => {
                      const isCurrent = y === viewYear;
                      const isYearDisabled = Boolean(
                        (parsedMin && y < parsedMin.year) ||
                        (parsedMax && y > parsedMax.year),
                      );
                      return (
                        <button
                          key={y}
                          type="button"
                          disabled={isYearDisabled}
                          onClick={() => {
                            if (isYearDisabled) return;
                            const clamped = clampViewYearMonth(
                              y,
                              viewMonth,
                              min,
                              max,
                            );
                            setViewYear(clamped.year);
                            setViewMonth(clamped.month);
                            setCalendarView(
                              selectionMode === "month" ? "months" : "days",
                            );
                          }}
                          className={`py-2 text-xs font-medium rounded-xl transition-all ${
                            isYearDisabled
                              ? "text-slate-300 bg-slate-50/40 cursor-not-allowed pointer-events-none"
                              : isCurrent
                                ? "bg-indigo-600 text-white font-bold shadow-xs cursor-pointer"
                                : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 bg-slate-50/70 cursor-pointer"
                          }`}
                        >
                          {y}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bottom Actions Footer */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                {clearable && selectedDate ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer px-1 py-0.5 rounded"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={handleSelectToday}
                  disabled={isDateDisabled(todayYear, todayMonth, todayDay)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    isDateDisabled(todayYear, todayMonth, todayDay)
                      ? "text-slate-300 cursor-not-allowed"
                      : "text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                  }`}
                >
                  Today
                </button>
              </div>
            </div>,
            document.body,
          )}

        {/* Hint text */}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-slate-500">
            {hint}
          </p>
        )}

        {/* Error message */}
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

DatePicker.displayName = "DatePicker";

export default DatePicker;
