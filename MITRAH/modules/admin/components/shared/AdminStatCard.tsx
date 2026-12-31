"use client";

import React from "react";
import AnimatedStatValue from "@/components/ui/AnimatedStatValue";

export type StatTone =
  | "indigo"
  | "emerald"
  | "amber"
  | "violet"
  | "slate"
  | "rose";

const TONE_CLASSES: Record<StatTone, string> = {
  indigo: "bg-indigo-100 text-indigo-600",
  emerald: "bg-emerald-100 text-emerald-600",
  amber: "bg-amber-100 text-amber-600",
  violet: "bg-violet-100 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
  rose: "bg-rose-100 text-rose-600",
};

export interface AdminStatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone?: StatTone;
}

/**
 * Summary KPI card for admin pages with animated numeric value.
 */
export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  icon,
  label,
  value,
  tone = "indigo",
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center gap-3.5">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONE_CLASSES[tone]}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
          <AnimatedStatValue value={value} />
        </p>
      </div>
    </div>
  );
};

export default AdminStatCard;
