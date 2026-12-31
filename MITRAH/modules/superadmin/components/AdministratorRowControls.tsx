"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Power,
  Trash2,
  XCircle,
} from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import Badge from "@/components/ui/Badge";
import Dropdown from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import type { TenantDto } from "@/types/tenant";

const AVATAR_BG_CLASSES = [
  "bg-teal-500",
  "bg-cyan-500",
  "bg-sky-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-emerald-500",
  "bg-indigo-600",
];

export const getAdministratorAvatarBg = (id: number) =>
  AVATAR_BG_CLASSES[Math.abs(id) % AVATAR_BG_CLASSES.length];

export const AdministratorStatusBadge: React.FC<{ isActive: boolean }> = ({
  isActive,
}) => (
  <Badge variant={isActive ? "success" : "neutral"} size="sm">
    <span className="inline-flex items-center gap-1 normal-case tracking-normal text-xs">
      {isActive ? (
        <CheckCircle2 className="w-3.5 h-3.5" />
      ) : (
        <XCircle className="w-3.5 h-3.5" />
      )}
      {isActive ? "Active" : "Inactive"}
    </span>
  </Badge>
);

export const AdministratorAccountSwitch: React.FC<{
  tenant: TenantDto;
  isToggling: boolean;
  onToggleStatus: (tenant: TenantDto) => void;
}> = ({ tenant, isToggling, onToggleStatus }) => (
  <div className="inline-flex items-center justify-center gap-2">
    <Tooltip
      content={
        tenant.isActive
          ? "Account is Active. Click to deactivate"
          : "Account is Inactive. Click to activate"
      }
    >
      <button
        type="button"
        role="switch"
        aria-checked={tenant.isActive}
        disabled={isToggling}
        onClick={() => onToggleStatus(tenant)}
        className={`relative inline-flex h-5 w-9 shrink-0 p-0.5 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
          isToggling
            ? "bg-slate-300 cursor-wait opacity-70"
            : tenant.isActive
              ? "bg-emerald-500 hover:bg-emerald-600 cursor-pointer"
              : "bg-slate-300 hover:bg-slate-400 cursor-pointer"
        }`}
        aria-label={`Toggle status for ${toPascalCase(tenant.tenantName)}`}
      >
        <span className="sr-only">Toggle administrator status</span>
        <span
          className={`inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
            tenant.isActive ? "translate-x-4" : "translate-x-0"
          }`}
        >
          {isToggling && (
            <Loader2 className="w-2.5 h-2.5 animate-spin text-slate-500" />
          )}
        </span>
      </button>
    </Tooltip>
    <span
      className={`text-xs font-semibold select-none min-w-[50px] text-left ${
        tenant.isActive ? "text-emerald-700" : "text-slate-500"
      }`}
    >
      {tenant.isActive ? "Active" : "Inactive"}
    </span>
  </div>
);

export const AdministratorActionsMenu: React.FC<{
  tenant: TenantDto;
  detailBasePath: string;
  isToggling: boolean;
  onEdit: (tenant: TenantDto) => void;
  onToggleStatus: (tenant: TenantDto) => void;
  onDelete: (tenant: TenantDto) => void;
}> = ({
  tenant,
  detailBasePath,
  isToggling,
  onEdit,
  onToggleStatus,
  onDelete,
}) => (
  <Dropdown
    align="right"
    direction="auto"
    menuClassName="!min-w-[180px] !rounded-xl !p-1.5 shadow-xl border-slate-200/90 z-30"
    trigger={(isOpen) => (
      <Tooltip content="Actions">
        <div
          className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center cursor-pointer select-none ${
            isOpen
              ? "border-indigo-300 bg-indigo-50/70 text-indigo-600 shadow-2xs"
              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs"
          }`}
          aria-label="Actions"
        >
          <MoreHorizontal className="w-4 h-4" />
        </div>
      </Tooltip>
    )}
  >
    {(close) => (
      <div className="space-y-0.5" role="menu">
        <Link
          href={`${detailBasePath}/${tenant.id}`}
          onClick={close}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors text-left cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-slate-400" />
          <span>View Details</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            close();
            onEdit(tenant);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors text-left cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5 text-slate-400" />
          <span>Edit Administrator</span>
        </button>
        <div className="my-1 border-t border-slate-100" />
        <button
          type="button"
          disabled={isToggling}
          onClick={() => {
            close();
            onToggleStatus(tenant);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer disabled:opacity-50 ${
            tenant.isActive
              ? "text-amber-700 hover:bg-amber-50"
              : "text-emerald-700 hover:bg-emerald-50"
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{tenant.isActive ? "Deactivate" : "Activate"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            close();
            onDelete(tenant);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
          <span>Delete</span>
        </button>
      </div>
    )}
  </Dropdown>
);
