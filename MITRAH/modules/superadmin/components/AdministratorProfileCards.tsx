"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import type { TenantDto } from "@/types/tenant";
import {
  formatTenantDate,
  getTenantContactName,
  getTenantInitials,
  getTenantLogoLabel,
  resolveTenantLogoUrl,
} from "../utils/tenantDisplay";
import { toPascalCase } from "@/utils/formatters";

interface AdministratorProfileCardsProps {
  tenant: TenantDto;
  onEditLogo: () => void;
}

const SectionTitle: React.FC<{ icon: React.ElementType; title: string }> = ({
  icon: Icon,
  title,
}) => (
  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-5">
    <Icon className="w-4 h-4 text-indigo-600" />
    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
      {title}
    </h3>
  </div>
);

export const AdministratorProfileCards: React.FC<
  AdministratorProfileCardsProps
> = ({ tenant, onEditLogo }) => {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const logoUrl = resolveTenantLogoUrl(tenant.tenantLogo);
  const showLogo = Boolean(logoUrl) && failedLogoUrl !== logoUrl;
  const contactName = getTenantContactName(tenant);
  const initials = getTenantInitials(tenant.tenantName);

  const auditRows = [
    { label: "Created On", value: formatTenantDate(tenant.createdDate) },
    { label: "Created By", value: tenant.createdBy || "—" },
    {
      label: "Last Updated",
      value: tenant.updatedDate ? formatTenantDate(tenant.updatedDate) : "—",
    },
    { label: "Updated By", value: tenant.updatedBy || "—" },
  ];

  const locationFields = [
    { label: "Country", value: tenant.country || "—" },
    { label: "State", value: tenant.state || "—" },
    { label: "City", value: tenant.city || "—" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column */}
      <div className="lg:col-span-5 space-y-6">
        <Card className="p-6 border-slate-200">
          <SectionTitle icon={Building2} title="Tenant & Contact Details" />
          <div className="space-y-4 text-sm">
            <div>
              <span className="text-xs text-slate-400 font-medium block">
                Tenant / Academy Name
              </span>
              <p className="font-semibold text-slate-900 mt-0.5">
                {toPascalCase(tenant.tenantName)}
              </p>
            </div>

            <div>
              <span className="text-xs text-slate-400 font-medium block">
                Primary Contact Name
              </span>
              <p className="font-semibold text-slate-800 mt-0.5">
                {contactName}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  First Name
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {tenant.primaryContactFirstName || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  Last Name
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {tenant.primaryContactLastName || "—"}
                </p>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 font-medium block">
                Email Address
              </span>
              {tenant.primaryContactEmailId ? (
                <a
                  href={`mailto:${tenant.primaryContactEmailId}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-700 mt-0.5 break-all"
                >
                  <span>{tenant.primaryContactEmailId}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <p className="font-semibold text-slate-800 mt-0.5">—</p>
              )}
            </div>

            <div>
              <span className="text-xs text-slate-400 font-medium block">
                Mobile Number
              </span>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <p className="font-semibold text-slate-800">
                  {tenant.primaryContactMobileNumber || "—"}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-200">
          <SectionTitle icon={ShieldCheck} title="Account Status" />
          <div className="space-y-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">
                Account Active
              </span>
              <Badge
                variant={tenant.isActive ? "success" : "neutral"}
                size="sm"
              >
                <span className="inline-flex items-center gap-1 normal-case tracking-normal text-xs">
                  {tenant.isActive ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {tenant.isActive ? "Active" : "Inactive"}
                </span>
              </Badge>
            </div>
            {auditRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between"
              >
                <span className="text-xs text-slate-400 font-medium">
                  {row.label}
                </span>
                <span className="font-semibold text-slate-800 text-xs">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Column */}
      <div className="lg:col-span-7 space-y-6">
        <Card className="p-6 border-slate-200">
          <SectionTitle icon={MapPin} title="Location & Address" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-5">
            {locationFields.map((field) => (
              <div
                key={field.label}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <span className="text-xs text-slate-400 font-medium block">
                  {field.label}
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {field.value}
                </p>
              </div>
            ))}
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">
              Full Address
            </span>
            <p className="font-semibold text-slate-800 mt-1 leading-relaxed">
              {tenant.address || "No street address provided."}
            </p>
          </div>
        </Card>

        <Card className="p-6 border-slate-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Tenant Logo &amp; Branding
              </h3>
            </div>
            <button
              type="button"
              onClick={onEditLogo}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              {showLogo ? "Update Logo" : "Upload Logo"}
            </button>
          </div>

          {showLogo && logoUrl ? (
            <div className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <div className="w-28 h-28 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-2xs shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt={`${tenant.tenantName} logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedLogoUrl(logoUrl)}
                  className="w-full h-full object-contain p-2"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {toPascalCase(tenant.tenantName)}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {getTenantLogoLabel(tenant.tenantLogo)}
                </p>
                <p className="text-xs text-emerald-600 font-medium pt-1">
                  Active tenant logo displayed in directory and profile views.
                </p>
              </div>
            </div>
          ) : (
            <EmptyState
              className="py-10 bg-slate-50/50 rounded-2xl"
              icon={<ImageIcon className="w-6 h-6" />}
              title="No Tenant Logo Uploaded"
              description={`Currently using generated avatar initials (${initials}). Upload a logo to customize branding.`}
            />
          )}
        </Card>
      </div>
    </div>
  );
};
