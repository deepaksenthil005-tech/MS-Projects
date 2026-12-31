"use client";

import React from "react";
import {
  BookOpen,
  Hourglass,
  CheckCircle2,
  XCircle,
  Ban,
  GraduationCap,
} from "lucide-react";
import { EnrolmentStatusDto } from "@/types/enrolment";
import { EnrolmentTabCounts } from "./LearningFilterBar";

export interface EnrolmentStatus {
  id?: number;
  name?: string;
}

export interface LearningPageHeaderProps {
  totalEnrolments: number;
  statuses: EnrolmentStatusDto[];
  counts?: EnrolmentTabCounts;
  enrolments?: {
    status: string;
  }[];
}

const STATUS_CONFIG: Record<
  string,
  { color: string; icon: React.ElementType }
> = {
  pending: {
    color: "text-amber-700",
    icon: Hourglass,
  },
  approved: {
    color: "text-emerald-700",
    icon: CheckCircle2,
  },
  rejected: {
    color: "text-rose-700",
    icon: XCircle,
  },
  cancelled: {
    color: "text-slate-600",
    icon: Ban,
  },
  completed: {
    color: "text-indigo-700",
    icon: GraduationCap,
  },
};

export const LearningPageHeader: React.FC<LearningPageHeaderProps> = ({
  totalEnrolments,
  statuses,
  counts,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/60">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Learning
        </h1>
        <p className="text-sm text-slate-500 mt-1 font-normal">
          Track your course enrolments and their approval status.
        </p>
      </div>

      <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-600 self-start sm:self-auto">
        <span className="flex items-center gap-1.5 text-indigo-700 font-bold">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          {totalEnrolments > 0 ? `${totalEnrolments} ` : ""}Enrolled
        </span>

        {statuses.map((status) => {
          const key = (status.name ?? "").toLowerCase();
          const config = STATUS_CONFIG[key] ?? {
            color: "text-slate-600",
            icon: GraduationCap,
          };

          const Icon = config.icon;
          const rawCount = counts?.[key];
          const hasCount = typeof rawCount === "number" && rawCount > 0;

          return (
            <React.Fragment key={status.id}>
              <span className="w-1 h-1 rounded-full bg-slate-300" />

              <span className={`flex items-center gap-1.5 ${config.color}`}>
                <Icon className="w-4 h-4" />
                <span>
                  {hasCount && <span className="font-bold mr-1">{rawCount}</span>}
                  {status.name}
                </span>
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default LearningPageHeader;
