"use client";

import { useMemo, useState } from "react";
import { BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { EnrollmentOverviewItem } from "@/services/dashboard";

type ChartMode = "area" | "bar";

interface EnrollmentOverviewChartProps {
  data: EnrollmentOverviewItem[];
  loading: boolean;
  title?: string;
  mode?: ChartMode;
  defaultMode?: ChartMode;
  singularLabel?: string;
  pluralLabel?: string;
  emptyMessage?: string;
  headerExtra?: React.ReactNode;
  showModeToggle?: boolean;
  className?: string;
}

interface ChartPoint {
  month: string;
  value: number;
  x: number; // 0..100 percentage
  yPct: number; // 0..100 height percentage from bottom
  svgY: number; // 0..100 SVG y coordinate from top
  delta: number | null;
  deltaPct: number | null;
}

/**
 * Computes a clean, human-readable Y-axis scale with 4 evenly spaced intervals.
 */
function getNiceScale(rawMax: number): { max: number; ticks: number[] } {
  if (rawMax <= 0) {
    return { max: 8, ticks: [8, 6, 4, 2, 0] };
  }

  const roughStep = rawMax / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const normalized = roughStep / magnitude;
  const niceNorms = [1, 1.5, 2, 2.5, 5, 10];
  const niceNorm = niceNorms.find((n) => n >= normalized) ?? 10;
  const step = Math.max(1, Math.ceil(niceNorm * magnitude));
  const max = step * 4;

  return {
    max,
    ticks: [max, step * 3, step * 2, step, 0],
  };
}

/**
 * Builds a monotone cubic Bezier SVG path so the curve stays smooth
 * without overshooting below the 0 baseline or above peaks.
 */
function buildMonotonePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x},${points[0].y}`;

  const n = points.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    slopes.push(dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  // Fritsch-Carlson clamping to preserve monotonicity
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(slopes[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slopes[i];
      const b = tangents[i + 1] / slopes[i];
      const sq = a * a + b * b;
      if (sq > 9) {
        const tau = 3 / Math.sqrt(sq);
        tangents[i] = tau * a * slopes[i];
        tangents[i + 1] = tau * b * slopes[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = (p1.x - p0.x) / 3;
    const cp1x = p0.x + dx;
    const cp1y = Math.max(0, Math.min(100, p0.y + tangents[i] * dx));
    const cp2x = p1.x - dx;
    const cp2y = Math.max(0, Math.min(100, p1.y - tangents[i + 1] * dx));
    d += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
  }

  return d;
}

export default function EnrollmentOverviewChart({
  data,
  loading,
  title = "Enrollment overview",
  mode: controlledMode,
  defaultMode = "area",
  singularLabel = "enrollment",
  pluralLabel = "enrollments",
  emptyMessage = "No enrollment data available.",
  headerExtra,
  showModeToggle = true,
  className = "lg:col-span-7",
}: EnrollmentOverviewChartProps) {
  const [internalMode, setInternalMode] = useState<ChartMode>(defaultMode);
  const mode = controlledMode ?? internalMode;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const {
    points,
    ticks,
    totalEnrollments,
    avgEnrollments,
    peakMonth,
    latestTrendPct,
    linePath,
    areaPath,
  } = useMemo(() => {
    const rawMax = data.length ? Math.max(...data.map((d) => d.value)) : 0;
    const scale = getNiceScale(rawMax);
    const n = data.length;

    const pts: ChartPoint[] = data.map((item, idx) => {
      const prev = idx > 0 ? data[idx - 1].value : null;
      const delta = prev !== null ? item.value - prev : null;
      const deltaPct =
        prev !== null && prev > 0
          ? ((item.value - prev) / prev) * 100
          : null;
      const yPct = (item.value / scale.max) * 100;
      const x = n > 0 ? ((idx + 0.5) / n) * 100 : 50;

      return {
        month: item.month,
        value: item.value,
        x,
        yPct,
        svgY: 100 - yPct,
        delta,
        deltaPct,
      };
    });

    const total = data.reduce((sum, d) => sum + d.value, 0);
    const avg = n > 0 ? Math.round(total / n) : 0;
    const peak =
      n > 0
        ? data.reduce((best, cur) => (cur.value > best.value ? cur : best), data[0])
        : null;

    let trendPct: number | null = null;
    if (n >= 2) {
      const cur = data[n - 1].value;
      const prev = data[n - 2].value;
      if (prev > 0) {
        trendPct = ((cur - prev) / prev) * 100;
      } else if (cur > 0) {
        trendPct = 100;
      } else {
        trendPct = 0;
      }
    }

    const svgPoints = pts.map((p) => ({ x: p.x, y: p.svgY }));
    const lPath = buildMonotonePath(svgPoints);
    const aPath =
      pts.length > 0
        ? `${lPath} L ${pts[pts.length - 1].x.toFixed(2)},100 L ${pts[0].x.toFixed(2)},100 Z`
        : "";

    return {
      points: pts,
      ticks: scale.ticks,
      totalEnrollments: total,
      avgEnrollments: avg,
      peakMonth: peak && peak.value > 0 ? peak : null,
      latestTrendPct: trendPct,
      linePath: lPath,
      areaPath: aPath,
    };
  }, [data]);

  const activePoint = activeIndex !== null ? points[activeIndex] ?? null : null;

  return (
    <div
      className={`${className} bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            {!loading && latestTrendPct !== null && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  latestTrendPct > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : latestTrendPct < 0
                      ? "bg-rose-50 text-rose-700"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {latestTrendPct > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : latestTrendPct < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Minus className="w-3 h-3" />
                )}
                {latestTrendPct > 0 ? "+" : ""}
                {latestTrendPct.toFixed(1)}%
              </span>
            )}
          </div>
          {!loading && data.length > 0 && (
            <p className="text-xs text-slate-500 mt-1">
              <span className="font-semibold text-slate-700">
                {totalEnrollments.toLocaleString()}
              </span>{" "}
              total ·{" "}
              <span className="font-semibold text-slate-700">
                {avgEnrollments.toLocaleString()}
              </span>
              /mo avg
              {peakMonth && (
                <>
                  {" "}
                  · Peak:{" "}
                  <span className="font-semibold text-indigo-600">
                    {peakMonth.month} ({peakMonth.value.toLocaleString()})
                  </span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Chart mode toggle + optional extra controls */}
        {(headerExtra || showModeToggle) && (
          <div className="flex flex-wrap items-center gap-2">
            {headerExtra}
            {showModeToggle && (
              <div
                className="inline-flex items-center rounded-xl bg-slate-100 p-0.5 border border-slate-200/70"
                role="group"
                aria-label="Chart view mode"
              >
                <button
                  type="button"
                  onClick={() => setInternalMode("area")}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === "area"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Trend
                </button>
                <button
                  type="button"
                  onClick={() => setInternalMode("bar")}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === "bar"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Bars
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      {loading ? (
        <div className="space-y-3 flex-1 flex flex-col justify-end">
          <div className="h-52 flex items-end gap-3 sm:gap-4 pt-4 px-2">
            {[55, 80, 45, 90, 70, 40].map((h, i) => (
              <div
                key={i}
                className="flex-1 h-full flex items-end justify-center"
              >
                <div
                  className="w-full max-w-10 rounded-t-lg animate-pulse bg-slate-100"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 sm:gap-4 px-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex-1 flex justify-center">
                <div className="h-2.5 w-7 rounded bg-slate-100 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-56 text-sm text-slate-400 gap-2">
          <BarChart3 className="w-7 h-7 text-slate-300" />
          {emptyMessage}
        </div>
      ) : (
        <div className="flex-1 flex flex-col select-none min-h-56">
          {/* Chart grid + Y-axis */}
          <div className="flex-1 flex gap-3">
            {/* Y-axis labels */}
            <div className="flex flex-col justify-between min-h-52 h-full text-[11px] text-slate-400 font-medium text-right tabular-nums py-0.5 min-w-7">
              {ticks.map((tick) => (
                <span key={tick} className="leading-none">
                  {tick.toLocaleString()}
                </span>
              ))}
            </div>

            {/* Plot area */}
            <div
              className="relative flex-1 min-h-52 h-full"
              onMouseLeave={() => setActiveIndex(null)}
            >
              {/* Horizontal dashed gridlines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {ticks.map((tick, idx) => (
                  <div
                    key={tick}
                    className={`w-full ${
                      idx === ticks.length - 1
                        ? "border-b border-slate-200"
                        : "border-b border-dashed border-slate-100"
                    }`}
                  />
                ))}
              </div>

              {/* Area / Line SVG layer */}
              {mode === "area" && (
                <div
                  key={`svg-${data.length}`}
                  className="chart-area-reveal absolute inset-0 pointer-events-none"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="enrollmentAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
                        <stop offset="85%" stopColor="#8b5cf6" stopOpacity="0.04" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {areaPath && (
                      <path d={areaPath} fill="url(#enrollmentAreaGrad)" />
                    )}
                    {linePath && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="2.25"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>
              )}

              {/* Interactive columns (handles both hover hitboxes and Bar/Dot rendering) */}
              <div key={mode} className="relative h-full flex items-end z-10">
                {points.map((pt, idx) => {
                  const isActive = activeIndex === idx;
                  const isDimmed = activeIndex !== null && !isActive;

                  return (
                    <div
                      key={pt.month}
                      role="button"
                      tabIndex={0}
                      aria-label={`${pt.month}: ${pt.value} enrollments`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onBlur={() => setActiveIndex(null)}
                      className="relative flex-1 h-full flex items-end justify-center cursor-pointer outline-none group"
                    >
                      {mode === "area" ? (
                        <>
                          {/* Vertical crosshair on hover */}
                          {isActive && (
                            <div className="absolute inset-y-0 w-px border-l border-dashed border-indigo-300 pointer-events-none" />
                          )}

                          {/* Data point dot */}
                          <div
                            className={`chart-dot-pop absolute w-2.5 h-2.5 rounded-full border-2 transition-all duration-150 pointer-events-none ${
                              isActive
                                ? "scale-125 bg-indigo-600 border-white ring-4 ring-indigo-500/20"
                                : "bg-white border-indigo-600 group-hover:scale-110"
                            }`}
                            style={{
                              bottom: `calc(${pt.yPct}% - 5px)`,
                              animationDelay: `${idx * 55}ms`,
                            }}
                          />
                        </>
                      ) : (
                        <div className="w-full h-full flex items-end justify-center px-1.5 sm:px-2.5">
                          <div
                            className={`chart-bar-rise w-full max-w-11 rounded-t-xl transition-all duration-300 ease-out ${
                              pt.value > 0
                                ? isActive
                                  ? "bg-gradient-to-t from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/20"
                                  : isDimmed
                                    ? "bg-gradient-to-t from-indigo-500/60 to-violet-400/60"
                                    : "bg-gradient-to-t from-indigo-600 to-violet-500 opacity-90"
                                : "bg-slate-100"
                            }`}
                            style={{
                              height: `${pt.value > 0 ? Math.max(pt.yPct, 4) : 2}%`,
                              minHeight: pt.value > 0 ? "6px" : "3px",
                              animationDelay: `${idx * 50}ms`,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Floating hover tooltip */}
              {activePoint && (
                <div
                  className="chart-tooltip-in absolute z-20 pointer-events-none transition-all duration-150 -translate-x-1/2"
                  style={{
                    left: `${Math.min(Math.max(activePoint.x, 12), 88)}%`,
                    bottom: `calc(${Math.min(activePoint.yPct, 82)}% + 14px)`,
                  }}
                >
                  <div className="bg-slate-900 text-white rounded-xl px-3 py-2 shadow-lg border border-slate-800 whitespace-nowrap">
                    <div className="text-[11px] font-medium text-slate-300">
                      {activePoint.month}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-sm font-bold tabular-nums">
                        {activePoint.value.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {activePoint.value === 1 ? singularLabel : pluralLabel}
                      </span>
                    </div>
                    {activePoint.delta !== null && (
                      <div
                        className={`text-[10px] font-semibold mt-0.5 ${
                          activePoint.delta > 0
                            ? "text-emerald-400"
                            : activePoint.delta < 0
                              ? "text-rose-400"
                              : "text-slate-400"
                        }`}
                      >
                        {activePoint.delta > 0 ? "+" : ""}
                        {activePoint.delta.toLocaleString()} vs prev
                        {activePoint.deltaPct !== null && (
                          <>
                            {" "}
                            ({activePoint.deltaPct > 0 ? "+" : ""}
                            {activePoint.deltaPct.toFixed(0)}%)
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* X-axis Month labels */}
          <div className="flex gap-3 mt-2.5">
            <div className="min-w-7" />
            <div className="flex-1 flex">
              {points.map((pt, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <span
                    key={pt.month}
                    className={`flex-1 text-center text-[11px] font-medium truncate transition-colors ${
                      isActive ? "text-indigo-600 font-semibold" : "text-slate-400"
                    }`}
                  >
                    {pt.month}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
