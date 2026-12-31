"use client";

import React from "react";
import Link from "next/link";
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Phone,
  MoreHorizontal,
  MapPin,
  Building,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import Dropdown from "@/components/ui/Dropdown";
import Tooltip from "@/components/ui/Tooltip";
import { usePortalBase } from "@/hooks/usePortalBase";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import type { Student } from "@/types/student";
import type { Mentor } from "@/types/mentor";
import { type AdminStatus as Status } from "@/constants/admin";
import { STATUS_CONFIG } from "./StudentFilters";
import { getUserData } from "@/lib/utils/cookies";
import { toPascalCase } from "@/utils/formatters";
import emptyAnimation from "./../../../../public/animations/empty.json";
import LottieAnimation from "@/components/common/LottieAnimation";
import StudentAvatar from "./StudentAvatar";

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

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [];
  if (current <= 3) {
    pages.push(1, 2, 3, 4, "...", total);
  } else if (current >= total - 2) {
    pages.push(1, "...", total - 3, total - 2, total - 1, total);
  } else {
    pages.push(1, "...", current - 1, current, current + 1, "...", total);
  }
  return pages;
}

export interface StudentListProps {
  entityType?: "student" | "mentor";
  students: Student[];
  mentors?: Mentor[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  totalCount: number;
  currentPage: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onApprove: (studentId: string, currentStatus?: string) => void;
  onReject: (student: Student) => void;
  approvingStudentId: string | null;
  isRejecting: boolean;
  onToggleStatus?: (id: string, action: "enable" | "disable") => void;
  togglingStudentId?: string | null;
  onEditMentor?: (mentor: Mentor) => void;
  onDeleteMentor?: (mentor: Mentor) => void;
}

export const StudentList: React.FC<StudentListProps> = ({
  entityType = "student",
  students,
  mentors = [],
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  totalCount,
  currentPage,
  pageSize = 10,
  onPageChange,
  onApprove,
  onReject,
  approvingStudentId,
  isRejecting,
  onToggleStatus,
  togglingStudentId,
  onEditMentor,
  onDeleteMentor,
}) => {
  const isMentor = entityType === "mentor";
  const portalBase = usePortalBase();
  const studentDetailHref = (studentId: string) =>
    `${portalBase}/approve-students/${studentId}`;
  const mentorDetailHref = (mentorId: number | string) =>
    `${portalBase}/mentors/${mentorId}`;
  const entityPlural = isMentor ? "mentors" : "students";
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const isSuperAdmin = getUserData()?.role?.toLowerCase() === "superadmin";
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <p className="font-medium">Loading {entityPlural}…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">
          Failed to load {entityPlural}
        </h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          {errorMessage ||
            "An unexpected error occurred while communicating with the server."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  if ((isMentor ? mentors.length : students.length) === 0) {
    return (
      <div className="flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center">
        <LottieAnimation animationData={emptyAnimation} />

        <p className="text-sm font-medium text-slate-500 mt-2">
          No {entityPlural} found matching your criteria.
        </p>
      </div>
    );
  }

  const renderActions = (
    student: Student,
    statusKey: Status,
    cfg: (typeof STATUS_CONFIG)[Status],
    isPending: boolean,
    isApproving: boolean,
  ) => {
    if (isApproving) {
      return (
        <Tooltip content="Approving student...">
          <div
            className="w-8 h-8 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs"
            aria-label="Approving student..."
          >
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        </Tooltip>
      );
    }

    return (
      <Dropdown
        align="right"
        direction="auto"
        menuClassName="!min-w-[170px] !rounded-xl !p-1.5 shadow-xl border-slate-200/90 z-30"
        trigger={(isOpen) => (
          <Tooltip content="Actions">
            <div
              className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center cursor-pointer select-none ${
                isOpen
                  ? "border-indigo-300 bg-indigo-50/70 text-indigo-600 shadow-2xs"
                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs"
              }`}
              aria-label="Actions"
            >
              <MoreHorizontal className="w-4 h-4" />
            </div>
          </Tooltip>
        )}
      >
        {(close) => (
          <div className="space-y-0.5" role="menu">
            {/* 1. View Profile */}
            <Link
              href={studentDetailHref(student.userId)}
              onClick={close}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
              <span>View Profile</span>
            </Link>

            <div className="my-1 border-t border-slate-100" />

            {/* 2. Approve */}
            <Tooltip
              content={
                !isPending
                  ? `Student is ${cfg.label}`
                  : "Approve student registration"
              }
              position="left"
            >
              <button
                type="button"
                disabled={!isPending || isApproving || isRejecting}
                onClick={() => {
                  close();
                  onApprove(student.userId, statusKey);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left ${
                  !isPending
                    ? "text-slate-400 opacity-50 cursor-not-allowed"
                    : "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Approve</span>
                </div>
              </button>
            </Tooltip>

            {/* 3. Reject */}
            <Tooltip
              content={
                !isPending
                  ? `Student is ${cfg.label}`
                  : "Reject student registration"
              }
              position="left"
            >
              <button
                type="button"
                disabled={!isPending || isApproving || isRejecting}
                onClick={() => {
                  close();
                  onReject(student);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left ${
                  !isPending
                    ? "text-slate-400 opacity-50 cursor-not-allowed"
                    : "text-rose-700 hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <XCircle className="w-3.5 h-3.5 text-rose-500" />
                  <span>Reject</span>
                </div>
              </button>
            </Tooltip>
          </div>
        )}
      </Dropdown>
    );
  };

  const renderAccountToggle = (
    student: Student,
    canToggle: boolean,
    isToggling: boolean,
  ) => (
    <div className="inline-flex items-center justify-center gap-2">
      <Tooltip
        content={
          !canToggle
            ? "Account status can only be toggled for approved or disabled students"
            : student.isActive
              ? "Account is Active. Click to disable"
              : "Account is Disabled. Click to enable"
        }
      >
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(student.isActive)}
          onClick={() => {
            if (!canToggle || !onToggleStatus) return;
            onToggleStatus(
              student.userId,
              student.isActive ? "disable" : "enable",
            );
          }}
          disabled={!canToggle || isToggling}
          className={`relative inline-flex h-5 w-9 shrink-0 p-0.5 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
            !canToggle
              ? "bg-slate-200 cursor-not-allowed opacity-40"
              : isToggling
                ? "bg-slate-300 cursor-wait opacity-70"
                : student.isActive
                  ? "bg-emerald-500 hover:bg-emerald-600 cursor-pointer"
                  : "bg-slate-300 hover:bg-slate-400 cursor-pointer"
          }`}
          aria-label="Toggle student account status"
        >
          <span className="sr-only">Toggle student account status</span>
          <span
            className={`inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
              canToggle && student.isActive ? "translate-x-4" : "translate-x-0"
            }`}
          >
            {isToggling && (
              <Loader2 className="w-2.5 h-2.5 animate-spin text-slate-500" />
            )}
          </span>
        </button>
      </Tooltip>

      <span
        className={`text-xs font-semibold select-none min-w-[50px] text-left ${
          !canToggle
            ? "text-slate-400"
            : student.isActive
              ? "text-emerald-700"
              : "text-slate-500"
        }`}
      >
        {!canToggle ? "Inactive" : student.isActive ? "Active" : "Disabled"}
      </span>
    </div>
  );

  const renderMentorToggle = (mentor: Mentor) => {
    const isToggling = togglingStudentId === String(mentor.id);
    return (
      <div className="inline-flex items-center justify-center gap-2">
        <Tooltip
          content={
            mentor.isActive
              ? "Account is Active. Click to disable"
              : "Account is Inactive. Click to enable"
          }
        >
          <button
            type="button"
            role="switch"
            aria-checked={mentor.isActive}
            onClick={() =>
              onToggleStatus?.(
                String(mentor.id),
                mentor.isActive ? "disable" : "enable",
              )
            }
            disabled={isToggling}
            className={`relative inline-flex h-5 w-9 shrink-0 p-0.5 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
              isToggling
                ? "bg-slate-300 cursor-wait opacity-70"
                : mentor.isActive
                  ? "bg-emerald-500 hover:bg-emerald-600 cursor-pointer"
                  : "bg-slate-300 hover:bg-slate-400 cursor-pointer"
            }`}
            aria-label="Toggle mentor account status"
          >
            <span className="sr-only">Toggle mentor account status</span>
            <span
              className={`inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                mentor.isActive ? "translate-x-4" : "translate-x-0"
              }`}
            >
              {isToggling && (
                <Loader2 className="w-2.5 h-2.5 animate-spin text-slate-500" />
              )}
            </span>
          </button>
        </Tooltip>
        <span
          className={`text-xs font-semibold select-none min-w-[50px] text-left ${
            mentor.isActive ? "text-emerald-700" : "text-slate-500"
          }`}
        >
          {mentor.isActive ? "Active" : "Inactive"}
        </span>
      </div>
    );
  };

  const renderMentorActions = (mentor: Mentor) => {
    const isToggling = togglingStudentId === String(mentor.id);
    return (
      <Dropdown
        align="right"
        direction="auto"
        menuClassName="!min-w-[175px] !rounded-xl !p-1.5 shadow-xl border-slate-200/90 z-30"
        trigger={(isOpen) => (
          <Tooltip content="Actions">
            <div
              className={`w-8 h-8 rounded-lg border transition inline-flex items-center justify-center cursor-pointer select-none ${
                isOpen
                  ? "border-indigo-300 bg-indigo-50/70 text-indigo-600 shadow-2xs"
                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs"
              }`}
              aria-label="Actions"
            >
              <MoreHorizontal className="w-4 h-4" />
            </div>
          </Tooltip>
        )}
      >
        {(close) => (
          <div className="space-y-0.5" role="menu">
            <Link
              href={mentorDetailHref(mentor.id)}
              onClick={close}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>View Profile</span>
            </Link>
            {onEditMentor && (
              <button
                type="button"
                onClick={() => {
                  close();
                  onEditMentor(mentor);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors text-left cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-slate-400" />
                <span>Edit Mentor</span>
              </button>
            )}
            <div className="my-1 border-t border-slate-100" />
            <button
              type="button"
              disabled={isToggling}
              onClick={() => {
                close();
                onToggleStatus?.(
                  String(mentor.id),
                  mentor.isActive ? "disable" : "enable",
                );
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer disabled:opacity-50 ${
                mentor.isActive
                  ? "text-amber-700 hover:bg-amber-50"
                  : "text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{mentor.isActive ? "Disable" : "Enable"}</span>
            </button>
            {onDeleteMentor && (
              <button
                type="button"
                onClick={() => {
                  close();
                  onDeleteMentor(mentor);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete</span>
              </button>
            )}
          </div>
        )}
      </Dropdown>
    );
  };

  const mentorColumns: CommonTableColumn<Mentor>[] = [
    {
      key: "code",
      header: "Code",
      className: "py-3.5 pl-5 pr-3 w-24 min-w-[100px] whitespace-nowrap",
      render: (mentor) => (
        <span className="inline-flex px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold whitespace-nowrap">
          {mentor.mentorCode || `#${mentor.id}`}
        </span>
      ),
    },
    {
      key: "mentor",
      header: "Mentor",
      className: "py-3.5 px-4",
      render: (mentor) => {
        const mentorContent = (
          <>
            <StudentAvatar
              userId={String(mentor.id)}
              fullName={toPascalCase(mentor.fullName)}
              size="md"
              className="group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 max-w-[180px]">
              <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate leading-snug">
                {toPascalCase(mentor.fullName)}
              </p>
              <p className="text-xs text-slate-400 truncate">{mentor.email}</p>
            </div>
          </>
        );

        return (
          <Tooltip content={`View ${toPascalCase(mentor.fullName)}'s profile`}>
            <Link
              href={mentorDetailHref(mentor.id)}
              className="flex items-center gap-3 group cursor-pointer"
            >
              {mentorContent}
            </Link>
          </Tooltip>
        );
      },
    },
    {
      key: "designation",
      header: "Role & Specialization",
      className: "py-3.5 px-4 max-w-[175px]",
      render: (mentor) => (
        <div className="min-w-0 max-w-[160px]">
          <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">
            {mentor.designation || "—"}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {mentor.specialization || "General"}
          </p>
        </div>
      ),
    },
    ...(isSuperAdmin
      ? [
          {
            key: "tenant",
            header: "Tenant",
            className: "py-3.5 px-4 w-40 max-w-[160px] whitespace-nowrap",
            render: (mentor: Mentor) => (
              <Tooltip content={toPascalCase(mentor.tenantName || "—")}>
                <div className="flex items-center gap-1 text-xs text-slate-500 max-w-[140px] min-w-0">
                  <Building className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {toPascalCase(mentor.tenantName || "—")}
                  </span>
                </div>
              </Tooltip>
            ),
          },
        ]
      : []),
    {
      key: "classLocation",
      header: "Class Location",
      className: "py-3.5 px-4 w-64 max-w-[170px]",
      render: (mentor) => (
        <Tooltip content={mentor.locationName || "—"}>
          <div className="flex items-center gap-1 text-xs text-slate-500 max-w-[120px] min-w-0">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate">{mentor.locationName || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      className: "py-3.5 px-4 w-36 whitespace-nowrap",
      render: (mentor) => (
        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-700 font-medium">
          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate max-w-[120px]">
            {mentor.phoneNumber || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "py-3.5 px-4 w-32 whitespace-nowrap",
      render: renderMentorToggle,
    },
    {
      key: "actions",
      header: "Actions",
      className: "py-3.5 pr-5 pl-3 w-20 whitespace-nowrap",
      render: (mentor) => (
        <div className="flex items-center justify-center">
          {renderMentorActions(mentor)}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* Mobile Card List (<lg) */}
      <div
        className={`grid grid-cols-1 gap-3 p-4 lg:hidden transition-opacity duration-200 ${
          isFetching ? "opacity-75" : "opacity-100"
        }`}
      >
        {isMentor
          ? mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={mentorDetailHref(mentor.id)}
                    className="flex items-center gap-3 group cursor-pointer min-w-0"
                  >
                    <StudentAvatar
                      userId={String(mentor.id)}
                      fullName={toPascalCase(mentor.fullName)}
                      size="lg"
                      className="group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate leading-snug">
                        {toPascalCase(mentor.fullName)}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {mentor.email}
                      </p>
                    </div>
                  </Link>
                  <div className="shrink-0 flex items-center">
                    {renderMentorActions(mentor)}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {mentor.phoneNumber || "—"}
                  </span>
                  <span className="shrink-0 text-slate-500 truncate max-w-[160px]">
                    {mentor.locationName || formatDate(mentor.createdAt)}
                  </span>
                </div>
                {isSuperAdmin && mentor.tenantName && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Building className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      Tenant: {toPascalCase(mentor.tenantName)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                    {mentor.mentorCode || `#${mentor.id}`}
                  </span>
                  <div className="shrink-0">{renderMentorToggle(mentor)}</div>
                </div>
              </div>
            ))
          : students.map((student) => {
              const statusKey = (student.approvalStatus?.toLowerCase() ||
                "pending") as Status;
              const canToggle =
                statusKey === "approved" || statusKey === "disabled";
              const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
              const StatusIcon = cfg.icon;
              const isApproving = approvingStudentId === student.userId;
              const isPending = statusKey === "pending";
              const isToggling = togglingStudentId === student.userId;

              return (
                <div
                  key={student.userId}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm space-y-3"
                >
                  {/* Row 1: Student Avatar + Name + Email + Actions */}
                  <div className="flex items-center justify-between gap-3">
                    <Tooltip
                      content={`View ${toPascalCase(student.fullName)}'s profile & courses`}
                    >
                      <Link
                        href={studentDetailHref(student.userId)}
                        className="flex items-center gap-3 group cursor-pointer min-w-0"
                      >
                        <StudentAvatar
                          userId={student.userId}
                          fullName={toPascalCase(student.fullName)}
                          profileImage={student.profileImage}
                          size="lg"
                          className="group-hover:scale-105 transition-transform"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 transition truncate leading-snug">
                            {toPascalCase(student.fullName)}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            {student.email}
                          </p>
                        </div>
                      </Link>
                    </Tooltip>

                    <div className="shrink-0 flex items-center">
                      {renderActions(
                        student,
                        statusKey,
                        cfg,
                        isPending,
                        isApproving,
                      )}
                    </div>
                  </div>

                  {/* Row 2: Phone + Applied Date */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                        {student.phoneNumber && student.isWhatsAppNumber ? (
                          <Tooltip content="Open WhatsApp chat">
                            <a
                              href={`https://wa.me/${student.phoneNumber.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="opacity-85 hover:opacity-100 hover:scale-110 transition-transform flex items-center justify-center"
                              aria-label="Open WhatsApp chat"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5"
                                aria-label="WhatsApp"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="#25D366"
                              >
                                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.37c.01-4.54 3.7-8.24 8.25-8.24zM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.07-.1-.23-.16-.48-.27-.25-.11-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.82-.79 1-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43l-.47-.01z" />
                              </svg>
                            </a>
                          </Tooltip>
                        ) : student.phoneNumber ? (
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                        ) : null}
                      </span>
                      <span className="text-slate-700 font-medium truncate max-w-[150px]">
                        {student.phoneNumber || "—"}
                      </span>
                    </div>

                    <div className="shrink-0 text-slate-500 whitespace-nowrap">
                      <span className="text-slate-400">Applied: </span>
                      <span className="font-medium text-slate-700">
                        {formatDate(student.createdAt)}
                      </span>
                    </div>
                  </div>
                  {/* Class Location */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {student.locationName || "—"}
                    </span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{student.address || "—"}</span>
                  </div>
                  {isSuperAdmin && student.tenantName && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Building className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        Tenant: {toPascalCase(student.tenantName)}
                      </span>
                    </div>
                  )}

                  {/* Row 3: Approval Status Chip + Account Switch */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.chip}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>

                    <div className="shrink-0">
                      {renderAccountToggle(student, canToggle, isToggling)}
                    </div>
                  </div>
                </div>
              );
            })}
      </div>

      {/* Desktop Table View (lg+) */}
      <div className="hidden lg:block">
        {isMentor ? (
          <CommonTable<Mentor>
            headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
            bodyClassName={`divide-y divide-slate-100 transition-opacity duration-200 ${isFetching ? "opacity-75" : "opacity-100"}`}
            rowClassName="hover:bg-slate-50/70 transition-colors"
            data={mentors}
            getRowKey={(mentor) => mentor.id}
            columns={mentorColumns}
          />
        ) : (
          <CommonTable
            headClassName="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 select-none"
            bodyClassName={`divide-y divide-slate-100 transition-opacity duration-200 ${isFetching ? "opacity-75" : "opacity-100"}`}
            rowClassName="hover:bg-slate-50/70 transition-colors"
            data={students}
            getRowKey={(student) => student.userId}
            columns={[
              {
                key: "student",
                header: "Student",
                className: "py-3.5 px-5",
                render: (student) => {
                  const studentContent = (
                    <>
                      <StudentAvatar
                        userId={student.userId}
                        fullName={toPascalCase(student.fullName)}
                        profileImage={student.profileImage}
                        size="md"
                        className="group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0 max-w-[200px] lg:max-w-xs">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate leading-snug">
                          {toPascalCase(student.fullName)}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {student.email}
                        </p>
                      </div>
                    </>
                  );
                  return (
                    <Tooltip
                      content={`View ${toPascalCase(student.fullName)}'s profile & courses`}
                    >
                      <Link
                        href={studentDetailHref(student.userId)}
                        className="flex items-center gap-3.5 group cursor-pointer"
                      >
                        {studentContent}
                      </Link>
                    </Tooltip>
                  );
                },
              },
              {
                key: "phone",
                header: "Phone",
                className: "py-3.5 px-4 w-44 whitespace-nowrap",
                render: (student) => (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                      {student.phoneNumber && student.isWhatsAppNumber ? (
                        <Tooltip content="Open WhatsApp chat">
                          <a
                            href={`https://wa.me/${student.phoneNumber.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="opacity-85 hover:opacity-100 hover:scale-110 transition-transform flex items-center justify-center"
                            aria-label="Open WhatsApp chat"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="w-3.5 h-3.5"
                              aria-label="WhatsApp"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="#25D366"
                            >
                              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.37c.01-4.54 3.7-8.24 8.25-8.24zM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.07-.1-.23-.16-.48-.27-.25-.11-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.82-.79 1-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43l-.47-.01z" />
                            </svg>
                          </a>
                        </Tooltip>
                      ) : student.phoneNumber ? (
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                      ) : null}
                    </span>
                    <Tooltip content={student.phoneNumber || "—"}>
                      <span className="text-xs sm:text-sm text-slate-700 font-medium truncate max-w-[140px]">
                        {student.phoneNumber || "—"}
                      </span>
                    </Tooltip>
                  </div>
                ),
              },
              {
                key: "location",
                header: "Location",
                className: "py-3.5 px-4 max-w-[170px]",
                render: (student) => (
                  <Tooltip content={student.locationName || "—"}>
                    <div className="flex items-center gap-1 text-xs text-slate-500 max-w-[140px] min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {student.locationName || "—"}
                      </span>
                    </div>
                  </Tooltip>
                ),
              },
              {
                key: "applied",
                header: "Applied",
                className: "py-3.5 px-4 w-32 whitespace-nowrap",
                render: (student) => (
                  <span className="text-xs text-slate-500 font-medium">
                    {formatDate(student.createdAt)}
                  </span>
                ),
              },
              {
                key: "location",
                header: "Class Location",
                className: "py-3.5 px-4 w-48 max-w-[200px] whitespace-nowrap",
                render: (student) => (
                  <Tooltip content={student.address || "—"}>
                    <div className="flex items-center gap-1 text-xs text-slate-500 max-w-[180px] min-w-0">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{student.address || "—"}</span>
                    </div>
                  </Tooltip>
                ),
              },
              ...(isSuperAdmin
                ? [
                    {
                      key: "tenant",
                      header: "Tenant",
                      className:
                        "py-3.5 px-4 w-40 max-w-[160px] whitespace-nowrap",
                      render: (student: Student) => (
                        <Tooltip
                          content={toPascalCase(student.tenantName || "—")}
                        >
                          <div className="flex items-center gap-1 text-xs text-slate-500 max-w-[140px] min-w-0">
                            <Building className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">
                              {toPascalCase(student.tenantName || "—")}
                            </span>
                          </div>
                        </Tooltip>
                      ),
                    },
                  ]
                : []),
              {
                key: "status",
                header: "Status",
                className: "py-3.5 px-4 w-32 whitespace-nowrap",
                render: (student) => {
                  const statusKey = (student.approvalStatus?.toLowerCase() ||
                    "pending") as Status;
                  const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
                  const StatusIcon = cfg.icon;
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.chip}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  );
                },
              },
              {
                key: "account",
                header: "Account",
                className: "py-3.5 px-4 w-36 whitespace-nowrap",
                render: (student) => {
                  const statusKey = (student.approvalStatus?.toLowerCase() ||
                    "pending") as Status;
                  return renderAccountToggle(
                    student,
                    statusKey === "approved" || statusKey === "disabled",
                    togglingStudentId === student.userId,
                  );
                },
              },
              {
                key: "actions",
                header: "Actions",
                className: "py-3.5 px-5 w-24 whitespace-nowrap",
                render: (student) => {
                  const statusKey = (student.approvalStatus?.toLowerCase() ||
                    "pending") as Status;
                  const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
                  return (
                    <div className="flex items-center justify-center">
                      {renderActions(
                        student,
                        statusKey,
                        cfg,
                        statusKey === "pending",
                        approvingStudentId === student.userId,
                      )}
                    </div>
                  );
                },
              },
            ]}
          />
        )}
      </div>

      {/* Pagination Footer */}
      {totalCount > 0 && (
        <div className="px-4 sm:px-6 py-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <p className="text-xs text-slate-500 font-medium text-center sm:text-left">
              Showing{" "}
              <span className="font-bold text-slate-700">{startItem}</span> to{" "}
              <span className="font-bold text-slate-700">{endItem}</span> of{" "}
              <span className="font-bold text-slate-700">{totalCount}</span>{" "}
              {entityPlural}
            </p>
            {isFetching && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                <Loader2 className="w-3 h-3 animate-spin" />
                Updating…
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
            <Tooltip content="Previous page">
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1 || isFetching}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </Tooltip>

            <div className="flex items-center gap-1 flex-wrap justify-center">
              {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                p === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="w-8 text-center text-xs text-slate-400 select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    type="button"
                    key={p}
                    onClick={() => onPageChange(p)}
                    disabled={isFetching}
                    className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
                      currentPage === p
                        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                        : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>

            <Tooltip content="Next page">
              <button
                type="button"
                onClick={() =>
                  onPageChange(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages || isFetching}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
