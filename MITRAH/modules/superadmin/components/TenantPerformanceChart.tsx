"use client";

import React, { useMemo, useState } from "react";
import { TrendingUp, Building2 } from "lucide-react";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import type { TenantDto } from "@/types/tenant";
import { buildMonthlyTenantSeries } from "../utils/tenantDisplay";

type ChartWindow = "6m" | "3m";

const WINDOW_OPTIONS: DropdownOption<ChartWindow>[] = [
  { label: "Last 6 Months", value: "6m" },
  { label: "Last 3 Months", value: "3m" },
];

export interface TenantPerformanceChartProps {
  tenants: TenantDto[];
  loading: boolean;
  referenceTimeMs: number | null;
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
 * Grouped monthly bar chart visualizing tenant onboarding and active/inactive breakdown
 * derived directly from the GET /api/v1/Tenant API response.
 */
export const TenantPerformanceChart: React.FC<TenantPerformanceChartProps> = ({
  tenants,
  loading,
  referenceTimeMs,
}) => {
  const [windowRange, setWindowRange] = useState<ChartWindow>("6m");
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const series = useMemo(() => {
    const monthsCount = windowRange === "3m" ? 3 : 6;
    const refDate =
      referenceTimeMs !== null ? new Date(referenceTimeMs) : new Date(0);
    if (referenceTimeMs === null) return [];
    return buildMonthlyTenantSeries(tenants, monthsCount, refDate);
  }, [tenants, windowRange, referenceTimeMs]);

  const rawMax = useMemo(
    () =>
      series.reduce(
        (acc, point) =>
          Math.max(acc, point.total, point.active, point.inactive),
        0,
      ),
    [series],
  );
  const { max: scaleMax, ticks } = useMemo(
    () => computeNiceScale(rawMax),
    [rawMax],
  );

  const hasData = series.some((item) => item.total > 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Tenant Onboarding
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              Monthly breakdown from directory
            </p>
          </div>
        </div>

        <Dropdown<ChartWindow>
          value={windowRange}
          onChange={setWindowRange}
          options={WINDOW_OPTIONS}
          size="sm"
          align="right"
          buttonClassName="h-8 px-3 py-1 text-xs bg-slate-50 border-slate-200"
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 mb-5">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
          Total Onboarded
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
          Active
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
          Inactive
        </span>
      </div>

      {/* Chart Plot Area */}
      {loading || referenceTimeMs === null ? (
        <div className="h-52 flex items-end gap-4 pt-6 pb-2 px-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex-1 flex items-end justify-center gap-1.5 h-full animate-pulse"
            >
              <div
                className="w-3 rounded-t-md bg-slate-100"
                style={{ height: `${40 + ((idx * 17) % 45)}%` }}
              />
              <div
                className="w-3 rounded-t-md bg-slate-100"
                style={{ height: `${30 + ((idx * 13) % 45)}%` }}
              />
              <div
                className="w-3 rounded-t-md bg-slate-100"
                style={{ height: `${18 + ((idx * 11) % 35)}%` }}
              />
            </div>
          ))}
        </div>
      ) : !hasData ? (
        <div className="h-52 flex flex-col items-center justify-center text-center text-slate-400 gap-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
          <Building2 className="w-6 h-6 text-slate-300" />
          <p className="text-xs font-medium">
            No tenant onboarding activity in this period.
          </p>
        </div>
      ) : (
        <div className="relative h-52 flex flex-col justify-end">
          <div className="relative flex-1 flex">
            {/* Y-Axis ticks */}
            <div className="flex flex-col justify-between pr-3 pb-6 text-[10px] font-semibold text-slate-400 select-none tabular-nums">
              {ticks.map((tick) => (
                <span key={tick} className="leading-none">
                  {tick}
                </span>
              ))}
            </div>

            {/* Gridlines + Grouped Bars */}
            <div className="relative flex-1 flex flex-col">
              <div className="relative flex-1">
                {/* Horizontal gridlines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {ticks.map((tick) => (
                    <div
                      key={tick}
                      className="w-full border-b border-dashed border-slate-200/80"
                    />
                  ))}
                </div>

                {/* Bar Groups */}
                <div className="relative z-10 h-full flex items-end justify-around gap-2 px-1">
                  {series.map((point) => {
                    const totalH = (point.total / scaleMax) * 100;
                    const activeH = (point.active / scaleMax) * 100;
                    const inactiveH = (point.inactive / scaleMax) * 100;
                    const isHovered = hoveredKey === point.key;

                    return (
                      <div
                        key={point.key}
                        onMouseEnter={() => setHoveredKey(point.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        className="relative flex-1 h-full flex items-end justify-center gap-1 sm:gap-1.5 group cursor-pointer"
                      >
                        {isHovered && (
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 whitespace-nowrap rounded-xl bg-slate-900 text-white px-2.5 py-1.5 text-[11px] shadow-lg pointer-events-none">
                            <p className="font-bold text-slate-200 mb-0.5">
                              {point.label}
                            </p>
                            <p>
                              Total:{" "}
                              <span className="font-bold">{point.total}</span> ·
                              Active:{" "}
                              <span className="font-bold text-violet-300">
                                {point.active}
                              </span>{" "}
                              · Inactive:{" "}
                              <span className="font-bold text-teal-300">
                                {point.inactive}
                              </span>
                            </p>
                          </div>
                        )}

                        <div
                          className="w-2.5 sm:w-3.5 rounded-t-md bg-gradient-to-t from-indigo-600 to-blue-500 transition-all duration-300 group-hover:brightness-110"
                          style={{
                            height: `${Math.max(point.total > 0 ? 8 : 0, totalH)}%`,
                          }}
                        />
                        <div
                          className="w-2.5 sm:w-3.5 rounded-t-md bg-gradient-to-t from-violet-600 to-purple-400 transition-all duration-300 group-hover:brightness-110"
                          style={{
                            height: `${Math.max(point.active > 0 ? 8 : 0, activeH)}%`,
                          }}
                        />
                        <div
                          className="w-2.5 sm:w-3.5 rounded-t-md bg-gradient-to-t from-teal-500 to-cyan-400 transition-all duration-300 group-hover:brightness-110"
                          style={{
                            height: `${Math.max(point.inactive > 0 ? 8 : 0, inactiveH)}%`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* X-Axis Labels */}
              <div className="h-6 flex items-center justify-around px-1 pt-2 text-[11px] font-semibold text-slate-500">
                {series.map((point) => (
                  <span key={point.key} className="text-center flex-1">
                    {point.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantPerformanceChart;
