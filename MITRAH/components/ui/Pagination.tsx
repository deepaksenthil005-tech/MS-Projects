"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  /** Noun used in the "Showing X–Y of Z {itemLabel}" summary. */
  itemLabel?: string;
  /** If true, renders the pagination controls even when totalPages <= 1. */
  alwaysShow?: boolean;
  /** If true, renders numbered page pills */
  showPageNumbers?: boolean;
  /** Visual style: "numbered" matches the directory footer with icon-only arrows and bordered 32px page pills. */
  variant?: "default" | "numbered";
}

const getPageNumbers = (current: number, total: number): (number | "…")[] => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, "…", total];
  }
  if (current >= total - 2) {
    return [1, "…", total - 3, total - 2, total - 1, total];
  }
  return [1, "…", current - 1, current, current + 1, "…", total];
};

/**
 * Compact prev/next pager with a "showing X–Y of Z" summary and optional page pills.
 */
export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  totalCount,
  pageSize,
  isLoading = false,
  onPageChange,
  itemLabel = "items",
  alwaysShow = false,
  showPageNumbers = false,
  variant = "default",
}) => {
  if (totalCount === 0) return null;
  if (!alwaysShow && totalPages <= 1) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);

  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, totalCount);

  const canPrev = safePage > 1;
  const canNext = safePage < safeTotalPages;
  const isNumbered = variant === "numbered";

  return (
    <div
      className={
        isNumbered
          ? "py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
          : "flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100"
      }
    >
      <div className="flex items-center gap-2">
        <p className="text-xs text-slate-500 font-medium text-center sm:text-left">
          {isNumbered ? (
            <>
              Showing <span className="font-bold text-slate-700">{from}</span> to{" "}
              <span className="font-bold text-slate-700">{to}</span> of{" "}
              <span className="font-bold text-slate-700">{totalCount}</span> {itemLabel}
            </>
          ) : isLoading ? (
            "Loading…"
          ) : (
            <>
              Showing <span className="font-bold text-slate-700">{from}</span>–
              <span className="font-bold text-slate-700">{to}</span> of{" "}
              <span className="font-bold text-slate-700">{totalCount}</span> {itemLabel}
            </>
          )}
        </p>
        {isNumbered && isLoading && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
            <Loader2 className="w-3 h-3 animate-spin" />
            Updating…
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          onClick={() => canPrev && onPageChange(safePage - 1)}
          disabled={!canPrev || isLoading}
          className={
            isNumbered
              ? "w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              : "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:bg-slate-50/80 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          }
          aria-label="Previous page"
        >
          <ChevronLeft className={isNumbered ? "w-4 h-4" : "w-3.5 h-3.5"} />
          {!isNumbered && <span className="hidden xs:inline">Prev</span>}
        </button>

        {isNumbered || (showPageNumbers && safeTotalPages > 1) ? (
          <div className="flex items-center gap-1 flex-wrap justify-center">
            {getPageNumbers(safePage, safeTotalPages).map((item, idx) =>
              item === "…" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className={
                    isNumbered
                      ? "w-8 text-center text-xs text-slate-400 select-none"
                      : "px-1 text-xs text-slate-400 select-none"
                  }
                >
                  {isNumbered ? "..." : "…"}
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item as number)}
                  disabled={isLoading}
                  className={`${
                    isNumbered ? "min-w-[32px] h-8" : "min-w-[30px] h-7"
                  } px-2 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed ${
                    safePage === item
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                      : "border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        ) : (
          <span className="text-xs font-semibold text-slate-700 px-2 select-none">
            Page <span className="text-indigo-600 font-bold">{safePage}</span> of {safeTotalPages}
          </span>
        )}

        <button
          type="button"
          onClick={() => canNext && onPageChange(safePage + 1)}
          disabled={!canNext || isLoading}
          className={
            isNumbered
              ? "w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              : "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:bg-slate-50/80 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          }
          aria-label="Next page"
        >
          {!isNumbered && <span className="hidden xs:inline">Next</span>}
          <ChevronRight className={isNumbered ? "w-4 h-4" : "w-3.5 h-3.5"} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
