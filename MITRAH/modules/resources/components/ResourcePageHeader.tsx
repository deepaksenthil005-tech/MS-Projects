"use client";

import React from "react";
import { FolderDown } from "lucide-react";

export interface ResourcePageHeaderProps {
  title?: string;
  description?: string;
  totalResources?: number;
  countLabel?: string;
  badgeIcon?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  backButton?: React.ReactNode;
}

export const ResourcePageHeader: React.FC<ResourcePageHeaderProps> = ({
  title = "Learning Resources",
  description = "Browse cheat sheets, project templates, datasets, and guides.",
  totalResources,
  countLabel = "Resources",
  badgeIcon,
  breadcrumbs,
  backButton,
}) => {
  return (
    <div className="space-y-3 pb-2 border-b border-slate-200/60 min-w-0">
      {/* Optional Breadcrumbs / Back button row */}
      {(breadcrumbs || backButton) && (
        <div className="flex items-center justify-between gap-3 min-w-0">
          {breadcrumbs && <div className="min-w-0 flex-1">{breadcrumbs}</div>}
          {backButton && <div className="shrink-0">{backButton}</div>}
        </div>
      )}

      {/* Main Header Content */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 min-w-0">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words [overflow-wrap:anywhere]">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-slate-500 mt-1 font-normal break-words [overflow-wrap:anywhere]">
              {description}
            </p>
          )}
        </div>

        {/* Summary Badge */}
        {typeof totalResources === "number" && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-600 self-start sm:self-auto shrink-0 shadow-2xs sm:mt-1">
            <span className="flex items-center gap-1.5 text-indigo-700 font-bold">
              {badgeIcon ?? <FolderDown className="w-4 h-4 text-indigo-600" />}
              {totalResources} {countLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourcePageHeader;
