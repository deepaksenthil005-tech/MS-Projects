"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, PieChart } from "lucide-react";
import Card from "@/components/ui/Card";
import type { AcademyStatusDistributionItem } from "@/services/dashboard";

export interface AcademyStatusCardProps {
  distribution: AcademyStatusDistributionItem[];
  totalAcademies: number;
  loading: boolean;
  administratorsBasePath: string;
}

const STATUS_META: Record<
  string,
  { stroke: string; dot: string; bar: string; badge: string; hrefStatus?: string }
> = {
  active: {
    stroke: "#10b981",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700",
    hrefStatus: "active",
  },
  pending: {
    stroke: "#f59e0b",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700",
  },
  inactive: {
    stroke: "#64748b",
    dot: "bg-slate-500",
    bar: "bg-slate-400",
    badge: "bg-slate-100 text-slate-700",
    hrefStatus: "inactive",
  },
  others: {
    stroke: "#6366f1",
    dot: "bg-indigo-500",
    bar: "bg-indigo-500",
    badge: "bg-indigo-50 text-indigo-700",
  },
};

function getStatusMeta(status: string) {
  return (
    STATUS_META[status.trim().toLowerCase()] ?? {
      stroke: "#8b5cf6",
      dot: "bg-violet-500",
      bar: "bg-violet-500",
      badge: "bg-violet-50 text-violet-700",
    }
  );
}

/**
 * Interactive donut & breakdown card for academyStatusDistribution
 * from GET /api/v1/Dashboard/superadmin/overview.
 */
export const AcademyStatusCard: React.FC<AcademyStatusCardProps> = ({
  distribution,
  totalAcademies,
  loading,
  administratorsBasePath,
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const totalFromDist = useMemo(
    () => distribution.reduce((sum, item) => sum + item.count, 0),
    [distribution],
  );
  const denominator = totalFromDist > 0 ? totalFromDist : totalAcademies;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (denominator <= 0) return [];
    let cumulativeRatio = 0;
    return distribution
      .filter((item) => item.count > 0)
      .map((item) => {
        const ratio = item.count / denominator;
        const dashLength = ratio * circumference;
        const dashOffset = -cumulativeRatio * circumference;
        cumulativeRatio += ratio;
        return {
          ...item,
          pct: Math.round(ratio * 100),
          dashLength,
          dashOffset,
          meta: getStatusMeta(item.status),
        };
      });
  }, [distribution, denominator, circumference]);

  const hoveredItem = useMemo(() => {
    if (!hoveredStatus) return null;
    const found = distribution.find((d) => d.status === hoveredStatus);
    if (!found) return null;
    const pct = denominator > 0 ? Math.round((found.count / denominator) * 100) : 0;
    return { ...found, pct };
  }, [hoveredStatus, distribution, denominator]);

  return (
    <Card className="border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Academy Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across platform
            </p>
          </div>
        </div>
        <Link
          href={administratorsBasePath}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
        >
          <span>Directory</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-5 py-4 animate-pulse">
          <div className="w-32 h-32 rounded-full border-[14px] border-slate-100" />
          <div className="w-full space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-4 bg-slate-100 rounded-md w-full" />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-5">
          {/* Donut Ring */}
          <div className="relative flex items-center justify-center py-1">
            <svg
              className="w-36 h-36 -rotate-90"
              viewBox="0 0 132 132"
              aria-label="Academy status distribution"
            >
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="15"
              />
              {segments.map((seg) => {
                const isHovered = hoveredStatus === seg.status;
                return (
                  <circle
                    key={seg.status}
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={seg.meta.stroke}
                    strokeWidth={isHovered ? "18" : "15"}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap={segments.length === 1 ? "round" : "butt"}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredStatus(seg.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none">
                {hoveredItem ? hoveredItem.count : totalAcademies}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 mt-1">
                {hoveredItem
                  ? `${hoveredItem.status} (${hoveredItem.pct}%)`
                  : "Total Academies"}
              </span>
            </div>
          </div>

          {/* Breakdown List */}
          <div className="space-y-2.5">
            {distribution.map((item) => {
              const meta = getStatusMeta(item.status);
              const pct =
                denominator > 0
                  ? Math.round((item.count / denominator) * 100)
                  : 0;
              const isHovered = hoveredStatus === item.status;
              const rowContent = (
                <div
                  onMouseEnter={() => setHoveredStatus(item.status)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  className={`rounded-xl px-2.5 py-2 transition-colors ${
                    isHovered ? "bg-slate-50" : ""
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                      <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                      {item.status}
                    </span>
                    <span className="flex items-center gap-2 tabular-nums">
                      <span className="font-bold text-slate-900">
                        {item.count}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${meta.badge}`}
                      >
                        {pct}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${meta.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );

              return meta.hrefStatus ? (
                <Link
                  key={item.status}
                  href={`${administratorsBasePath}?status=${meta.hrefStatus}`}
                  className="block"
                >
                  {rowContent}
                </Link>
              ) : (
                <div key={item.status}>{rowContent}</div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};

export default AcademyStatusCard;
