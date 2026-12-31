"use client";

import React from "react";
import { Plus, RefreshCw } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import Button from "@/components/ui/Button";

export interface AdminPageHeaderProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  createLabel?: string;
  refreshLabel?: string;
  extraActions?: React.ReactNode;
  isFetching: boolean;
  onRefresh: () => void;
  onOpenCreate?: () => void;
}

/**
 * Shared header for admin management pages with icon badge, title,
 * optional extra actions, refresh button, and primary create button.
 */
export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  icon,
  title,
  description,
  createLabel,
  refreshLabel = "Refresh",
  extraActions,
  isFetching,
  onRefresh,
  onOpenCreate,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">{description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 self-start sm:self-auto flex-wrap">
        {extraActions}

        <Tooltip content={refreshLabel}>
          <Button
            variant="outline"
            size="md"
            onClick={onRefresh}
            disabled={isFetching}
            leftIcon={
              <RefreshCw
                className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
              />
            }
            className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl"
            aria-label={refreshLabel}
          >
            Refresh
          </Button>
        </Tooltip>

        {createLabel && onOpenCreate && (
          <Button
            variant="primary"
            size="md"
            onClick={onOpenCreate}
            leftIcon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-xl"
          >
            {createLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default AdminPageHeader;
