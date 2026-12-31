"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import type { TenantDto } from "@/types/tenant";
import {
  formatTenantDate,
  getTenantContactName,
  getTenantInitials,
  getTenantLocation,
  resolveTenantLogoUrl,
} from "../utils/tenantDisplay";
import { toPascalCase } from "@/utils/formatters";

interface AdministratorHeroBannerProps {
  tenant: TenantDto;
}

export const AdministratorHeroBanner: React.FC<
  AdministratorHeroBannerProps
> = ({ tenant }) => {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const logoUrl = resolveTenantLogoUrl(tenant.tenantLogo);
  const showLogo = Boolean(logoUrl) && failedLogoUrl !== logoUrl;
  const contactName = getTenantContactName(tenant);
  const locationText = getTenantLocation(tenant);
  const initials = getTenantInitials(tenant.tenantName);

  const metaItems = [
    tenant.primaryContactEmailId
      ? {
          key: "email",
          icon: Mail,
          color: "text-indigo-300",
          text: tenant.primaryContactEmailId,
        }
      : null,
    tenant.primaryContactMobileNumber
      ? {
          key: "phone",
          icon: Phone,
          color: "text-emerald-300",
          text: tenant.primaryContactMobileNumber,
          isPhone: true,
        }
      : null,
    locationText !== "—"
      ? {
          key: "location",
          icon: MapPin,
          color: "text-violet-300",
          text: locationText,
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string;
    icon: React.ElementType;
    color: string;
    text: string;
    isPhone?: boolean;
  }>;

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-[#1d2d45] via-[#162235] to-[#0f172a] text-white p-6 sm:p-4 sm:item-center overflow-hidden shadow-xl shadow-slate-900/10">
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 shrink-0">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-indigo-600 text-2xl sm:text-3xl font-bold ring-4 ring-white/10 overflow-hidden">
              {showLogo && logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoUrl}
                  alt={toPascalCase(tenant.tenantName)}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedLogoUrl(logoUrl)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {toPascalCase(tenant.tenantName)}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  tenant.isActive
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                    : "bg-slate-500/20 text-slate-300 border-slate-400/30"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    tenant.isActive ? "bg-emerald-400" : "bg-slate-400"
                  }`}
                />
                {tenant.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            {metaItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-300">
                {metaItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <span
                      key={item.key}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      <span className="truncate">{item.text}</span>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-slate-200 text-xs font-medium border border-white/10">
                Administrator
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-slate-200 text-xs font-medium border border-white/10">
                Contact: {contactName}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-slate-200 text-xs font-medium border border-white/10">
                Created {formatTenantDate(tenant.createdDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start md:self-center shrink-0">
          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 text-center min-w-[104px]">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Tenant ID
            </span>
            <span className="text-xl sm:text-2xl font-bold text-white tabular-nums">
              #{tenant.id}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
