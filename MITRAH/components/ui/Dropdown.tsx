"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import { ChevronDown, Check, Loader2, X } from "lucide-react";
import { createPortal } from "react-dom";
import Tooltip from "./Tooltip";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  tooltip?: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface DropdownProps<T extends string = string> {
  options?: DropdownOption<T>[];
  value?: T;
  selectedLabel?: string;
  onChange?: (value: T) => void;
  placeholder?: string;
  label?: string;
  leftIcon?: React.ReactNode;
  variant?: "default" | "subtle" | "bordered";
  size?: "sm" | "md" | "lg";
  align?: "left" | "right";
  fullWidth?: boolean;
  className?: string;
  menuClassName?: string;
  optionClassName?: string;
  buttonClassName?: string;
  disabled?: boolean;
  error?: string | boolean;
  direction?: "down" | "up" | "auto";
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  isOptionsLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  emptyMessage?: string;
  /**
   * Custom trigger element. If provided, overrides default trigger button.
   */
  trigger?: React.ReactNode | ((isOpen: boolean) => React.ReactNode);
  /**
   * Custom menu content. If provided, overrides standard options list.
   */
  children?: React.ReactNode | ((close: () => void) => React.ReactNode);
}

export function Dropdown<T extends string = string>({
  options,
  value,
  selectedLabel,
  onChange,
  placeholder = "Select an option",
  label,
  leftIcon,
  variant = "default",
  size = "md",
  align = "right",
  fullWidth = false,
  className = "",
  menuClassName = "",
  optionClassName = "",
  buttonClassName = "",
  disabled = false,
  error,
  direction = "auto",
  searchable = false,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  isOptionsLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  emptyMessage = "No options found",
  trigger,
  children,
}: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [cachedOption, setCachedOption] = useState<DropdownOption<T> | null>(
    null,
  );
  const listboxId = useId();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const onSearchChangeRef = useRef(onSearchChange);
  const [menuPosition, setMenuPosition] = useState<React.CSSProperties | null>(
    null,
  );

  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  // Focus search input when opening a searchable dropdown
  useEffect(() => {
    if (!isOpen || !searchable) return;
    const frameId = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [isOpen, searchable]);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !menuRef.current?.contains(e.target as Node)
      ) {
        if (searchable) {
          onSearchChangeRef.current?.("");
        }
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (searchable) {
          onSearchChangeRef.current?.("");
        }
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, searchable]);

  useEffect(() => {
    if (!isOpen || !dropdownRef.current) {
      setMenuPosition(null);
      return;
    }
    const updatePosition = () => {
      if (!dropdownRef.current) return;

      const rect = dropdownRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const shouldOpenUpward =
        direction === "up" ||
        (direction === "auto" && spaceBelow < 220 && spaceAbove > spaceBelow);
      setMenuPosition({
        position: "fixed",
        top: shouldOpenUpward ? undefined : rect.bottom + 8,
        bottom: shouldOpenUpward
          ? window.innerHeight - rect.top + 8
          : undefined,
        right: align === "right" ? window.innerWidth - rect.right : undefined,
        left: align === "left" ? rect.left : undefined,
        width: fullWidth ? rect.width : undefined,
        zIndex: 99999,
      });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, direction, align, fullWidth]);

  const selectedOption =
    options?.find((opt) => opt.value === value) ??
    (value && cachedOption?.value === value ? cachedOption : undefined);
  const displayLabel =
    selectedOption?.label ?? (value ? selectedLabel : undefined);

  const handleOptionsScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore || isLoadingMore || !onLoadMore) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop - clientHeight < 32) {
      onLoadMore();
    }
  };

  // Size configurations
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs rounded-xl",
    md: "px-3.5 py-2 text-xs sm:text-sm rounded-xl",
    lg: "px-4 py-2.5 text-sm sm:text-base rounded-2xl",
  };

  // Variant styles
  const variantStyles = {
    default:
      "bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50/50 shadow-2xs",
    subtle:
      "bg-slate-100/80 border-transparent text-slate-700 hover:bg-slate-200/70",
    bordered:
      "bg-white border-indigo-200 text-indigo-700 hover:border-indigo-300 shadow-2xs",
  };

  const handleSelect = (optionValue: T) => {
    const matched = options?.find((opt) => opt.value === optionValue);
    if (matched) {
      setCachedOption(matched);
    }
    if (onChange) {
      onChange(optionValue);
    }
    if (searchable) {
      onSearchChange?.("");
    }
    searchInputRef.current?.blur();
    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className={`relative inline-block ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {label && (
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      {trigger ? (
        <div
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          className="cursor-pointer"
        >
          {typeof trigger === "function" ? trigger(isOpen) : trigger}
        </div>
      ) : searchable ? (
        <div
          role="combobox"
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-disabled={disabled}
          onClick={() => {
            if (disabled) return;
            if (!isOpen) {
              setIsOpen(true);
            }
            searchInputRef.current?.focus();
          }}
          className={`w-full flex items-center justify-between gap-2 font-medium border transition-all duration-200 select-none ${
            error
              ? "border-rose-400 ring-1 ring-rose-500/20 focus-within:ring-2 focus-within:ring-rose-500/20"
              : isOpen
                ? "ring-2 ring-indigo-500/20 border-indigo-400"
                : ""
          } ${variantStyles[variant]} ${sizeClasses[size]} ${
            disabled
              ? "!bg-slate-100/85 !border-slate-200 cursor-not-allowed"
              : "cursor-text"
          } ${buttonClassName}`}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {leftIcon && (
              <span className="text-slate-400 shrink-0">{leftIcon}</span>
            )}
            {selectedOption?.icon && !isOpen && (
              <span className="shrink-0">{selectedOption.icon}</span>
            )}
            <input
              ref={searchInputRef}
              type="text"
              disabled={disabled}
              readOnly={!isOpen}
              value={isOpen ? searchValue : (displayLabel ?? "")}
              placeholder={
                isOpen
                  ? displayLabel || searchPlaceholder || placeholder
                  : placeholder
              }
              onFocus={() => {
                if (!disabled && !isOpen) {
                  setIsOpen(true);
                }
              }}
              onChange={(e) => {
                if (isOpen) {
                  onSearchChange?.(e.target.value);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                } else if (e.key === "Escape") {
                  e.stopPropagation();
                  onSearchChange?.("");
                  setIsOpen(false);
                  searchInputRef.current?.blur();
                } else if (e.key === "Tab") {
                  onSearchChange?.("");
                  setIsOpen(false);
                }
              }}
              className={`w-full min-w-0 bg-transparent outline-none truncate font-medium text-slate-800 placeholder:font-normal ${
                disabled
                  ? "placeholder:text-slate-500 text-slate-500"
                  : isOpen && displayLabel
                    ? "placeholder:text-slate-500"
                    : "placeholder:text-slate-400"
              } ${disabled ? "cursor-not-allowed" : isOpen ? "cursor-text" : "cursor-pointer"}`}
            />
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isOpen && searchValue && (
              <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label="Clear search"
                onClick={(e) => {
                  e.stopPropagation();
                  onSearchChange?.("");
                  searchInputRef.current?.focus();
                }}
                className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={isOpen ? "Close dropdown" : "Open dropdown"}
              onClick={(e) => {
                e.stopPropagation();
                if (disabled) return;
                if (isOpen) {
                  onSearchChange?.("");
                  setIsOpen(false);
                  searchInputRef.current?.blur();
                } else {
                  setIsOpen(true);
                  searchInputRef.current?.focus();
                }
              }}
              className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer flex items-center justify-center"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-indigo-600" : ""
                }`}
              />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`w-full flex items-center justify-between gap-2.5 font-medium border transition-all duration-200 cursor-pointer select-none focus:outline-none focus:ring-2 ${
            error
              ? "border-rose-400 focus:ring-rose-500/20 ring-1 ring-rose-500/20"
              : isOpen
                ? "ring-2 ring-indigo-500/20 border-indigo-400"
                : ""
          } ${variantStyles[variant]} ${sizeClasses[size]} ${
            disabled
              ? "!bg-slate-100/85 !border-slate-200 cursor-not-allowed"
              : ""
          } ${buttonClassName}`}
        >
          <div className="flex items-center gap-2 truncate">
            {leftIcon && (
              <span className="text-slate-400 shrink-0">{leftIcon}</span>
            )}
            {selectedOption?.icon && (
              <span className="shrink-0">{selectedOption.icon}</span>
            )}
            <span
              className={`truncate ${
                disabled
                  ? "text-slate-500 font-normal"
                  : !displayLabel
                    ? "text-slate-400 font-normal"
                    : "text-slate-800"
              }`}
            >
              {displayLabel || placeholder}
            </span>
          </div>

          <ChevronDown
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-indigo-600" : ""
            }`}
          />
        </button>
      )}

      {typeof error === "string" && error && (
        <p
          id={`${listboxId}-error`}
          role="alert"
          aria-live="polite"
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

      {/* Dropdown Menu Popover */}
      {isOpen &&
        menuPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={menuPosition}
            className={`fixed z-[99999] min-w-[170px] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-1.5 animate-card-enter backdrop-blur-md overflow-hidden ${
              menuClassName
            }`}
          >
            {/* Custom children or standard options */}
            {children ? (
              typeof children === "function" ? (
                children(() => setIsOpen(false))
              ) : (
                children
              )
            ) : (
              <div>
                <div
                  id={listboxId}
                  onScroll={handleOptionsScroll}
                  className={`${
                    searchable ? "max-h-40" : "max-h-60"
                  } overflow-y-auto space-y-0.5`}
                  role="listbox"
                >
                  {isOptionsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-5 text-xs font-medium text-slate-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                      <span>Loading options...</span>
                    </div>
                  ) : !options || options.length === 0 ? (
                    <div className="py-5 text-center text-xs font-medium text-slate-400">
                      {emptyMessage}
                    </div>
                  ) : (
                    <>
                      {options.map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                          <Tooltip
                            key={opt.value}
                            content={opt.tooltip ?? opt.label}
                            position="right"
                          >
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              disabled={opt.disabled}
                              onClick={() =>
                                !opt.disabled && handleSelect(opt.value)
                              }
                              className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-left cursor-pointer ${
                                isSelected
                                  ? "bg-indigo-50 text-indigo-700 font-bold"
                                  : "text-slate-700 hover:bg-slate-100/70 hover:text-slate-900"
                              } ${opt.disabled ? "opacity-40 cursor-not-allowed" : ""} ${optionClassName}`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                {opt.icon && (
                                  <span className="shrink-0">{opt.icon}</span>
                                )}
                                <span className="truncate">{opt.label}</span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {opt.badge && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                    {opt.badge}
                                  </span>
                                )}
                                {isSelected && (
                                  <Check className="w-4 h-4 text-indigo-600 stroke-[2.5]" />
                                )}
                              </div>
                            </button>
                          </Tooltip>
                        );
                      })}

                      {isLoadingMore && (
                        <div className="flex items-center justify-center gap-1.5 py-2 text-[11px] font-medium text-slate-400">
                          <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
                          <span>Loading more...</span>
                        </div>
                      )}

                      {hasMore && !isLoadingMore && onLoadMore && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onLoadMore();
                          }}
                          className="w-full py-1.5 text-center text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50/70 rounded-lg transition-colors cursor-pointer"
                        >
                          Load more
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default Dropdown;
