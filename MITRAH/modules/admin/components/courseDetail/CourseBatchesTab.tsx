"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Eye, Layers, MapPin, Users } from "lucide-react";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import EmptyState from "@/components/ui/EmptyState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { BatchResponseDto } from "@/types/batch";

export type CourseBatchDisplayItem = BatchResponseDto & {
  location?: string | null;
  locationName?: string | null;
};

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const getBatchStatusBadge = (status?: string | null) => {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
    };
  }
  if (s === "upcoming") {
    return {
      pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
      dot: "bg-indigo-500",
    };
  }
  return {
    pill: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400",
  };
};

const getModeBadge = (mode?: string) => {
  const m = (mode || "").toLowerCase();
  if (m === "online") return "bg-sky-50 text-sky-700 border-sky-200";
  if (m === "offline") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-violet-50 text-violet-700 border-violet-200";
};

export interface CourseBatchesTabProps {
  batches: CourseBatchDisplayItem[];
  basePath?: string;
}

export const CourseBatchesTab: React.FC<CourseBatchesTabProps> = ({
  batches,
  basePath = "/mentor",
}) => {
  const renderStatusBadge = (status?: string | null, compact = false) => {
    const statusStyle = getBatchStatusBadge(status);
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold border ${
          compact
            ? "gap-1 px-2 py-0.5 text-[11px] shrink-0"
            : "gap-1.5 px-2.5 py-0.5 text-xs"
        } ${statusStyle.pill}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
        {status}
      </span>
    );
  };

  const columns: CommonTableColumn<CourseBatchDisplayItem>[] = [
    {
      key: "batchCode",
      header: "Batch Code",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (batch) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-mono text-xs font-bold border border-indigo-100">
          {batch.batchCode}
        </span>
      ),
    },
    {
      key: "batchName",
      header: "Batch Name",
      className: "py-3.5 px-4",
      render: (batch) => (
        <div className="min-w-0">
          <p className="font-bold text-slate-900">{batch.batchName}</p>
          {(batch.location || batch.locationName) && (
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {batch.location || batch.locationName}
              </span>
            </p>
          )}
        </div>
      ),
    },
    {
      key: "mode",
      header: "Mode",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (batch) => (
        <span
          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getModeBadge(
            batch.mode,
          )}`}
        >
          {batch.mode}
        </span>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      className:
        "py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 font-medium",
      render: (batch) =>
        `${formatDate(batch.startDate)} – ${formatDate(batch.endDate)}`,
    },
    {
      key: "status",
      header: "Status",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (batch) => renderStatusBadge(batch.status),
    },
    {
      key: "details",
      header: "Details",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (batch) => (
        <Link
          href={`${basePath}/batches/${batch.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition"
        >
          <Eye className="w-3.5 h-3.5" />
          View Batch
        </Link>
      ),
    },
  ];

  return (
    <div className="pt-5 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Assigned Batches
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 tabular-nums">
              {batches.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin-approved batches currently running or scheduled for this
            course.
          </p>
        </div>
      </div>

      {batches.length === 0 ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              width={180}
              height={180}
              loop
            />
          }
          title="No assigned batches"
          description="There are no Admin-approved batches assigned to you for this course yet."
        />
      ) : (
        <>
          <div className="hidden sm:block">
            <CommonTable
              columns={columns}
              data={batches}
              getRowKey={(batch) => batch.id}
              containerClassName="border border-slate-200/90 rounded-2xl overflow-hidden overflow-x-auto bg-white"
              tableClassName="min-w-[640px] text-left text-xs sm:text-sm"
              headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80"
              bodyClassName="divide-y divide-slate-100"
              rowClassName="hover:bg-slate-50/80 transition-colors"
            />
          </div>

          <div className="sm:hidden space-y-2.5">
            {batches.map((batch) => (
              <div
                key={batch.id}
                className="p-3.5 rounded-2xl border border-slate-200/90 bg-white space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-[11px] font-bold">
                      {batch.batchCode}
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      {batch.batchName}
                    </p>
                  </div>
                  {renderStatusBadge(batch.status, true)}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3 h-3 text-slate-400" />
                    {batch.mode}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-slate-400" />
                    {batch.studentCount ?? 0} students
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDate(batch.startDate)} – {formatDate(batch.endDate)}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <Link
                    href={`${basePath}/batches/${batch.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-700 bg-indigo-50/70"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Batch
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CourseBatchesTab;
