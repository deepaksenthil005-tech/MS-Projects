"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, MapPin, RefreshCw, Plus } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import Button from "@/components/ui/Button";

export interface ScheduleClassHeaderProps {
  isFetching: boolean;
  onRefresh: () => void;
  onOpenCreate?: () => void;
  readOnly?: boolean;
  title?: string;
  description?: string;
  locationName?: string | null;
}

export const ScheduleClassHeader: React.FC<ScheduleClassHeaderProps> = ({
  isFetching,
  onRefresh,
  onOpenCreate,
  readOnly = false,
  title,
  description,
  locationName,
}) => {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const visibleLocationName = hasMounted ? locationName?.trim() : null;

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          <CalendarClock className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {title ?? (readOnly ? "Scheduled Classes" : "Schedule Classes")}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            {description ??
              (readOnly
                ? "View your assigned sessions, schedules, courses, and delivery details."
                : "Plan, manage, and track live and in-person class sessions.")}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 self-stretch sm:self-auto flex-wrap">
        {readOnly ? (
          <Tooltip
            content={visibleLocationName || "No mentor location assigned"}
          >
            <div
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-semibold flex-1 sm:flex-none"
              aria-label={`Mentor location: ${visibleLocationName || "not assigned"}`}
            >
              <MapPin className="w-4 h-4 text-slate-500" />
              <span>{visibleLocationName || "Location not assigned"}</span>
            </div>
          </Tooltip>
        ) : (
          <Tooltip content="Manage class locations">
            <Link
              href="/admin/locations"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition flex-1 sm:flex-none"
            >
              <MapPin className="w-4 h-4 text-slate-500" />
              <span>Locations</span>
            </Link>
          </Tooltip>
        )}

        <Tooltip content="Refresh scheduled classes">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            leftIcon={
              <RefreshCw
                className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
              />
            }
            className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 flex-1 sm:flex-none py-2.5"
            aria-label="Refresh scheduled classes"
          >
            Refresh
          </Button>
        </Tooltip>

        {!readOnly && onOpenCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenCreate}
            leftIcon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            className="flex-1 sm:flex-none py-2.5"
          >
            Schedule Class
          </Button>
        )}
      </div>
    </div>
  );
};

export default ScheduleClassHeader;
