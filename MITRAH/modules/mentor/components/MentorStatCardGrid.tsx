"use client";

import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import AnimatedStatValue from "@/components/ui/AnimatedStatValue";

export interface MentorStatCardItem {
  label: string;
  value: number;
  icon: LucideIcon;
  iconBg: string;
  sub?: string;
  subClassName?: string;
  href?: string;
  spanClassName?: string;
}

export interface MentorStatCardGridProps {
  items: MentorStatCardItem[];
  columnsClassName?: string;
}

/**
 * Dashboard KPI card grid matching AdminOverview's icon-first card layout.
 */
export const MentorStatCardGrid: React.FC<MentorStatCardGridProps> = ({
  items,
  columnsClassName = "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
}) => {
  return (
    <div className={`grid auto-rows-fr ${columnsClassName} gap-4`}>
      {items.map((item) => {
        const Icon = item.icon;
        const body = (
          <>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${item.iconBg}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500 font-medium truncate group-hover:text-indigo-600 transition-colors">
                {item.label}
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5 leading-none tabular-nums">
                <AnimatedStatValue value={item.value} />
              </p>
              {item.sub && (
                <p
                  className={`text-xs mt-1 font-medium truncate ${
                    item.subClassName || "text-emerald-600"
                  }`}
                >
                  {item.sub}
                </p>
              )}
            </div>
          </>
        );

        const baseCardClass = `group h-full min-h-[132px] bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm ${
          item.spanClassName || ""
        }`;

        if (item.href) {
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`${baseCardClass} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-200 cursor-pointer`}
            >
              {body}
            </Link>
          );
        }

        return (
          <div key={item.label} className={baseCardClass}>
            {body}
          </div>
        );
      })}
    </div>
  );
};

export default MentorStatCardGrid;
