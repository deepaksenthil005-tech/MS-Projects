"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  ExternalLink,
  Loader2,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import Button from "@/components/ui/Button";
import StudentAvatar from "@/modules/admin/components/StudentAvatar";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import { CourseStudentsMobileList } from "./CourseStudentsMobileList";

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const getEnrolmentBadgeStyle = (status?: string | null) => {
  const s = status?.toLowerCase() || "pending";
  if (s === "approved") {
    return {
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
    };
  }
  if (s === "rejected") {
    return {
      pill: "bg-rose-50 text-rose-700 border-rose-200",
      dot: "bg-rose-500",
    };
  }
  if (s === "completed") {
    return {
      pill: "bg-blue-50 text-blue-700 border-blue-200",
      dot: "bg-blue-500",
    };
  }
  if (s === "cancelled") {
    return {
      pill: "bg-slate-100 text-slate-600 border-slate-200",
      dot: "bg-slate-400",
    };
  }
  return {
    pill: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  };
};

export interface EnrolledStudent {
  enrolmentId: string;
  studentId: string;
  studentCode?: string | null;
  studentName?: string | null;
  studentEmail?: string | null;
  profileImage?: string | null;
  status?: string | null;
  requestedAt?: string | null;
  createdAt?: string | null;
}

export interface CourseStudentsTabProps {
  students: EnrolledStudent[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize?: number;
  isLoading: boolean;
  isFetching?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onPageChange: (page: number) => void;
  onEnrollStudent?: () => void;
  readOnly?: boolean;
}

export const CourseStudentsTab: React.FC<CourseStudentsTabProps> = ({
  students,
  totalCount,
  totalPages,
  currentPage,
  pageSize = 8,
  isLoading,
  isFetching = false,
  searchQuery = "",
  onSearchChange,
  onPageChange,
  onEnrollStudent,
  readOnly = false,
}) => {
  const columns: CommonTableColumn<EnrolledStudent>[] = [
    {
      key: "student",
      header: "Student",
      className: "py-3.5 px-4",
      render: (enroll) => (
        <div className="flex items-center gap-3 min-w-0">
          <StudentAvatar
            userId={enroll.studentId}
            fullName={enroll.studentName || undefined}
            profileImage={enroll.profileImage}
            size="sm"
          />
          <div className="min-w-0">
            <p className="font-bold text-slate-900 leading-snug truncate">
              {enroll.studentName || "Student"}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {enroll.studentEmail}
            </p>
          </div>
        </div>
      ),
    },
    ...(readOnly
      ? [
          {
            key: "studentId",
            header: "Student ID",
            className: "py-3.5 px-4 whitespace-nowrap",
            render: (enroll: EnrolledStudent) => (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs font-semibold">
                {enroll.studentCode || enroll.studentId}
              </span>
            ),
          },
        ]
      : []),
    {
      key: "enrolledDate",
      header: "Enrolled Date",
      className:
        "py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 font-medium",
      render: (enroll) => formatDate(enroll.requestedAt || enroll.createdAt),
    },
    {
      key: "status",
      header: "Status",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (enroll) => {
        const badge = getEnrolmentBadgeStyle(enroll.status);
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
            {enroll.status || "Pending"}
          </span>
        );
      },
    },
    ...(!readOnly
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "py-3.5 px-4 whitespace-nowrap",
            render: (enroll: EnrolledStudent) => (
              <div className="inline-flex items-center justify-end gap-2">
                <Link
                  href={`/admin/enrollments?enrolmentId=${encodeURIComponent(enroll.enrolmentId)}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-600 text-xs font-semibold transition-all shadow-2xs"
                >
                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Enrolment</span>
                </Link>
                <Link
                  href={`/admin/approve-students/${enroll.studentId}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 text-indigo-700 text-xs font-semibold transition-all"
                >
                  <span>Profile</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </Link>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="pt-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Enrolled Students
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-100 tabular-nums">
              {totalCount}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Students currently enrolled or pending approval for this course.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {onSearchChange && (
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search name, email, status..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/70 focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
          {onEnrollStudent && !readOnly && (
            <Button
              variant="primary"
              size="sm"
              onClick={onEnrollStudent}
              leftIcon={<UserPlus className="w-4 h-4" />}
              className="shrink-0"
            >
              Enroll Student
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading student roster...</p>
        </div>
      ) : students.length === 0 ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              width={180}
              height={180}
            />
          }
          title={searchQuery ? "No students found" : "No students enrolled yet"}
          description={
            searchQuery
              ? `No enrolled students match your search for "${searchQuery}".`
              : "When students enroll or request admission to this course, they will appear here."
          }
          actionLabel={searchQuery ? "Clear Search" : undefined}
          onAction={searchQuery ? () => onSearchChange?.("") : undefined}
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop & Tablet Table */}
          <div className="hidden sm:block">
            <CommonTable
              columns={columns}
              data={students}
              getRowKey={(enroll) => enroll.enrolmentId}
              containerClassName="border border-slate-200/90 rounded-2xl overflow-hidden overflow-x-auto bg-white"
              tableClassName="min-w-[560px] text-left text-xs sm:text-sm"
              headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80"
              bodyClassName="divide-y divide-slate-100"
              rowClassName="hover:bg-slate-50/80 transition-colors"
            />
          </div>

          <CourseStudentsMobileList
            students={students}
            readOnly={readOnly}
            formatDate={formatDate}
            getBadgeStyle={getEnrolmentBadgeStyle}
          />

          {/* Pagination */}
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            isLoading={isFetching}
            onPageChange={onPageChange}
            showPageNumbers
            alwaysShow
            itemLabel="students"
          />
        </div>
      )}
    </div>
  );
};

export default CourseStudentsTab;
