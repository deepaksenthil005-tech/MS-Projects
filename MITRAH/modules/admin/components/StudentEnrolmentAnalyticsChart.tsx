"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  PieChart,
  Trophy,
  Users,
} from "lucide-react";
import type { PopularCourse } from "@/services/dashboard";
import Tooltip from "@/components/ui/Tooltip";

type CourseChartMode = "columns" | "donut";

interface StudentEnrolmentAnalyticsChartProps {
  popularCourses: PopularCourse[];
  totalEnrollments: number;
  loading: boolean;
  title?: string;
  subtitle?: string;
  defaultMode?: CourseChartMode;
  viewAllHref?: string;
  viewAllTooltip?: string;
  totalMetricLabel?: string;
  topShareLabel?: string;
  singularUnit?: string;
  pluralUnit?: string;
  itemUnits?: Record<string, { singular: string; plural: string }>;
  emptyMessage?: string;
  getItemHref?: (id: string) => string;
  donutSize?: "md" | "sm";
  showModeToggle?: boolean;
  showSummary?: boolean;
  showViewAll?: boolean;
  className?: string;
}

const COURSE_COLORS = [
  {
    hex: "#4f46e5",
    gradient: "from-indigo-600 via-indigo-500 to-violet-500",
    barShadow: "shadow-indigo-500/25",
    dot: "bg-indigo-600",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-100",
    trackFill: "bg-indigo-500",
  },
  {
    hex: "#7c3aed",
    gradient: "from-violet-600 via-purple-500 to-fuchsia-500",
    barShadow: "shadow-violet-500/25",
    dot: "bg-violet-600",
    badge: "bg-violet-50 text-violet-700 border-violet-100",
    trackFill: "bg-violet-500",
  },
  {
    hex: "#0284c7",
    gradient: "from-sky-600 via-sky-500 to-cyan-400",
    barShadow: "shadow-sky-500/25",
    dot: "bg-sky-500",
    badge: "bg-sky-50 text-sky-700 border-sky-100",
    trackFill: "bg-sky-500",
  },
  {
    hex: "#059669",
    gradient: "from-emerald-600 via-emerald-500 to-teal-400",
    barShadow: "shadow-emerald-500/25",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    trackFill: "bg-emerald-500",
  },
  {
    hex: "#d97706",
    gradient: "from-amber-600 via-amber-500 to-orange-400",
    barShadow: "shadow-amber-500/25",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 border-amber-100",
    trackFill: "bg-amber-500",
  },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildDonutArcPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = endAngle - startAngle;
  if (sweep >= 359.9) {
    // Full circle as two 180-deg arcs
    const mid = startAngle + 180;
    return [
      buildDonutArcPath(cx, cy, innerR, outerR, startAngle, mid),
      buildDonutArcPath(cx, cy, innerR, outerR, mid, startAngle + 359.9),
    ].join(" ");
  }

  const p1 = polarToCartesian(cx, cy, outerR, startAngle);
  const p2 = polarToCartesian(cx, cy, outerR, endAngle);
  const p3 = polarToCartesian(cx, cy, innerR, endAngle);
  const p4 = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = sweep > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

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

export default function StudentEnrolmentAnalyticsChart({
  popularCourses,
  loading,
  title = "Student enrolments by course",
  subtitle,
  defaultMode = "columns",
  viewAllHref = "/admin/courses",
  viewAllTooltip = "View all courses",
  totalMetricLabel = "Course enrolments",
  topShareLabel = "Top course share",
  singularUnit = "student",
  pluralUnit = "students",
  itemUnits,
  emptyMessage = "No course enrolment data yet.",
  getItemHref = (id) => `/admin/courses/${id}`,
  donutSize = "md",
  showModeToggle = true,
  showSummary = true,
  showViewAll = true,
  className = "",
}: StudentEnrolmentAnalyticsChartProps) {
  const [mode, setMode] = useState<CourseChartMode>(defaultMode);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { items, ticks, sumShown, topCourse } = useMemo(() => {
    const sorted = [...popularCourses].sort((a, b) => b.students - a.students);
    const rawMax = sorted.length
      ? Math.max(...sorted.map((c) => c.students))
      : 0;
    const scale = getNiceScale(rawMax);
    const sum = sorted.reduce((acc, c) => acc + c.students, 0);
    const n = sorted.length;

    const mapped = sorted.map((course, idx) => {
      const palette = COURSE_COLORS[idx % COURSE_COLORS.length];
      const yPct = (course.students / scale.max) * 100;
      const sharePct = sum > 0 ? (course.students / sum) * 100 : 0;
      const x = n > 0 ? ((idx + 0.5) / n) * 100 : 50;

      return {
        ...course,
        palette,
        yPct,
        sharePct,
        x,
      };
    });

    return {
      items: mapped,
      ticks: scale.ticks,
      sumShown: sum,
      topCourse: mapped[0] ?? null,
    };
  }, [popularCourses]);

  const activeItem = activeIndex !== null ? (items[activeIndex] ?? null) : null;
  const getUnitLabel = (id: string, value: number) => {
    const units = itemUnits?.[id];
    return value === 1
      ? (units?.singular ?? singularUnit)
      : (units?.plural ?? pluralUnit);
  };

  const donutSegments = useMemo(() => {
    if (sumShown === 0) return [];
    const nonZeroCount = items.filter((i) => i.students > 0).length;
    const gapDeg = nonZeroCount > 1 ? 2.5 : 0;
    let currentAngle = 0;

    return items.map((item, idx) => {
      const sliceDeg = (item.students / sumShown) * 360;
      const startAngle = currentAngle + gapDeg / 2;
      const endAngle = Math.max(
        startAngle + 0.5,
        currentAngle + sliceDeg - gapDeg / 2,
      );
      currentAngle += sliceDeg;

      return {
        ...item,
        idx,
        gradId: `donutCourseGrad-${idx}`,
        startAngle,
        endAngle,
      };
    });
  }, [items, sumShown]);

  return (
    <div
      className={`${className} bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-sm flex flex-col overflow-hidden`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              {title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {subtitle ??
                (loading
                  ? "Loading course enrolment analytics..."
                  : items.length > 0
                    ? `Enrolled students across ${items.length} ${items.length === 1 ? "course" : "courses"}`
                    : "Course-wise student enrolment breakdown")}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          {/* Chart mode toggle */}
          {showModeToggle && (
            <div
              className="inline-flex items-center rounded-xl bg-slate-100/90 p-1 border border-slate-200/60"
              role="group"
              aria-label={`${title} chart view mode`}
            >
              <button
                type="button"
                onClick={() => {
                  setMode("columns");
                  setActiveIndex(null);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === "columns"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Columns
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("donut");
                  setActiveIndex(null);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === "donut"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <PieChart className="w-3.5 h-3.5" />
                Donut
              </button>
            </div>
          )}

          {showViewAll && (
            <Tooltip content={viewAllTooltip} position="left">
              <Link
                href={viewAllHref}
                className="text-xs text-indigo-600 font-semibold hover:text-indigo-500 flex items-center gap-1 transition-colors shrink-0"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Summary KPI strip */}
      {showSummary && !loading && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-6">
          <div className="rounded-xl bg-slate-50/80 border border-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="text-xs font-medium text-slate-500 truncate">
                {totalMetricLabel}
              </span>
            </div>
            <span className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
              {sumShown.toLocaleString()}
            </span>
          </div>

          {topCourse && (
            <div className="rounded-xl bg-indigo-50/50 border border-indigo-100/70 px-3.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-xs font-medium text-slate-600 truncate">
                  {topCourse.name}
                </span>
              </div>
              <span className="text-xs font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-100 tabular-nums shrink-0">
                {topCourse.students.toLocaleString()}
              </span>
            </div>
          )}

          <div className="rounded-xl bg-slate-50/80 border border-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 truncate">
              {topShareLabel}
            </span>
            <span className="text-sm font-bold text-emerald-600 tabular-nums shrink-0">
              {topCourse ? `${topCourse.sharePct.toFixed(0)}%` : "0%"}
            </span>
          </div>
        </div>
      )}

      {/* Body */}
      {loading ? (
        <div className="space-y-3 flex-1 flex flex-col justify-end">
          <div className="h-44 sm:h-52 flex items-end gap-3 sm:gap-6 pt-4 px-2 sm:px-4">
            {[75, 55, 35].map((h, i) => (
              <div
                key={i}
                className="flex-1 min-w-0 h-full flex items-end justify-center"
              >
                <div
                  className="w-full max-w-20 rounded-t-xl animate-pulse bg-slate-100"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 sm:gap-6 px-2 sm:px-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex-1 min-w-0 flex justify-center">
                <div className="h-3 w-full max-w-24 rounded bg-slate-100 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-44 sm:h-52 text-sm text-slate-400 gap-2">
          <BookOpen className="w-6 h-6 text-slate-300" />
          <p className="font-medium">{emptyMessage}</p>
        </div>
      ) : mode === "columns" ? (
        <div
          className={`flex flex-col select-none ${
            donutSize === "sm" ? "min-h-[252px] justify-between" : ""
          }`}
        >
          {/* Chart grid + Y-axis (pt-7 reserves headroom for value badge at 100% bar height) */}
          <div
            className={`flex gap-2 sm:gap-3 ${donutSize === "sm" ? "pt-6" : "pt-7"}`}
          >
            {/* Y-axis labels */}
            <div
              className={`flex flex-col justify-between text-[10px] sm:text-[11px] text-slate-400 font-medium text-right tabular-nums min-w-6 sm:min-w-7 shrink-0 ${
                donutSize === "sm" ? "h-44 sm:h-48" : "h-48 sm:h-60"
              }`}
            >
              {ticks.map((tick) => (
                <span key={tick} className="leading-none">
                  {tick.toLocaleString()}
                </span>
              ))}
            </div>

            {/* Plot area */}
            <div
              className={`relative flex-1 min-w-0 ${
                donutSize === "sm" ? "h-44 sm:h-48" : "h-48 sm:h-60"
              }`}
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

              {/* Column bars */}
              <div className="relative h-full flex items-end z-10">
                {items.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  const isDimmed = activeIndex !== null && !isActive;
                  const barHeightPct =
                    item.students > 0 ? Math.max(item.yPct, 4) : 2;

                  return (
                    <Tooltip
                      key={item.courseId}
                      position="top"
                      content={
                        <div className="space-y-0.5">
                          <div className="font-semibold text-white">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-slate-300 tabular-nums">
                            {item.students.toLocaleString()}{" "}
                            {getUnitLabel(item.courseId, item.students)} ·{" "}
                            {item.sharePct.toFixed(0)}%
                          </div>
                        </div>
                      }
                    >
                      <Link
                        href={getItemHref(item.courseId)}
                        aria-label={`${item.name}: ${item.students} ${getUnitLabel(item.courseId, item.students)}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onFocus={() => setActiveIndex(idx)}
                        onBlur={() => setActiveIndex(null)}
                        className={`relative flex-1 min-w-0 h-full flex items-end justify-center px-1.5 sm:px-4 md:px-6 cursor-pointer outline-none group rounded-t-xl transition-colors duration-150 ${
                          isActive ? "bg-slate-50/70" : ""
                        }`}
                      >
                        <div className="relative w-full h-full flex items-end justify-center">
                          {/* Value badge floating above bar without consuming bar height */}
                          <span
                            className={`absolute z-10 px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-bold tabular-nums transition-all duration-150 pointer-events-none ${
                              isActive
                                ? "bg-indigo-600 text-white shadow-xs scale-105"
                                : "bg-slate-100/90 text-slate-700"
                            }`}
                            style={{
                              bottom: `calc(${barHeightPct}% + 6px)`,
                            }}
                          >
                            {item.students.toLocaleString()}
                          </span>

                          <div
                            className={`chart-bar-rise w-full max-w-14 sm:max-w-20 rounded-t-xl bg-gradient-to-t ${
                              item.palette.gradient
                            } ring-1 ring-inset ring-white/20 transition-all duration-300 ease-out ${
                              isActive
                                ? `shadow-lg ${item.palette.barShadow} brightness-105`
                                : isDimmed
                                  ? "opacity-45"
                                  : "opacity-95"
                            }`}
                            style={{
                              height: `${barHeightPct}%`,
                              minHeight: item.students > 0 ? "8px" : "3px",
                              animationDelay: `${idx * 65}ms`,
                            }}
                          />
                        </div>
                      </Link>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          </div>

          {/* X-axis Course labels */}
          <div className="flex gap-2 sm:gap-3 mt-3">
            <div className="min-w-6 sm:min-w-7 shrink-0" />
            <div className="flex-1 min-w-0 flex">
              {items.map((item, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <Tooltip
                    key={item.courseId}
                    content={item.name}
                    position="bottom"
                  >
                    <Link
                      href={getItemHref(item.courseId)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseLeave={() => setActiveIndex(null)}
                      className="flex-1 min-w-0 px-1 sm:px-2 flex flex-col items-center gap-1 group"
                    >
                      <span
                        className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors ${item.palette.badge}`}
                      >
                        #{idx + 1}
                      </span>
                      <span
                        className={`w-full text-center text-[11px] sm:text-xs font-medium line-clamp-2 leading-tight transition-colors ${
                          isActive
                            ? "text-indigo-600 font-semibold"
                            : "text-slate-600 group-hover:text-indigo-600"
                        }`}
                      >
                        {item.name}
                      </span>
                    </Link>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Donut view */
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 py-2 ${
            donutSize === "sm" ? "min-h-[252px]" : ""
          }`}
        >
          {/* Donut SVG */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              className={`relative shrink-0 select-none ${
                donutSize === "sm"
                  ? "w-40 h-40 sm:w-44 sm:h-44"
                  : "w-56 h-56 sm:w-68 sm:h-68 xl:w-76 xl:h-76"
              }`}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <svg
                key={`donut-${items.length}`}
                viewBox="0 0 220 220"
                className="chart-donut-reveal w-full h-full overflow-visible"
                role="img"
                aria-label={`${title} donut chart`}
              >
                <defs>
                  {donutSegments.map((seg) => (
                    <linearGradient
                      key={seg.gradId}
                      id={seg.gradId}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor={seg.palette.hex}
                        stopOpacity="1"
                      />
                      <stop
                        offset="100%"
                        stopColor={seg.palette.hex}
                        stopOpacity="0.78"
                      />
                    </linearGradient>
                  ))}
                </defs>

                {/* Subtle background ring */}
                <circle
                  cx="110"
                  cy="110"
                  r="78"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="32"
                />

                {/* Course arc sectors */}
                {donutSegments.map((seg) => {
                  if (seg.students <= 0) return null;
                  const isActive = activeIndex === seg.idx;
                  const isDimmed = activeIndex !== null && !isActive;
                  const d = buildDonutArcPath(
                    110,
                    110,
                    62,
                    isActive ? 99 : 94,
                    seg.startAngle,
                    seg.endAngle,
                  );

                  return (
                    <path
                      key={seg.courseId}
                      d={d}
                      fill={`url(#${seg.gradId})`}
                      onMouseEnter={() => setActiveIndex(seg.idx)}
                      className={`chart-donut-slice transition-all duration-200 ease-out cursor-pointer ${
                        isDimmed ? "opacity-35" : "opacity-100"
                      }`}
                      style={{
                        animationDelay: `${seg.idx * 50}ms`,
                        transform: isActive ? "scale(1.03)" : undefined,
                        filter: isActive
                          ? "drop-shadow(0 6px 14px rgba(15, 23, 42, 0.16))"
                          : undefined,
                      }}
                    />
                  );
                })}
              </svg>

              {/* Center readout */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  key={activeItem ? activeItem.courseId : "total"}
                  className={`chart-tooltip-in rounded-full bg-white flex flex-col items-center justify-center text-center px-3 ${
                    donutSize === "sm"
                      ? "w-20 h-20 sm:w-22 sm:h-22"
                      : "w-28 h-28 sm:w-34 sm:h-34"
                  }`}
                >
                  <span
                    className={`font-extrabold text-slate-900 leading-none tabular-nums ${
                      donutSize === "sm"
                        ? "text-2xl sm:text-3xl"
                        : "text-3xl sm:text-4xl"
                    }`}
                  >
                    {activeItem
                      ? activeItem.students.toLocaleString()
                      : sumShown.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 mt-1.5">
                    {activeItem
                      ? getUnitLabel(activeItem.courseId, activeItem.students)
                      : sumShown === 1
                        ? singularUnit
                        : pluralUnit}
                  </span>
                  {activeItem && (
                    <span className="text-[11px] font-semibold text-indigo-600 mt-0.5 tabular-nums">
                      {activeItem.sharePct.toFixed(0)}% share
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive legend arranged in a 2-column grid */}
          <div className="lg:col-span-7 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
            {items.map((item, idx) => {
              const isActive = activeIndex === idx;
              const isDimmed = activeIndex !== null && !isActive;

              return (
                <Tooltip
                  key={item.courseId}
                  position="top"
                  content={
                    <div className="space-y-0.5">
                      <div className="font-semibold text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-300 tabular-nums">
                        {item.students.toLocaleString()}{" "}
                        {getUnitLabel(item.courseId, item.students)} ·{" "}
                        {item.sharePct.toFixed(0)}%
                      </div>
                    </div>
                  }
                >
                  <Link
                    href={getItemHref(item.courseId)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    className={`group relative block rounded-xl border px-3 py-2.5 transition-all duration-200 min-w-0 ${
                      isActive
                        ? "z-10 -translate-y-0.5 scale-[1.015] bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-300/70 shadow-md"
                        : "z-0 bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/50"
                    } ${isDimmed ? "opacity-50" : "opacity-100"}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.palette.dot}`}
                        />
                        <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 text-xs tabular-nums">
                        <span className="font-bold text-slate-900">
                          {item.students.toLocaleString()}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${item.palette.badge}`}
                        >
                          {item.sharePct.toFixed(0)}%
                        </span>
                        <ArrowUpRight className="w-3 h-3 text-slate-300 group-hover:text-indigo-500 transition-colors hidden sm:block" />
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.palette.gradient} transition-all duration-500`}
                        style={{
                          width: `${item.students > 0 ? Math.max(item.sharePct, 2) : 0}%`,
                        }}
                      />
                    </div>
                  </Link>
                </Tooltip>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
