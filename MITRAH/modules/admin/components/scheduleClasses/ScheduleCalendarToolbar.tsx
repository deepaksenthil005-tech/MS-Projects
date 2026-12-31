"use client";

import React, { createContext, useContext } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { ToolbarProps, View } from "react-big-calendar";
import DatePicker from "@/components/ui/DatePicker";
import Tooltip from "@/components/ui/Tooltip";
import { formatDateLabel } from "./ScheduleClassCalendarDayPanel";

export interface CalendarToolbarContextValue {
  selectedDate: string;
  readOnly: boolean;
  onPickDate: (isoDate: string) => void;
  filteredDate?: string;
  onApplyDateFilter?: (isoDate: string) => void;
  onClearDateFilter?: () => void;
  filteredClassTitle?: string;
  onClearClassFilter?: () => void;
  activeStatusName?: string | null;
  onToggleStatus?: (statusName: string) => void;
}

export const CalendarToolbarContext =
  createContext<CalendarToolbarContextValue>({
    selectedDate: "",
    readOnly: false,
    onPickDate: () => {},
  });

const STATUS_LEGEND = [
  { name: "Scheduled", dotClass: "bg-emerald-500", activeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { name: "Completed", dotClass: "bg-slate-500", activeClass: "bg-slate-100 text-slate-800 border-slate-300" },
  { name: "Cancelled", dotClass: "bg-rose-500", activeClass: "bg-rose-50 text-rose-700 border-rose-200" },
] as const;

const VIEW_LABELS: Record<View, string> = {
  month: "Month",
  week: "Week",
  day: "Day",
  agenda: "Agenda",
};

export const ScheduleCalendarToolbar: React.FC<ToolbarProps> = ({
  date,
  view,
  views,
  label,
  onNavigate,
  onView,
}) => {
  const {
    selectedDate,
    onPickDate,
    filteredDate,
    onApplyDateFilter,
    onClearDateFilter,
    filteredClassTitle,
    onClearClassFilter,
    activeStatusName,
    onToggleStatus,
  } = useContext(CalendarToolbarContext);

  const fallbackIso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const pickerValue = selectedDate || fallbackIso;

  return (
    <div className="mb-3 space-y-2.5">
      <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 xl:gap-2.5">
        {/* Left: Prev / Today / Next */}
        <div className="inline-flex items-center gap-0.5 xl:gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 shrink-0">
          <Tooltip content="Previous">
            <button
              type="button"
              onClick={() => onNavigate("PREV")}
              className="p-1 xl:p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-indigo-600 transition cursor-pointer"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </Tooltip>
          <button
            type="button"
            onClick={() => onNavigate("TODAY")}
            className="px-2 xl:px-3 py-1 rounded-lg bg-white text-indigo-600 text-xs xl:text-sm font-bold shadow-2xs hover:bg-indigo-50 transition cursor-pointer"
          >
            Today
          </button>
          <Tooltip content="Next">
            <button
              type="button"
              onClick={() => onNavigate("NEXT")}
              className="p-1 xl:p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-indigo-600 transition cursor-pointer"
              aria-label="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        {/* Middle: Clickable Date Label with DatePicker */}
        <div className="min-w-0 max-w-full flex-1 sm:flex-none lg:min-w-0 flex justify-end sm:justify-center">
          <DatePicker
            value={pickerValue}
            clearable={false}
            direction="down"
            selectionMode={
              view === "month" ? "month" : view === "week" ? "week" : "day"
            }
            onChange={(nextIso) => {
              if (nextIso) onPickDate(nextIso);
            }}
            trigger={({ open, toggle }) => (
              <Tooltip
                content={
                  view === "month"
                    ? "Pick a month"
                    : view === "week"
                      ? "Pick a week"
                      : "Pick a date"
                }
              >
                <button
                  type="button"
                  onClick={toggle}
                  aria-expanded={open}
                  aria-label="Select calendar date"
                  className={`inline-flex items-center gap-1.5 xl:gap-2 px-2 xl:px-3.5 py-1.5 rounded-xl border text-xs xl:text-sm font-extrabold transition cursor-pointer max-w-full ${
                    open
                      ? "border-indigo-400 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20"
                      : "border-slate-200/90 bg-white hover:bg-indigo-50/50 hover:border-indigo-300 text-slate-900 shadow-2xs"
                  }`}
                >
                  <CalendarDays className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-indigo-600 shrink-0" />
                  <span className="truncate">{label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                      open ? "rotate-180 text-indigo-600" : ""
                    }`}
                  />
                </button>
              </Tooltip>
            )}
          />
        </div>

        {/* Right: View Switcher Pills */}
        {views.length > 1 && (
          <div
            className="w-full sm:w-auto grid grid-cols-4 sm:inline-flex items-center gap-0.5 xl:gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 shrink-0"
            role="group"
            aria-label="Calendar view mode"
          >
            {views.map((v) => {
              const active = view === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => onView(v)}
                  aria-pressed={active}
                  className={`px-1.5 lg:px-2 xl:px-3 py-1 rounded-lg text-xs xl:text-sm font-bold transition cursor-pointer text-center ${
                    active
                      ? "bg-white text-indigo-600 border border-indigo-300 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 border border-transparent"
                  }`}
                >
                  {VIEW_LABELS[v] ?? v}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Status Legend (interactive when filter handler is provided) */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 px-1 text-xs font-semibold text-slate-500">
        {STATUS_LEGEND.map((item) => {
          const isActive = activeStatusName === item.name;
          if (!onToggleStatus) {
            return (
              <span
                key={item.name}
                className="inline-flex items-center gap-1.5 mr-1.5"
              >
                <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
                {item.name}
              </span>
            );
          }
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onToggleStatus(item.name)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition cursor-pointer ${
                isActive
                  ? item.activeClass
                  : activeStatusName
                    ? "border-transparent opacity-55 hover:opacity-100 hover:bg-slate-100"
                    : "border-transparent hover:bg-slate-100 hover:text-slate-700"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
        {activeStatusName && onToggleStatus && (
          <button
            type="button"
            onClick={() => onToggleStatus(activeStatusName)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          {filteredClassTitle && onClearClassFilter && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-violet-200 bg-violet-50 text-violet-700 max-w-[220px]">
              <span className="truncate">Class: {filteredClassTitle}</span>
              <Tooltip content="Show all sessions">
                <button
                  type="button"
                  onClick={onClearClassFilter}
                  aria-label="Clear specific class filter"
                  className="p-0.5 rounded-full hover:bg-violet-100 text-violet-600 hover:text-violet-900 transition cursor-pointer shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </Tooltip>
            </div>
          )}
          {filteredDate && onClearDateFilter ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700">
              <CalendarDays className="w-3 h-3 shrink-0" />
              <span>Filtered: {formatDateLabel(filteredDate)}</span>
              <Tooltip content="Clear date filter">
                <button
                  type="button"
                  onClick={onClearDateFilter}
                  aria-label="Clear specific date filter"
                  className="p-0.5 rounded-full hover:bg-indigo-100 text-indigo-600 hover:text-indigo-900 transition cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </Tooltip>
            </div>
          ) : (
            onApplyDateFilter &&
            selectedDate && (
              <Tooltip content={`Filter calendar to ${formatDateLabel(selectedDate)}`}>
                <button
                  type="button"
                  onClick={() => onApplyDateFilter(selectedDate)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/70 text-slate-600 hover:text-indigo-700 transition cursor-pointer"
                >
                  <CalendarDays className="w-3 h-3 text-indigo-500" />
                  <span>Filter {formatDateLabel(selectedDate)}</span>
                </button>
              </Tooltip>
            )
          )}
        </div>
      </div>
    </div>
  );
};
