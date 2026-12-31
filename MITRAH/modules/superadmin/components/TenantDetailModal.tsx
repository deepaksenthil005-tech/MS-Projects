"use client";

import React from "react";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Hash,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Power,
  Trash2,
  User,
  UserCheck,
  XCircle,
} from "lucide-react";
import { showToast } from "@/utils/toast";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useTenant } from "@/hooks/useTenants";
import type { TenantDto } from "@/types/tenant";
import { toPascalCase } from "@/utils/formatters";
import {
  formatTenantDate,
  getTenantContactName,
  getTenantInitials,
  getTenantLocation,
  resolveTenantLogoUrl,
} from "../utils/tenantDisplay";

export interface TenantDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenant: TenantDto | null;
  onEdit?: (tenant: TenantDto) => void;
  onDelete?: (tenant: TenantDto) => void;
  onToggleStatus?: (tenant: TenantDto) => void;
  isTogglingStatus?: boolean;
}

const DetailField: React.FC<{
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}> = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-3 flex items-start gap-3">
    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 break-words">
        {value || "—"}
      </div>
    </div>
  </div>
);

export const TenantDetailModal: React.FC<TenantDetailModalProps> = ({
  isOpen,
  onClose,
  tenant,
  onEdit,
  onDelete,
  onToggleStatus,
  isTogglingStatus = false,
}) => {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const tenantId = tenant?.id ?? 0;
  const { data: detailRes, isFetching } = useTenant(tenantId, {
    enabled: isOpen && tenantId > 0,
  });

  const resolved = detailRes?.data ?? tenant;

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast.success("Copied to clipboard.");
      setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        1500,
      );
    } catch {
      showToast.error("Unable to copy to clipboard.");
    }
  };

  if (!resolved) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Administrator Details">
        <div className="p-8 text-center text-sm text-slate-500">
          No administrator selected.
        </div>
      </Modal>
    );
  }

  const locationSummary = getTenantLocation(resolved);

  const contactFields = [
    { icon: User, label: "Full Name", value: getTenantContactName(resolved) },
    {
      icon: Building2,
      label: "First / Last Name",
      value: `${resolved.primaryContactFirstName || "—"} / ${resolved.primaryContactLastName || "—"}`,
    },
    {
      icon: Mail,
      label: "Email Address",
      value: resolved.primaryContactEmailId || "—",
    },
    {
      icon: Phone,
      label: "Mobile Number",
      value: (
        <div className="flex flex-wrap items-center gap-2">
          <span>{resolved.primaryContactMobileNumber || "—"}</span>
        </div>
      ),
    },
  ];

  const locationFields = [
    { icon: Globe, label: "Country", value: resolved.country || "—" },
    { icon: MapPin, label: "State", value: resolved.state || "—" },
    { icon: MapPin, label: "City", value: resolved.city || "—" },
  ];

  const auditFields = [
    { icon: UserCheck, label: "Created By", value: resolved.createdBy || "—" },
    {
      icon: Calendar,
      label: "Created Date",
      value: formatTenantDate(resolved.createdDate, true),
    },
    { icon: UserCheck, label: "Updated By", value: resolved.updatedBy || "—" },
    {
      icon: Calendar,
      label: "Updated Date",
      value: formatTenantDate(resolved.updatedDate, true),
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      bodyClassName="flex-1 min-h-0 flex flex-col overflow-hidden"
      title={
        <div className="flex items-center gap-2.5">
          <span>Administrator Details</span>
          {isFetching && (
            <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
          )}
        </div>
      }
      subtitle={`Full profile and audit details for ${toPascalCase(resolved.tenantName)}`}
    >
      <div className="p-6 sm:px-8 space-y-6 overflow-y-auto flex-1">
        <div className="rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white border border-slate-200/80 p-4 sm:p-5 flex items-center gap-4 min-w-0">
          <Avatar
            src={resolveTenantLogoUrl(resolved.tenantLogo)}
            initials={getTenantInitials(resolved.tenantName)}
            alt={toPascalCase(resolved.tenantName)}
            size="lg"
            bgColor="bg-gradient-to-br from-indigo-600 to-violet-600"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {toPascalCase(resolved.tenantName)}
              </h3>
              <Badge
                variant={resolved.isActive ? "success" : "neutral"}
                size="sm"
              >
                <span className="inline-flex items-center gap-1">
                  {resolved.isActive ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <XCircle className="w-3 h-3" />
                  )}
                  {resolved.isActive ? "Active" : "Inactive"}
                </span>
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
              <span className="inline-flex items-center gap-1 font-medium">
                <Hash className="w-3.5 h-3.5 text-indigo-500" />
                Tenant ID: {resolved.id}
              </span>
              {resolved.slug && (
                <span className="inline-flex items-center gap-1 font-medium text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-full">
                  <Link2 className="w-3 h-3" />/{resolved.slug}
                </span>
              )}
              {locationSummary !== "—" && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {locationSummary}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Primary Contact
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {contactFields.map((f) => (
              <DetailField key={f.label} {...f} />
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Location &amp; Address
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {locationFields.map((f) => (
              <DetailField key={f.label} {...f} />
            ))}
          </div>
          <DetailField
            icon={MapPin}
            label="Full Address"
            value={resolved.address || "—"}
          />
        </div>

        {resolved.slug && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Academy Portal Links
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  key: "login",
                  label: "Academy Sign-In Link",
                  path: `/${resolved.slug}/sign-in`,
                },
                {
                  key: "register",
                  label: "Student Registration Link",
                  path: `/${resolved.slug}/register`,
                },
              ].map((link) => {
                const origin =
                  typeof window !== "undefined" ? window.location.origin : "";
                const fullUrl = `${origin}${link.path}`;
                const isCopied = copiedKey === link.key;
                return (
                  <div
                    key={link.key}
                    className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {link.label}
                      </p>
                      <p className="text-xs font-semibold text-indigo-700 truncate mt-0.5">
                        {link.path}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(link.key, fullUrl)}
                      aria-label={`Copy ${link.label}`}
                      className="shrink-0 w-8 h-8 rounded-lg bg-white border border-slate-200/80 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 flex items-center justify-center transition cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Audit Metadata
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {auditFields.map((f) => (
              <DetailField key={f.label} {...f} />
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 py-4 sm:px-8 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          {onToggleStatus && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isTogglingStatus}
              leftIcon={<Power className="w-3.5 h-3.5" />}
              onClick={() => onToggleStatus(resolved)}
            >
              {resolved.isActive ? "Deactivate" : "Activate"}
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => onDelete(resolved)}
            >
              Delete
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          {onEdit && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Pencil className="w-3.5 h-3.5" />}
              onClick={() => onEdit(resolved)}
            >
              Edit
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default TenantDetailModal;
