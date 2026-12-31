"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  Mail,
  MapPin,
  RefreshCw,
  User,
} from "lucide-react";
import Card from "@/components/ui/Card";
import type { RecentAcademyRegistration } from "@/services/dashboard";
import { formatTenantRelativeTime } from "../utils/tenantDisplay";
import { toPascalCase } from "@/utils/formatters";

const AVATAR_STYLES = [
  "bg-indigo-100 text-indigo-700 border-indigo-200/70",
  "bg-emerald-100 text-emerald-700 border-emerald-200/70",
  "bg-sky-100 text-sky-700 border-sky-200/70",
  "bg-violet-100 text-violet-700 border-violet-200/70",
  "bg-amber-100 text-amber-700 border-amber-200/70",
];

function getStatusBadgeClass(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200/80";
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200/80";
    case "inactive":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-indigo-50 text-indigo-700 border-indigo-200/80";
  }
}

export interface RecentAcademiesPanelProps {
  registrations: RecentAcademyRegistration[];
  isLoading: boolean;
  isRefreshing?: boolean;
  referenceTimeMs: number | null;
  administratorsBasePath: string;
  onRefresh?: () => void;
}

export const RecentAcademiesPanel: React.FC<RecentAcademiesPanelProps> = ({
  registrations,
  isLoading,
  isRefreshing = false,
  referenceTimeMs,
  administratorsBasePath,
  onRefresh,
}) => {
  return (
    <Card className="border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                Recent Academy Registrations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest onboarded academies and primary contacts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Refresh overview"
                aria-label="Refresh overview"
                className="w-8 h-8 rounded-lg border border-slate-200/80 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-500 hover:text-indigo-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-indigo-600" : ""}`}
                />
              </button>
            )}
            <Link
              href={administratorsBasePath}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-100 animate-pulse"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-40 bg-slate-100 rounded" />
                  <div className="h-3 w-64 bg-slate-100 rounded" />
                </div>
                <div className="h-5 w-16 bg-slate-100 rounded-full" />
              </div>
            ))}
          </div>
        ) : registrations.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400 gap-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <Building2 className="w-6 h-6 text-slate-300" />
            <p className="text-xs font-medium">
              No recent academy registrations found.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {registrations.map((item, idx) => {
              const avatarStyle = AVATAR_STYLES[idx % AVATAR_STYLES.length];
              const location = [item.city, item.state, item.country]
                .map((s) => s?.trim())
                .filter(Boolean)
                .join(", ");

              return (
                <li key={item.tenantId}>
                  <Link
                    href={`${administratorsBasePath}/${item.tenantId}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-50/90 transition-colors group"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border ${avatarStyle} flex items-center justify-center text-xs font-extrabold shrink-0`}
                      >
                        {item.initials ||
                          item.tenantName.slice(0, 2).toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                            {toPascalCase(item.tenantName)}
                          </p>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadgeClass(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                          {item.primaryContactName && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <User className="w-3 h-3 text-slate-400 shrink-0" />
                              {item.primaryContactName}
                            </span>
                          )}
                          {item.primaryContactEmail && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                              {item.primaryContactEmail}
                            </span>
                          )}
                          {location && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              {location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pl-13 sm:pl-0 shrink-0">
                      <span className="text-[11px] font-medium text-slate-400">
                        {formatTenantRelativeTime(
                          item.createdDate,
                          referenceTimeMs ?? undefined,
                        )}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
};

export default RecentAcademiesPanel;
