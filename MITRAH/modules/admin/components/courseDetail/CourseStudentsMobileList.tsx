"use client";

import React from "react";
import Link from "next/link";
import { BookOpenCheck, Calendar, ExternalLink } from "lucide-react";
import StudentAvatar from "@/modules/admin/components/StudentAvatar";
import type { EnrolledStudent } from "./CourseStudentsTab";

export interface CourseStudentsMobileListProps {
  students: EnrolledStudent[];
  readOnly: boolean;
  formatDate: (dateStr?: string | null) => string;
  getBadgeStyle: (status?: string | null) => { pill: string; dot: string };
}

export const CourseStudentsMobileList: React.FC<
  CourseStudentsMobileListProps
> = ({ students, readOnly, formatDate, getBadgeStyle }) => {
  return (
    <div className="sm:hidden space-y-2.5">
      {students.map((enroll) => {
        const badge = getBadgeStyle(enroll.status);
        return (
          <div
            key={enroll.enrolmentId}
            className="p-3.5 rounded-2xl border border-slate-200/90 bg-white space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <StudentAvatar
                  userId={enroll.studentId}
                  fullName={enroll.studentName || undefined}
                  profileImage={enroll.profileImage}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {enroll.studentName || "Student"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {enroll.studentEmail}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${badge.pill}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                {enroll.status || "Pending"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 flex-wrap">
                {readOnly && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px] font-semibold">
                    {enroll.studentCode || enroll.studentId}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  {formatDate(enroll.requestedAt || enroll.createdAt)}
                </span>
              </div>
              {!readOnly && (
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/admin/enrollments?enrolmentId=${encodeURIComponent(enroll.enrolmentId)}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold"
                  >
                    <BookOpenCheck className="w-3 h-3" />
                    <span>Enrolment</span>
                  </Link>
                  <Link
                    href={`/admin/approve-students/${enroll.studentId}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-semibold"
                  >
                    <span>Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
