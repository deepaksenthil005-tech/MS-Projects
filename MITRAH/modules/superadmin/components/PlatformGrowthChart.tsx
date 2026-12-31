"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, Building2, TrendingUp, Users } from "lucide-react";
import Card from "@/components/ui/Card";
import type { MonthlyGrowthItem } from "@/services/dashboard";

type GrowthView = "combined" | "users" | "academies";

export interface PlatformGrowthChartProps {
  userGrowth: MonthlyGrowthItem[];
  academyGrowth: MonthlyGrowthItem[];
  loading: boolean;
}

interface MergedMonthPoint {
  month: string;
  users: number;
  academies: number;
}

function computeNiceScale(maxValue: number): { max: number; ticks: number[] } {
  if (maxValue <= 0) {
    return { max: 4, ticks: [4, 3, 2, 1, 0] };
  }
  const step = Math.max(1, Math.ceil(maxValue / 4));
  const max = step * 4;
  return {
    max,
    ticks: [max, step * 3, step * 2, step, 0],
  };
}

/**
 * Interactive platform growth chart displaying monthly user growth and
 * academy registration trends from GET /api/v1/Dashboard/superadmin/overview.
 */
export const PlatformGrowthChart: React.FC<PlatformGrowthChartProps> = ({
  userGrowth,
  academyGrowth,
  loading,
}) => {
  const [view, setView] = useState<GrowthView>("combined");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const mergedSeries = useMemo<MergedMonthPoint[]>(() => {
    const map = new Map<string, MergedMonthPoint>();
    const order: string[] = [];

    for (const item of userGrowth) {
      if (!map.has(item.month)) {
        order.push(item.month);
        map.set(item.month, { month: item.month, users: 0, academies: 0 });
      }
      map.get(item.month)!.users = item.value;
    }

    for (const item of academyGrowth) {
      if (!map.has(item.month)) {
        order.push(item.month);
        map.set(item.month, { month: item.month, users: 0, academies: 0 });
      }
      map.get(item.month)!.academies = item.value;
    }

    return order.map((m) => map.get(m)!);
  }, [userGrowth, academyGrowth]);

  const totalUsersInPeriod = useMemo(
    () => mergedSeries.reduce((sum, p) => sum + p.users, 0),
    [mergedSeries],
  );
  const totalAcademiesInPeriod = useMemo(
    () => mergedSeries.reduce((sum, p) => sum + p.academies, 0),
    [mergedSeries],
  );

  const rawMax = useMemo(() => {
    return mergedSeries.reduce((acc, p) => {
      if (view === "users") return Math.max(acc, p.users);
      if (view === "academies") return Math.max(acc, p.academies);
      return Math.max(acc, p.users, p.academies);
    }, 0);
  }, [mergedSeries, view]);

  const { max: scaleMax, ticks } = useMemo(
    () => computeNiceScale(rawMax),
    [rawMax],
  );

  const hasData = mergedSeries.some((p) =>
    view === "users"
      ? p.users > 0
      : view === "academies"
        ? p.academies > 0
        : p.users > 0 || p.academies > 0,
  );

  const tabs: { id: GrowthView; label: string }[] = [
    { id: "combined", label: "Combined" },
    { id: "users", label: "Users" },
    { id: "academies", label: "Academies" },
  ];

  return (
    <Card className="border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Platform Growth Trends
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Monthly user signups &amp; academy registrations
            </p>
          </div>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
          {tabs.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Pills + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          {view !== "academies" && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              User Growth
            </span>
          )}
          {view !== "users" && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Academy Registrations
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold">
          {view !== "academies" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              <Users className="w-3 h-3" />
              {totalUsersInPeriod.toLocaleString()} users
            </span>
          )}
          {view !== "users" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
              <Building2 className="w-3 h-3" />
              {totalAcademiesInPeriod.toLocaleString()} academies
            </span>
          )}
        </div>
      </div>

      {/* Chart Area */}
      {loading ? (
        <div className="h-56 flex items-end gap-4 pt-6 pb-2 px-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex-1 flex items-end justify-center gap-1.5 h-full animate-pulse"
            >
              <div
                className="w-4 rounded-t-md bg-slate-100"
                style={{ height: `${35 + ((idx * 17) % 50)}%` }}
              />
              <div
                className="w-4 rounded-t-md bg-slate-100"
                style={{ height: `${20 + ((idx * 13) % 45)}%` }}
              />
            </div>
          ))}
        </div>
      ) : !hasData || mergedSeries.length === 0 ? (
        <div className="h-56 flex flex-col items-center justify-center text-center text-slate-400 gap-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
          <BarChart3 className="w-6 h-6 text-slate-300" />
          <p className="text-xs font-medium">
            No growth activity recorded in this period.
          </p>
        </div>
      ) : (
        <div className="relative h-56 flex flex-col justify-end">
          <div className="relative flex-1 flex">
            {/* Y-Axis Ticks */}
            <div className="flex flex-col justify-between pr-3 pb-6 text-[10px] font-semibold text-slate-400 select-none tabular-nums">
              {ticks.map((tick) => (
                <span key={tick} className="leading-none">
                  {tick}
                </span>
              ))}
            </div>

            {/* Gridlines + Bars */}
            <div className="relative flex-1 flex flex-col">
              <div className="relative flex-1">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {ticks.map((tick) => (
                    <div
                      key={tick}
                      className="w-full border-b border-dashed border-slate-200/80"
                    />
                  ))}
                </div>

                <div className="relative z-10 h-full flex items-end justify-around gap-2 px-1">
                  {mergedSeries.map((point, idx) => {
                    const usersH = (point.users / scaleMax) * 100;
                    const academiesH = (point.academies / scaleMax) * 100;
                    const isHovered = hoveredIdx === idx;

                    return (
                      <div
                        key={point.month}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className={`relative flex-1 h-full flex items-end justify-center gap-1.5 rounded-t-xl transition-colors cursor-pointer ${
                          isHovered ? "bg-slate-50/80" : ""
                        }`}
                      >
                        {isHovered && (
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 whitespace-nowrap rounded-xl bg-slate-900 text-white px-3 py-2 text-[11px] shadow-xl pointer-events-none">
                            <p className="font-bold text-slate-200 mb-1">
                              {point.month}
                            </p>
                            <div className="space-y-0.5">
                              {view !== "academies" && (
                                <p className="flex items-center justify-between gap-3">
                                  <span className="text-indigo-300">Users:</span>
                                  <span className="font-bold tabular-nums">
                                    {point.users.toLocaleString()}
                                  </span>
                                </p>
                              )}
                              {view !== "users" && (
                                <p className="flex items-center justify-between gap-3">
                                  <span className="text-emerald-300">
                                    Academies:
                                  </span>
                                  <span className="font-bold tabular-nums">
                                    {point.academies.toLocaleString()}
                                  </span>
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {view !== "academies" && (
                          <div className="flex flex-col items-center justify-end h-full">
                            {point.users > 0 && (
                              <span className="text-[10px] font-bold text-indigo-600 mb-1 tabular-nums">
                                {point.users}
                              </span>
                            )}
                            <div
                              className={`rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-500 transition-all duration-300 ${
                                view === "users" ? "w-7 sm:w-9" : "w-3.5 sm:w-5"
                              } ${isHovered ? "brightness-110 shadow-sm" : ""}`}
                              style={{
                                height: `${point.users > 0 ? Math.max(8, usersH) : 0}%`,
                              }}
                            />
                          </div>
                        )}

                        {view !== "users" && (
                          <div className="flex flex-col items-center justify-end h-full">
                            {point.academies > 0 && (
                              <span className="text-[10px] font-bold text-emerald-600 mb-1 tabular-nums">
                                {point.academies}
                              </span>
                            )}
                            <div
                              className={`rounded-t-lg bg-gradient-to-t from-emerald-500 to-teal-400 transition-all duration-300 ${
                                view === "academies"
                                  ? "w-7 sm:w-9"
                                  : "w-3.5 sm:w-5"
                              } ${isHovered ? "brightness-110 shadow-sm" : ""}`}
                              style={{
                                height: `${point.academies > 0 ? Math.max(8, academiesH) : 0}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* X-Axis Labels */}
              <div className="h-6 flex items-center justify-around px-1 pt-2 text-[11px] font-semibold text-slate-500">
                {mergedSeries.map((point, idx) => (
                  <span
                    key={point.month}
                    className={`text-center flex-1 transition-colors ${
                      hoveredIdx === idx ? "text-indigo-600 font-bold" : ""
                    }`}
                  >
                    {point.month}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default PlatformGrowthChart;
