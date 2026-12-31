"use client";

import React from "react";
import { Layers, RefreshCw, Plus } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import Button from "@/components/ui/Button";

export interface BatchHeaderProps {
  isFetching: boolean;
  onRefresh: () => void;
  onOpenCreate?: () => void;
  readOnly?: boolean;
}

export const BatchHeader: React.FC<BatchHeaderProps> = ({
  isFetching,
  onRefresh,
  onOpenCreate,
  readOnly = false,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
          <Layers className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Batches
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            Create, organize, and manage course batches and student rosters.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 self-stretch sm:self-auto flex-wrap">
        <Tooltip content="Refresh batches">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            leftIcon={
              <RefreshCw
                className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
              />
            }
            className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 flex-1 sm:flex-none py-2.5"
            aria-label="Refresh batches"
          >
            Refresh
          </Button>
        </Tooltip>

        {!readOnly && onOpenCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenCreate}
            leftIcon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            className="flex-1 sm:flex-none py-2.5"
          >
            Create Batch
          </Button>
        )}
      </div>
    </div>
  );
};

export default BatchHeader;
