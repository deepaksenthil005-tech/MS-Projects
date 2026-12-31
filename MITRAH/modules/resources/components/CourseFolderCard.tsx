"use client";

import React from "react";
import { Folder, ChevronRight, CheckCircle2 } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";

export interface EnrolledCourseItem {
  courseId: string;
  courseTitle: string;
  enrolmentId?: string;
  approvedAt?: string | null;
  requestedAt?: string;
  createdAt?: string;
}

export interface CourseFolderCardProps {
  course: EnrolledCourseItem;
  index?: number;
  onOpen: (course: EnrolledCourseItem) => void;
  viewMode?: "grid" | "list";
}

/**
 * Authentic vector Folder graphic with back tab, peeking sheets, and front flap.
 */
export const FolderGraphic: React.FC<{
  className?: string;
  isOpen?: boolean;
}> = ({ className = "w-28 h-24", isOpen = false }) => {
  return (
    <svg
      viewBox="0 0 100 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Backplate gradient */}
        <linearGradient id="folderBack" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        {/* Paper sheet gradient */}
        <linearGradient id="folderPaper" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>

        {/* Front flap gradient (closed) */}
        <linearGradient id="folderFront" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        {/* Front flap gradient (open) */}
        <linearGradient id="folderFrontOpen" x1="0" y1="0" x2="0" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Flap shadow filter */}
        <filter
          id="folderShadow"
          x="-10%"
          y="-10%"
          width="120%"
          height="130%"
          filterUnits="userSpaceOnUse"
        >
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3"
            floodColor="#78350F"
            floodOpacity="0.18"
          />
        </filter>
      </defs>

      {/* ── 1. Back Folder Tab & Body ── */}
      <path
        d="M6 16C6 11.5817 9.58172 8 14 8H35.1716C37.2933 8 39.3283 8.84285 40.8284 10.3431L44.6569 14.1716C46.1569 15.6717 48.192 16.5146 50.3137 16.5146H86C90.4183 16.5146 94 20.0963 94 24.5146V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V16Z"
        fill="url(#folderBack)"
      />

      {/* Tab top shine */}
      <path
        d="M14 9.5H35C36.8 9.5 38.5 10.2 39.8 11.5L43.6 15.3C44.9 16.6 46.6 17.3 48.4 17.3H86"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* ── 2. Peeking Sheets Inside ── */}
      {/* Back sheet (slightly tilted) */}
      <rect
        x="18"
        y="12"
        width="64"
        height="32"
        rx="3"
        fill="url(#folderPaper)"
        transform="rotate(-2 50 28)"
        opacity="0.85"
      />
      {/* Front sheet (straight with lines) */}
      <g
        transform={isOpen ? "translate(0, -6)" : "translate(0, 0)"}
        className="transition-transform duration-300"
      >
        <rect
          x="20"
          y="14"
          width="60"
          height="32"
          rx="3"
          fill="url(#folderPaper)"
          stroke="#E2E8F0"
          strokeWidth="0.8"
        />
        {/* Document lines */}
        <line
          x1="26"
          y1="20"
          x2="42"
          y2="20"
          stroke="#6366F1"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="26"
          y1="26"
          x2="68"
          y2="26"
          stroke="#CBD5E1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="26"
          y1="31"
          x2="56"
          y2="31"
          stroke="#E2E8F0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* ── 3. Front Flap (Open vs Closed) ── */}
      {isOpen ? (
        <path
          d="M4 34C4 29.5817 7.58172 26 12 26H88C92.4183 26 96 29.5817 96 34L92 70C92 74.4183 88.4183 78 84 78H16C11.5817 78 8 74.4183 8 70L4 34Z"
          fill="url(#folderFrontOpen)"
          filter="url(#folderShadow)"
        />
      ) : (
        <path
          d="M6 28C6 23.5817 9.58172 20 14 20H86C90.4183 20 94 23.5817 94 28V68C94 72.4183 90.4183 76 86 76H14C9.58172 76 6 72.4183 6 68V28Z"
          fill="url(#folderFront)"
          filter="url(#folderShadow)"
        />
      )}

      {/* Front flap top highlight */}
      <path
        d={isOpen ? "M12 27.5H88" : "M14 21.5H86"}
        stroke="white"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const CourseFolderCard: React.FC<CourseFolderCardProps> = ({
  course,
  index = 0,
  onOpen,
  viewMode = "grid",
}) => {
  const formattedApprovedDate = formatDate(
    course.approvedAt || course.requestedAt,
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(course);
    }
  };

  // ── List View Row (Google Drive / Finder Style) ─────────────────────────────
  if (viewMode === "list") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(course)}
        onKeyDown={handleKeyDown}
        className="group flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 border-l-4 border-l-amber-400 hover:border-amber-400 hover:bg-amber-50/20 hover:shadow-sm transition-all duration-200 cursor-pointer text-left select-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-xl bg-amber-50/80 border border-amber-200/60 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-amber-100/70 transition-all shadow-2xs">
            <FolderGraphic
              className="w-8 h-7 group-hover:hidden"
              isOpen={false}
            />
            <FolderGraphic
              className="w-8 h-7 hidden group-hover:block"
              isOpen={true}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                {course.courseTitle}
              </h3>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Enrolled</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5 truncate">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 shadow-2xs">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Enrolled</span>
              </span>{" "}
              • {formattedApprovedDate ? ` ${formattedApprovedDate}` : "Active"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-3">
          <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:text-indigo-700">
            Open Folder
          </span>
          <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-indigo-50 group-hover:text-indigo-600 text-slate-400 flex items-center justify-center transition-colors">
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    );
  }

  // ── Grid View: Large Folder Icon with Course Name Below ────────────────────
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(course)}
      onKeyDown={handleKeyDown}
      className="group relative flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl hover:bg-slate-100/70 hover:shadow-2xs transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Large Folder Graphic */}
      <div className="relative mb-3 flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-108 group-hover:-translate-y-1">
        <FolderGraphic
          className="w-28 h-24 sm:w-32 sm:h-28 md:w-36 md:h-30 drop-shadow-sm group-hover:hidden"
          isOpen={false}
        />
        <FolderGraphic
          className="w-28 h-24 sm:w-32 sm:h-28 md:w-36 md:h-30 drop-shadow-md hidden group-hover:block"
          isOpen={true}
        />
      </div>

      {/* Course Title (Below the Folder Icon) */}
      <Tooltip content={course.courseTitle}>
        <h3 className="text-sm sm:text-base font-bold text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug tracking-tight max-w-[220px] break-words [overflow-wrap:anywhere]">
          {course.courseTitle}
        </h3>
      </Tooltip>

      {/* Enrolled Badge & Date */}
      <div className="flex items-center justify-center gap-1.5 mt-2 flex-wrap">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 shadow-2xs">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Enrolled</span>
        </span>
        {formattedApprovedDate && (
          <span className="text-[11px] text-slate-400 font-medium">
            {formattedApprovedDate}
          </span>
        )}
      </div>
    </div>
  );
};

export default CourseFolderCard;
