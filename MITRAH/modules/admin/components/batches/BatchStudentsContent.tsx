"use client";

import React from "react";
import {
  Calendar,
  Loader2,
  Mail,
  Phone,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import StudentAvatar from "@/modules/admin/components/StudentAvatar";
import type { BatchStudentResponseDto } from "@/types/batch";

export type RosterStudentItem = BatchStudentResponseDto;

interface MentorRosterStudentExtras {
  studentCode?: string;
  phoneNumber?: string;
  profileImage?: string | null;
  enrolmentStatus?: string;
}

function formatAssignedDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const BatchStudentAssignBox: React.FC<{
  options: DropdownOption<string>[];
  selectedEnrolmentId: string;
  onSelectEnrolmentId: (id: string) => void;
  enrolmentSearch: string;
  onEnrolmentSearchChange: (val: string) => void;
  isLoadingEnrolments: boolean;
  hasMoreEnrolments: boolean;
  isFetchingMoreEnrolments: boolean;
  onLoadMore: () => void;
  isAssigning: boolean;
  onAssign: () => void;
}> = ({
  options,
  selectedEnrolmentId,
  onSelectEnrolmentId,
  enrolmentSearch,
  onEnrolmentSearchChange,
  isLoadingEnrolments,
  hasMoreEnrolments,
  isFetchingMoreEnrolments,
  onLoadMore,
  isAssigning,
  onAssign,
}) => {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 space-y-2.5">
      <p className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
        <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
        <span>Assign Approved Student</span>
      </p>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex-1 min-w-0">
          <Dropdown<string>
            options={options}
            value={selectedEnrolmentId}
            onChange={onSelectEnrolmentId}
            disabled={isAssigning}
            searchable
            searchValue={enrolmentSearch}
            onSearchChange={onEnrolmentSearchChange}
            searchPlaceholder="Search approved students..."
            isOptionsLoading={isLoadingEnrolments}
            hasMore={hasMoreEnrolments}
            isLoadingMore={isFetchingMoreEnrolments}
            onLoadMore={onLoadMore}
            emptyMessage="No unassigned approved students found"
            placeholder={
              isLoadingEnrolments
                ? "Loading approved students..."
                : options.length === 0
                  ? "No unassigned approved students for this course"
                  : "Select approved student to assign..."
            }
            fullWidth
            size="md"
          />
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={onAssign}
          disabled={!selectedEnrolmentId || isAssigning}
          isLoading={isAssigning}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Assign
        </Button>
      </div>
    </div>
  );
};

export const BatchStudentRosterList: React.FC<{
  students: RosterStudentItem[];
  isLoading: boolean;
  isFetching: boolean;
  readOnly: boolean;
  removingStudentId: string | null;
  onRemove?: (studentId: string, studentName: string) => void;
}> = ({
  students,
  isLoading,
  isFetching,
  readOnly,
  removingStudentId,
  onRemove,
}) => {
  if (isLoading) {
    return (
      <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <p className="text-xs font-medium">Loading batch students...</p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="py-10 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
        <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-bold text-slate-700">
          No students in this batch yet
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {readOnly
            ? "No students match your current search query."
            : "Assign approved students for this course above."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`divide-y divide-slate-100 rounded-2xl border border-slate-200/90 overflow-hidden transition-opacity ${
        isFetching ? "opacity-75" : "opacity-100"
      }`}
    >
      {students.map((student) => {
        const mentorStudent = student as BatchStudentResponseDto &
          MentorRosterStudentExtras;
        return (
          <div
            key={student.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/70 transition"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              {readOnly && (
                <StudentAvatar
                  userId={student.studentId}
                  fullName={student.studentName}
                  profileImage={mentorStudent.profileImage}
                  size="sm"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {student.studentName}
                  </p>
                  {readOnly && mentorStudent.studentCode && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                      {mentorStudent.studentCode}
                    </span>
                  )}
                  {readOnly && mentorStudent.enrolmentStatus && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      {mentorStudent.enrolmentStatus}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                  <span className="inline-flex items-center gap-1 truncate">
                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    {student.studentEmail}
                  </span>
                  {readOnly && mentorStudent.phoneNumber && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      {mentorStudent.phoneNumber}
                    </span>
                  )}
                  {readOnly && student.assignedAt && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      Enrolled {formatAssignedDate(student.assignedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!readOnly && onRemove && (
              <Tooltip content="Remove from batch">
                <button
                  type="button"
                  disabled={removingStudentId === student.studentId}
                  onClick={() =>
                    onRemove(student.studentId, student.studentName)
                  }
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50 shrink-0 self-end sm:self-center"
                  aria-label={`Remove ${student.studentName}`}
                >
                  {removingStudentId === student.studentId ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </Tooltip>
            )}
          </div>
        );
      })}
    </div>
  );
};
