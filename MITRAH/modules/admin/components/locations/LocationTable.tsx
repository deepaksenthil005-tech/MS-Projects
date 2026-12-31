"use client";

import React from "react";
import {
  Calendar,
  ChevronDown,
  Edit2,
  Loader2,
  MapPin,
  Trash2,
} from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import CommonTable, { CommonTableColumn } from "@/components/ui/CommonTable";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Pagination from "@/components/ui/Pagination";
import Tooltip from "@/components/ui/Tooltip";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import type { ClassLocation } from "@/types/classLocation";

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface LocationTableProps {
  locations: ClassLocation[];
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onToggleStatus: (location: ClassLocation, nextIsActive: boolean) => void;
  togglingId: number | null;
  onOpenEdit: (location: ClassLocation) => void;
  onOpenDelete: (location: ClassLocation) => void;
  onOpenCreate: () => void;
}

export const LocationTable: React.FC<LocationTableProps> = ({
  locations,
  isLoading,
  isFetching = false,
  isError = false,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onToggleStatus,
  togglingId,
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const statusOptions: DropdownOption<"active" | "inactive">[] = [
    {
      value: "active",
      label: "Active",
      icon: <span className="w-2 h-2 rounded-full shrink-0 bg-emerald-500" />,
    },
    {
      value: "inactive",
      label: "Inactive",
      icon: <span className="w-2 h-2 rounded-full shrink-0 bg-slate-400" />,
    },
  ];

  const columns: CommonTableColumn<ClassLocation>[] = [
    {
      key: "name",
      header: "Location",
      className: "py-4 px-5",
      render: (location) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-sm sm:text-base leading-snug truncate">
              {location.name}
            </p>
            {location.tenantName && (
              <p className="text-xs font-medium text-slate-500 truncate">
                {toPascalCase(location.tenantName)}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "py-4 px-4 w-36 whitespace-nowrap",
      render: (location) => {
        const isToggling = togglingId === location.id;
        const currentValue = location.isActive ? "active" : "inactive";

        return (
          <Dropdown<"active" | "inactive">
            options={statusOptions}
            value={currentValue}
            disabled={isToggling}
            align="left"
            menuClassName="!min-w-[140px] !rounded-xl !p-1.5 shadow-lg border-slate-200/90 z-30"
            trigger={(isOpen) => (
              <Tooltip content="Click to change location status">
                <div
                  className={`inline-flex items-center gap-2 justify-between px-2.5 py-1.5 rounded-xl border shadow-2xs transition-all select-none cursor-pointer ${
                    location.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {isToggling ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <span
                        className={`w-2 h-2 rounded-full ${
                          location.isActive ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                    )}
                    <span className="text-xs font-bold">
                      {location.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </Tooltip>
            )}
            onChange={(nextVal) => {
              const nextIsActive = nextVal === "active";
              if (nextIsActive !== location.isActive) {
                onToggleStatus(location, nextIsActive);
              }
            }}
          />
        );
      },
    },
    {
      key: "createdAt",
      header: "Created",
      className: "py-4 px-4 whitespace-nowrap",
      render: (location) => (
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span>{formatDate(location.createdAt)}</span>
        </div>
      ),
    },
    {
      key: "updatedAt",
      header: "Last Updated",
      className: "py-4 px-4 whitespace-nowrap",
      render: (location) => (
        <span className="text-xs font-medium text-slate-500">
          {formatDate(location.updatedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-4 px-5 whitespace-nowrap",
      render: (location) => (
        <div className="flex items-center justify-end gap-1">
          <Tooltip content="Edit location">
            <button
              type="button"
              onClick={() => onOpenEdit(location)}
              className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
              aria-label={`Edit ${location.name}`}
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Delete location">
            <button
              type="button"
              onClick={() => onOpenDelete(location)}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              aria-label={`Delete ${location.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-10 shadow-xs flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">
          Loading locations...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load locations"
        description="Unable to fetch class locations from the server."
        onRetry={onRetry}
      />
    );
  }

  if (locations.length === 0) {
    return (
      <EmptyState
        animation={
          <LottieAnimation
            animationData={emptyAnimation}
            width={180}
            height={180}
            loop
          />
        }
        title="No locations found"
        description="There are no locations matching your current filters. Add a location to use it when scheduling offline classes."
        actionLabel="Add First Location"
        onAction={onOpenCreate}
      />
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-opacity duration-200 ${
        isFetching ? "opacity-75" : "opacity-100"
      }`}
    >
      <CommonTable
        columns={columns}
        data={locations}
        getRowKey={(item) => String(item.id)}
        headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
        bodyClassName="divide-y divide-slate-100"
        rowClassName="hover:bg-slate-50/70 transition-colors"
      />

      <div className="px-4 sm:px-5 border-t border-slate-100">
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          isLoading={isFetching}
          onPageChange={onPageChange}
          itemLabel="locations"
          variant="numbered"
          showPageNumbers
        />
      </div>
    </div>
  );
};

export default LocationTable;
