"use client";

import React from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import type { TenantDto } from "@/types/tenant";
import {
  formatTenantDate,
  getTenantContactName,
  getTenantInitials,
  getTenantLocation,
  resolveTenantLogoUrl,
} from "../utils/tenantDisplay";
import { toPascalCase } from "@/utils/formatters";
import {
  AdministratorAccountSwitch,
  AdministratorActionsMenu,
  AdministratorStatusBadge,
  getAdministratorAvatarBg,
} from "./AdministratorRowControls";

interface AdministratorsTableViewProps {
  tenants: TenantDto[];
  detailBasePath: string;
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  isFetching: boolean;
  togglingId: number | null;
  isTogglePending: boolean;
  onPageChange: (page: number) => void;
  onEdit: (tenant: TenantDto) => void;
  onToggleStatus: (tenant: TenantDto) => void;
  onDelete: (tenant: TenantDto) => void;
}

const ContactCell: React.FC<{ phoneNumber?: string | null }> = ({
  phoneNumber,
}) => (
  <div className="flex items-center gap-2 min-w-0">
    <Tooltip content={phoneNumber || "No contact number available"}>
      <span className="text-xs sm:text-sm text-slate-700 font-medium truncate">
        {phoneNumber || "—"}
      </span>
    </Tooltip>
  </div>
);

export const AdministratorsTableView: React.FC<
  AdministratorsTableViewProps
> = ({
  tenants,
  detailBasePath,
  page,
  totalPages,
  totalCount,
  pageSize,
  isFetching,
  togglingId,
  isTogglePending,
  onPageChange,
  onEdit,
  onToggleStatus,
  onDelete,
}) => {
  const columns: CommonTableColumn<TenantDto>[] = [
    {
      key: "tenant",
      header: "Tenant",
      className: "py-3.5 px-5",
      render: (tenant) => (
        <Tooltip
          content={`View details for ${toPascalCase(tenant.tenantName)}`}
        >
          <Link
            href={`${detailBasePath}/${tenant.id}`}
            className="flex items-center gap-3.5 group cursor-pointer text-left"
          >
            <Avatar
              src={resolveTenantLogoUrl(tenant.tenantLogo)}
              initials={getTenantInitials(tenant.tenantName)}
              alt={toPascalCase(tenant.tenantName)}
              size="md"
              bgColor={getAdministratorAvatarBg(tenant.id)}
              className="group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 max-w-[210px] lg:max-w-xs">
              <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate leading-snug">
                {toPascalCase(tenant.tenantName)}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {tenant.primaryContactEmailId || getTenantContactName(tenant)}
              </p>
            </div>
          </Link>
        </Tooltip>
      ),
    },
    {
      key: "administrator",
      header: "Administrator",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (tenant) => (
        <div className="min-w-0 max-w-[170px]">
          <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">
            {getTenantContactName(tenant)}
          </p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      className: "py-3.5 px-4 w-44 whitespace-nowrap",
      render: (tenant) => (
        <ContactCell phoneNumber={tenant.primaryContactMobileNumber} />
      ),
    },
    {
      key: "location",
      header: "Location",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (tenant) => (
        <Tooltip content={getTenantLocation(tenant)}>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 max-w-[160px] truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{getTenantLocation(tenant)}</span>
          </span>
        </Tooltip>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "py-3.5 px-4 w-36 whitespace-nowrap",
      render: (tenant) => (
        <AdministratorAccountSwitch
          tenant={tenant}
          isToggling={togglingId === tenant.id && isTogglePending}
          onToggleStatus={onToggleStatus}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-3.5 px-5 w-24 whitespace-nowrap",
      render: (tenant) => (
        <div className="flex items-center justify-center">
          <AdministratorActionsMenu
            tenant={tenant}
            detailBasePath={detailBasePath}
            isToggling={togglingId === tenant.id && isTogglePending}
            onEdit={onEdit}
            onToggleStatus={onToggleStatus}
            onDelete={onDelete}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* Mobile Cards */}
      <div
        className={`grid grid-cols-1 gap-3 p-4 lg:hidden transition-opacity duration-200 ${
          isFetching ? "opacity-75" : "opacity-100"
        }`}
      >
        {tenants.map((tenant) => (
          <div
            key={tenant.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <Tooltip
                content={`View details for ${toPascalCase(tenant.tenantName)}`}
              >
                <Link
                  href={`${detailBasePath}/${tenant.id}`}
                  className="flex items-center gap-3 group cursor-pointer min-w-0 text-left"
                >
                  <Avatar
                    src={resolveTenantLogoUrl(tenant.tenantLogo)}
                    initials={getTenantInitials(tenant.tenantName)}
                    alt={toPascalCase(tenant.tenantName)}
                    size="lg"
                    bgColor={getAdministratorAvatarBg(tenant.id)}
                    className="group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate leading-snug">
                      {toPascalCase(tenant.tenantName)}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {tenant.primaryContactEmailId ||
                        getTenantContactName(tenant)}
                    </p>
                  </div>
                </Link>
              </Tooltip>
              <AdministratorActionsMenu
                tenant={tenant}
                detailBasePath={detailBasePath}
                isToggling={togglingId === tenant.id && isTogglePending}
                onEdit={onEdit}
                onToggleStatus={onToggleStatus}
                onDelete={onDelete}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <ContactCell phoneNumber={tenant.primaryContactMobileNumber} />
              <div className="shrink-0 text-slate-500 whitespace-nowrap">
                <span className="text-slate-400">Created: </span>
                <span className="font-medium text-slate-700">
                  {formatTenantDate(tenant.createdDate)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <AdministratorStatusBadge isActive={tenant.isActive} />
              <AdministratorAccountSwitch
                tenant={tenant}
                isToggling={togglingId === tenant.id && isTogglePending}
                onToggleStatus={onToggleStatus}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block">
        <CommonTable<TenantDto>
          headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
          bodyClassName={`divide-y divide-slate-100 transition-opacity duration-200 ${
            isFetching ? "opacity-75" : "opacity-100"
          }`}
          rowClassName="hover:bg-slate-50/70 transition-colors"
          data={tenants}
          getRowKey={(row) => row.id}
          columns={columns}
        />
      </div>

      {totalCount > 0 && (
        <div className="px-4 sm:px-6 bg-slate-50/50 border-t border-slate-200/80">
          <Pagination
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            itemLabel="administrators"
            alwaysShow
            showPageNumbers
            variant="numbered"
          />
        </div>
      )}
    </div>
  );
};
