"use client";

import React from "react";
import { BookOpenCheck, RefreshCw } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrollmentHeaderProps {
  isFetching: boolean;
  onRefresh: () => void;
}

export const EnrollmentHeader: React.FC<EnrollmentHeaderProps> = ({
  isFetching,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          <BookOpenCheck className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Approve Enrollments
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            Review, filter, and approve or reject student course enrollment
            requests.
          </p>
        </div>
      </div>

      {/* Refresh button */}
      <Tooltip content="Refresh requests">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer self-start sm:self-auto disabled:opacity-50"
          aria-label="Refresh requests"
        >
          <RefreshCw
            className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
          />
          <span>Refresh</span>
        </button>
      </Tooltip>
    </div>
  );
};

export default EnrollmentHeader;
