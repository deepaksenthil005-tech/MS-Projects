"use client";

import React from "react";
import { Search, X } from "lucide-react";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import EmptyState from "@/components/ui/EmptyState";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../../public/animations/empty.json";
import Pagination from "@/components/ui/Pagination";
import StudentAvatar from "@/modules/admin/components/StudentAvatar";
import type { BatchStudentResponseDto } from "@/types/batch";
import { formatCompactDate } from "../../utils/formatters";

export type MentorBatchStudentRow = BatchStudentResponseDto & {
  studentCode?: string | null;
  profileImage?: string | null;
};

export interface MentorBatchRosterSectionProps {
  students: MentorBatchStudentRow[];
  totalCount: number;
  page: number;
  totalPages: number;
  pageSize: number;
  search: string;
  onSearchChange: (val: string) => void;
  onPageChange: (page: number) => void;
}

export const MentorBatchRosterSection: React.FC<
  MentorBatchRosterSectionProps
> = ({
  students,
  totalCount,
  page,
  totalPages,
  pageSize,
  search,
  onSearchChange,
  onPageChange,
}) => {
  const columns: CommonTableColumn<MentorBatchStudentRow>[] = [
    {
      key: "studentId",
      header: "Student ID",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (student) => (
        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs font-semibold">
          ST-
          {student.studentCode || student.studentId.slice(0, 4).toUpperCase()}
        </span>
      ),
    },
    {
      key: "studentName",
      header: "Name",
      className: "py-3.5 px-4",
      render: (student) => (
        <div className="flex items-center gap-2.5">
          <StudentAvatar
            userId={student.studentId}
            fullName={student.studentName}
            profileImage={student.profileImage}
            size="sm"
          />
          <span className="font-bold text-slate-900">
            {student.studentName}
          </span>
        </div>
      ),
    },
    {
      key: "studentEmail",
      header: "Email",
      className: "py-3.5 px-4 text-xs text-slate-600",
    },
    {
      key: "assignedAt",
      header: "Date",
      className: "py-3.5 px-4 whitespace-nowrap text-xs text-slate-600",
      render: (student) => formatCompactDate(student.assignedAt),
    },
    {
      key: "isActive",
      header: "Status",
      className: "py-3.5 px-4 whitespace-nowrap",
      render: (student) => (
        <span
          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
            student.isActive
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
        >
          {student.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Batch Student Roster ({totalCount})
          </h2>
          <p className="text-xs text-slate-500">
            Students enrolled in this Admin-approved batch (view-only)
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, ID, email, or phone..."
            className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {students.length === 0 ? (
        <EmptyState
          animation={
            <LottieAnimation
              animationData={emptyAnimation}
              width={180}
              height={180}
              loop
            />
          }
          title="No students found"
          description={
            search
              ? `No enrolled students matched "${search}".`
              : "No students have been assigned to this batch yet."
          }
        />
      ) : (
        <CommonTable
          columns={columns}
          data={students}
          getRowKey={(student) => student.id}
          containerClassName="border border-slate-200/90 rounded-2xl overflow-hidden overflow-x-auto"
          tableClassName="min-w-[640px] text-left text-xs sm:text-sm"
          headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80"
          bodyClassName="divide-y divide-slate-100"
          rowClassName="hover:bg-slate-50/80 transition-colors"
        />
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={pageSize}
        onPageChange={onPageChange}
        itemLabel="students"
        variant="numbered"
        showPageNumbers
      />
    </section>
  );
};
