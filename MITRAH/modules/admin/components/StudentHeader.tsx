"use client";

import React from "react";
import { Users, RefreshCw, UserPlus, UserCheck } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface StudentHeaderProps {
  entityType?: "student" | "mentor";
  isFetching: boolean;
  onRefresh: () => void;
  onOpenAddStudent?: () => void;
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  entityType = "student",
  isFetching,
  onRefresh,
  onOpenAddStudent,
}) => {
  const isMentor = entityType === "mentor";
  const Icon = isMentor ? UserCheck : Users;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          <Icon className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {isMentor ? "Mentors" : "Students"}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            {isMentor
              ? "Manage mentor profiles, class locations, and account status."
              : "Manage student accounts, review registrations, and track approvals."}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 sm:gap-2.5 self-start sm:self-auto flex-wrap">
        <Tooltip content="Refresh list">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer disabled:opacity-50"
            aria-label="Refresh list"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
            />
            <span>Refresh</span>
          </button>
        </Tooltip>

        {onOpenAddStudent && (
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/25 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4 stroke-[2.2]" />
            <span>{isMentor ? "Add Mentor" : "Add Student"}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default StudentHeader;
