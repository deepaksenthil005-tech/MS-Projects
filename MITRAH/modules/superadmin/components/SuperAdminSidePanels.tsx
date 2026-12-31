"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  PauseCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Card from "@/components/ui/Card";
import { GRADIENTS } from "@/lib/constants/colors";
import type { TenantDto } from "@/types/tenant";
import { toPascalCase } from "@/utils/formatters";
import {
  formatTenantRelativeTime,
  getTenantContactName,
  getTenantInitials,
  resolveTenantLogoUrl,
} from "../utils/tenantDisplay";

const ACTIVITY_ICON_STYLES = [
  "bg-indigo-100 text-indigo-600",
  "bg-teal-100 text-teal-600",
  "bg-sky-100 text-sky-600",
  "bg-amber-100 text-amber-600",
];

interface SuperAdminSidePanelsProps {
  recentTenants: TenantDto[];
  isLoading: boolean;
  isAnyFetching: boolean;
  referenceTimeMs: number | null;
  administratorsBasePath: string;
  activeRatePct: number;
  totalAllCount: number;
  onAddAdministrator: () => void;
  onRefreshAll: () => void;
}

export const SuperAdminSidePanels: React.FC<SuperAdminSidePanelsProps> = ({
  recentTenants,
  isLoading,
  isAnyFetching,
  referenceTimeMs,
  administratorsBasePath,
  activeRatePct,
  totalAllCount,
  onAddAdministrator,
  onRefreshAll,
}) => {
  const router = useRouter();

  const quickActions = [
    {
      label: "Create Admin",
      icon: UserPlus,
      iconColor: "text-indigo-600",
      hoverClass: "hover:bg-indigo-50 hover:border-indigo-200",
      onClick: onAddAdministrator,
    },
    {
      label: "Manage Admins",
      icon: Users,
      iconColor: "text-emerald-600",
      hoverClass: "hover:bg-emerald-50 hover:border-emerald-200",
      onClick: () => router.push(`${administratorsBasePath}?status=active`),
    },
    {
      label: "Inactive",
      icon: PauseCircle,
      iconColor: "text-amber-600",
      hoverClass: "hover:bg-amber-50 hover:border-amber-200",
      onClick: () => router.push(`${administratorsBasePath}?status=inactive`),
    },
    {
      label: "Refresh Data",
      icon: RefreshCw,
      iconColor: "text-violet-600",
      hoverClass: "hover:bg-indigo-50 hover:border-indigo-200",
      spin: isAnyFetching,
      onClick: onRefreshAll,
    },
  ];

  return (
    <>
      {/* Center: Recent Administrators Timeline */}
      <Card className="xl:col-span-4 border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Administrators
              </h2>
            </div>
            <Link
              href={administratorsBasePath}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2 rounded-xl animate-pulse"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-100 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 bg-slate-100 rounded" />
                    <div className="h-3 w-44 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentTenants.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No administrators created yet.
            </div>
          ) : (
            <ul className="space-y-1.5">
              {recentTenants.map((tenant, idx) => {
                const iconStyle =
                  ACTIVITY_ICON_STYLES[idx % ACTIVITY_ICON_STYLES.length];
                const logoUrl = resolveTenantLogoUrl(tenant.tenantLogo);
                return (
                  <li key={tenant.id}>
                    <Link
                      href={`${administratorsBasePath}/${tenant.id}`}
                      className="w-full text-left flex items-center gap-3 p-2.5 -mx-1 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      {logoUrl ? (
                        <Avatar
                          src={logoUrl}
                          initials={getTenantInitials(tenant.tenantName)}
                          alt={toPascalCase(tenant.tenantName)}
                          size="md"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-full ${iconStyle} flex items-center justify-center shrink-0`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                          {toPascalCase(tenant.tenantName)}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {getTenantContactName(tenant)}
                          {tenant.city ? ` · ${tenant.city}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-slate-400 shrink-0">
                        {formatTenantRelativeTime(
                          tenant.createdDate,
                          referenceTimeMs ?? undefined,
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>

      {/* Right: Quick Actions + Platform Highlight Card */}
      <div className="xl:col-span-3 flex flex-col gap-4 justify-between">
        <Card className="border-slate-200/90 p-5 shadow-sm flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl bg-slate-50 border border-slate-200/80 ${action.hoverClass} p-3.5 text-center transition-all cursor-pointer group`}
                  >
                    <Icon
                      className={`w-5 h-5 ${action.iconColor} ${
                        action.spin ? "animate-spin" : "group-hover:scale-110"
                      } transition-transform`}
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="mt-4 rounded-2xl p-4 text-white flex items-center justify-between gap-3 shadow-lg shadow-indigo-500/20"
            style={{ backgroundImage: GRADIENTS.bannerFlow }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold flex items-center gap-1">
                  Platform Status
                  <Sparkles className="w-3 h-3 text-amber-300" />
                </p>
                <p className="text-[11px] text-indigo-100 truncate">
                  {activeRatePct}% active · {totalAllCount} total tenants
                </p>
              </div>
            </div>
            <TrendingUp className="w-5 h-5 text-indigo-100 shrink-0" />
          </div>
        </Card>
      </div>
    </>
  );
};
