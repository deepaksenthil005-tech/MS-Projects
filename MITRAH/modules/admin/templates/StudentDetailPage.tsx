"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import Tooltip from "@/components/ui/Tooltip";
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  XCircle,
  AlertCircle,
  Loader2,
  Check,
  ExternalLink,
  UserCheck,
  UserX,
  Ban,
  Search,
  X,
  Pencil,
  Trash2,
  Briefcase,
  Sparkles,
} from "lucide-react";
import {
  useStudent,
  useStudentEnrolledCourses,
  useApproveStudent,
  useRejectStudent,
  useToggleStudentStatus,
} from "@/hooks/useStudents";
import {
  useMentor,
  useToggleMentorStatus,
  useDeleteMentor,
} from "@/hooks/useMentors";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePortalBase } from "@/hooks/usePortalBase";
import { showToast } from "@/utils/toast";
import StudentRejectModal from "@/modules/admin/components/StudentRejectModal";
import EnrolmentReasonModal from "@/modules/admin/components/EnrolmentReasonModal";
import AddStudentModal from "@/modules/admin/components/AddStudentModal";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import CourseEmptyState from "@/modules/courses/components/CourseEmptyState";
import StudentAvatar from "@/modules/admin/components/StudentAvatar";
import { toPascalCase } from "@/utils/formatters";

export interface StudentDetailPageProps {
  studentId: string;
  entityType?: "student" | "mentor";
}

interface ReasonModalState {
  isOpen: boolean;
  title: string;
  courseTitle: string;
  reason: string;
  date?: string | null;
  reviewedByName?: string | null;
  isRejected: boolean;
}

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

const formatDateTime = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const getStatusBadge = (status?: string) => {
  const s = status?.toLowerCase() || "pending";
  if (s === "approved") {
    return {
      label: "Approved",
      className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      badgeClass: "bg-emerald-500/20 text-emerald-200 border-emerald-400/30",
      icon: CheckCircle2,
    };
  }
  if (s === "disabled") {
    return {
      label: "Disabled",
      className: "bg-slate-100 text-slate-700 border border-slate-200",
      badgeClass: "bg-slate-500/20 text-slate-200 border-slate-400/30",
      icon: XCircle,
    };
  }
  if (s === "rejected") {
    return {
      label: "Rejected",
      className: "bg-rose-50 text-rose-700 border border-rose-200",
      badgeClass: "bg-rose-500/20 text-rose-200 border-rose-400/30",
      icon: XCircle,
    };
  }
  if (s === "completed") {
    return {
      label: "Completed",
      className: "bg-blue-50 text-blue-700 border border-blue-200",
      badgeClass: "bg-blue-500/20 text-blue-200 border-blue-400/30",
      icon: GraduationCap,
    };
  }
  if (s === "cancelled") {
    return {
      label: "Cancelled",
      className: "bg-slate-100 text-slate-700 border border-slate-200",
      badgeClass: "bg-slate-500/20 text-slate-200 border-slate-400/30",
      icon: Ban,
    };
  }
  return {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
    badgeClass: "bg-amber-500/20 text-amber-200 border-amber-400/30",
    icon: Clock,
  };
};

const COURSES_PAGE_SIZE = 5;

const getPageNumbers = (currentPage: number, totalPages: number) => {
  const pages: (number | string)[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }
  return pages;
};

export const StudentDetailPage: React.FC<StudentDetailPageProps> = ({
  studentId,
  entityType = "student",
}) => {
  const isMentor = entityType === "mentor";
  const router = useRouter();
  const portalBase = usePortalBase();
  const listHref = isMentor
    ? `${portalBase}/mentors`
    : `${portalBase}/approve-students`;
  const [coursePage, setCoursePage] = useState(1);
  const [courseSearch, setCourseSearch] = useState("");
  const debouncedCourseSearch = useDebouncedValue(courseSearch, 400);
  const [totalEnrolledCount, setTotalEnrolledCount] = useState<number | null>(
    null,
  );
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [reasonModal, setReasonModal] = useState<ReasonModalState | null>(null);
  const [isEditMentorOpen, setIsEditMentorOpen] = useState(false);
  const [isDeleteMentorOpen, setIsDeleteMentorOpen] = useState(false);

  // Reset page and search when studentId changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoursePage(1);
    setCourseSearch("");
    setIsRejectModalOpen(false);
    setReasonModal(null);
  }, [studentId]);

  // Reset page when search changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoursePage(1);
  }, [debouncedCourseSearch]);

  // Queries
  const {
    data: studentRes,
    isLoading: isStudentLoading,
    isError: isStudentError,
    error: studentError,
    refetch: refetchStudent,
    isFetching: isStudentFetching,
  } = useStudent(studentId, { enabled: !isMentor && Boolean(studentId) });

  const {
    data: mentorRes,
    isLoading: isMentorLoading,
    isError: isMentorError,
    error: mentorError,
    refetch: refetchMentor,
    isFetching: isMentorFetching,
  } = useMentor(studentId, { enabled: isMentor });

  const {
    data: coursesRes,
    isLoading: isCoursesLoading,
    isError: isCoursesError,
    error: coursesError,
    refetch: refetchCourses,
    isFetching: isCoursesFetching,
  } = useStudentEnrolledCourses(
    studentId,
    {
      start: (coursePage - 1) * COURSES_PAGE_SIZE,
      length: COURSES_PAGE_SIZE,
      search: debouncedCourseSearch.trim() || undefined,
    },
    {
      enabled: !isMentor && Boolean(studentId),
      placeholderData: keepPreviousData,
    },
  );

  const student = studentRes?.data;
  const enrolledCourses = Array.isArray(coursesRes?.data?.items)
    ? coursesRes.data.items
    : Array.isArray(coursesRes?.data)
      ? coursesRes.data
      : [];

  const totalCoursesCount =
    coursesRes?.data?.totalCount ?? enrolledCourses.length;
  const totalCoursesPages =
    coursesRes?.data?.totalPages ??
    Math.max(1, Math.ceil(totalCoursesCount / COURSES_PAGE_SIZE));

  const startItem =
    totalCoursesCount === 0 ? 0 : (coursePage - 1) * COURSES_PAGE_SIZE + 1;
  const endItem = Math.min(coursePage * COURSES_PAGE_SIZE, totalCoursesCount);

  // Cache unfiltered total courses count for the hero stat
  useEffect(() => {
    if (!debouncedCourseSearch && coursesRes?.data?.totalCount !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTotalEnrolledCount(coursesRes.data.totalCount);
    }
  }, [debouncedCourseSearch, coursesRes?.data?.totalCount]);

  const isSearching = courseSearch !== debouncedCourseSearch;

  // Auto-clamp page if totalPages changes
  useEffect(() => {
    if (
      coursesRes?.data &&
      totalCoursesPages > 0 &&
      coursePage > totalCoursesPages
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCoursePage(totalCoursesPages);
    }
  }, [totalCoursesPages, coursePage, coursesRes?.data]);

  // Mutations for quick review
  const approveMutation = useApproveStudent({
    onSuccess: () => {
      showToast.success("Student approved successfully!");
      refetchStudent();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to approve student");
    },
  });

  const rejectMutation = useRejectStudent({
    onSuccess: () => {
      showToast.success("Student registration rejected");
      setIsRejectModalOpen(false);
      refetchStudent();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to reject student");
    },
  });

  const toggleStatusMutation = useToggleStudentStatus({
    onSuccess: (res, vars) => {
      const actionLabel = vars.action === "enable" ? "enabled" : "disabled";
      showToast.success(
        res.message || `Student account ${actionLabel} successfully.`,
      );
      refetchStudent();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to update account status");
    },
  });

  const toggleMentorMutation = useToggleMentorStatus({
    onSuccess: (res, vars) => {
      const actionLabel = vars.action === "enable" ? "enabled" : "disabled";
      showToast.success(res.message || `Mentor ${actionLabel} successfully.`);
      refetchMentor();
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to update mentor status");
    },
  });

  const deleteMentorMutation = useDeleteMentor({
    onSuccess: (res) => {
      showToast.success(res.message || "Mentor deleted successfully.");
      setIsDeleteMentorOpen(false);
      router.push(listHref);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to delete mentor");
    },
  });

  const handleRefreshAll = () => {
    refetchStudent();
    refetchCourses();
  };

  if (isMentor) {
    const parsedMentorId = Number(studentId);
    const isValidMentorId =
      Number.isInteger(parsedMentorId) && parsedMentorId > 0;
    const mentor = mentorRes?.data;

    if (isMentorLoading) {
      return (
        <div className="flex-1 p-6 lg:p-8 flex flex-col items-center justify-center min-h-[500px] gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading mentor details…</p>
        </div>
      );
    }

    if (!isValidMentorId || isMentorError || !mentor) {
      return (
        <div className="flex-1 p-6 lg:p-8 flex flex-col items-center justify-center min-h-[500px]">
          <div className="max-w-md w-full bg-white rounded-3xl border border-rose-100 p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Mentor Not Found
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {mentorError?.message ||
                  "Could not retrieve mentor information."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href={listHref}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
              >
                Back to Mentors
              </Link>
              <button
                type="button"
                onClick={() => refetchMentor()}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-semibold transition"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        <AddStudentModal
          entityType="mentor"
          mentor={mentor}
          isOpen={isEditMentorOpen}
          onClose={() => setIsEditMentorOpen(false)}
          onSuccess={() => refetchMentor()}
        />

        <DeleteConfirmModal
          isOpen={isDeleteMentorOpen}
          onClose={() => setIsDeleteMentorOpen(false)}
          onConfirm={() => deleteMentorMutation.mutate(mentor.id)}
          title="Delete Mentor"
          itemName={toPascalCase(mentor.fullName)}
          isLoading={deleteMentorMutation.isPending}
        />

        <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Tooltip content="Back to Mentors list">
                <Link
                  href={listHref}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-2xs transition"
                  aria-label="Back to Mentors list"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </Tooltip>
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                  <Link
                    href={listHref}
                    className="hover:text-indigo-600 transition"
                  >
                    Mentors
                  </Link>
                  <span>/</span>
                  <span className="text-slate-600 truncate max-w-[200px]">
                    {toPascalCase(mentor.fullName)}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                  Mentor Profile
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => refetchMentor()}
                disabled={isMentorFetching}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isMentorFetching ? "animate-spin text-indigo-600" : "text-slate-500"}`}
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditMentorOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer"
              >
                <Pencil className="w-4 h-4 text-slate-500" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                disabled={toggleMentorMutation.isPending}
                onClick={() =>
                  toggleMentorMutation.mutate({
                    id: mentor.id,
                    action: mentor.isActive ? "disable" : "enable",
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer disabled:opacity-50 ${
                  mentor.isActive
                    ? "border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800"
                    : "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                }`}
              >
                {mentor.isActive ? (
                  <UserX className="w-4 h-4 text-amber-600" />
                ) : (
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                )}
                <span>
                  {mentor.isActive ? "Disable Account" : "Enable Account"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsDeleteMentorOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          <div className="relative rounded-3xl bg-gradient-to-br from-[#1d2d45] via-[#162235] to-[#0f172a] text-white p-6 sm:p-8 overflow-hidden shadow-xl shadow-slate-900/10">
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <StudentAvatar
                  userId={String(mentor.id)}
                  fullName={toPascalCase(mentor.fullName)}
                  size="hero"
                />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                      {toPascalCase(mentor.fullName)}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        mentor.isActive
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                          : "bg-slate-500/20 text-slate-300 border-slate-400/30"
                      }`}
                    >
                      {mentor.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-indigo-200/90 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-indigo-300" />
                      {mentor.email}
                    </span>
                    {mentor.phoneNumber && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-indigo-300" />
                        {mentor.phoneNumber}
                      </span>
                    )}
                    {mentor.locationName && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-300" />
                        {mentor.locationName}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white font-medium">
                      Mentor
                    </span>
                    {mentor.designation && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-indigo-200 font-medium">
                        {mentor.designation}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-center">
                <span className="text-[11px] uppercase tracking-wider text-indigo-200 font-semibold block">
                  Mentor Code
                </span>
                <span className="text-xl font-black text-white">
                  {mentor.mentorCode || `#${mentor.id}`}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <User className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Personal Details
                  </h3>
                </div>
                <div className="space-y-3.5 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Full name
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {toPascalCase(mentor.fullName)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Email address
                    </span>
                    <a
                      href={`mailto:${mentor.email}`}
                      className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline mt-0.5 inline-flex items-center gap-1"
                    >
                      {mentor.email}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Phone number
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {mentor.phoneNumber || "Not provided"}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-xs text-slate-400 font-medium block">
                        Designation
                      </span>
                      <p className="font-semibold text-slate-800 mt-0.5 inline-flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        <span>{mentor.designation || "—"}</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium block">
                        Specialization
                      </span>
                      <p className="font-semibold text-slate-800 mt-0.5 inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                        <span>{mentor.specialization || "—"}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Account Status
                  </h3>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Account Active</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        mentor.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {mentor.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Created On</span>
                    <span className="font-semibold text-slate-700">
                      {formatDateTime(mentor.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Last Updated</span>
                    <span className="font-semibold text-slate-700">
                      {formatDateTime(mentor.updatedAt)}
                    </span>
                  </div>
                  {mentor.createdByName && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Created By</span>
                      <span className="font-semibold text-slate-700">
                        {mentor.createdByName}
                      </span>
                    </div>
                  )}
                  {mentor.updatedByName && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Updated By</span>
                      <span className="font-semibold text-slate-700">
                        {mentor.updatedByName}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Assigned Class Location
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-medium block">
                      Location Name
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {mentor.locationName || "—"}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-medium block">
                      Location Code
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {mentor.locationCode || "—"}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-medium block">
                      Location ID
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {mentor.locationId ? `#${mentor.locationId}` : "—"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const handleToggleStatus = (action: "enable" | "disable") => {
    const s = student?.approvalStatus?.toLowerCase();
    if (!student || (s !== "approved" && s !== "disabled")) return;
    toggleStatusMutation.mutate({ id: student.userId, action });
  };

  const handleApprove = () => {
    if (!student) return;
    approveMutation.mutate(student.userId);
  };

  const handleConfirmReject = (reason: string) => {
    if (!student) return;
    rejectMutation.mutate({
      id: student.userId,
      payload: { reason: reason.trim() || undefined },
    });
  };

  // Loading state
  if (isStudentLoading) {
    return (
      <div className="flex-1 p-6 lg:p-8 flex flex-col items-center justify-center min-h-[500px] gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading student details…</p>
      </div>
    );
  }

  // Error state
  if (isStudentError || !student) {
    return (
      <div className="flex-1 p-6 lg:p-8 flex flex-col items-center justify-center min-h-[500px]">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-100 p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Student Not Found
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {studentError?.message ||
                "Could not retrieve student information."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href={listHref}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
            >
              Back to Students
            </Link>
            <button
              type="button"
              onClick={handleRefreshAll}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-semibold transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusKey = student.approvalStatus?.toLowerCase() || "pending";
  const isPending = statusKey === "pending";
  const isApproved = statusKey === "approved";
  const canToggle = statusKey === "approved" || statusKey === "disabled";
  const badge = getStatusBadge(student.approvalStatus);
  const StatusIcon = badge.icon;
  const isRefreshing = isStudentFetching || isCoursesFetching;

  return (
    <>
      {/* Rejection Modal */}
      {isRejectModalOpen && (
        <StudentRejectModal
          student={student}
          onClose={() => setIsRejectModalOpen(false)}
          onConfirm={handleConfirmReject}
          isPending={rejectMutation.isPending}
        />
      )}

      {/* Reason Details Modal */}
      {reasonModal && (
        <EnrolmentReasonModal
          isOpen={reasonModal.isOpen}
          onClose={() => setReasonModal(null)}
          title={reasonModal.title}
          courseTitle={reasonModal.courseTitle}
          reason={reasonModal.reason}
          date={reasonModal.date}
          reviewedByName={reasonModal.reviewedByName}
          isRejected={reasonModal.isRejected}
        />
      )}

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        {/* Breadcrumb & Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Tooltip content="Back to Students list">
              <Link
                href={listHref}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-2xs transition"
                aria-label="Back to Students list"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </Tooltip>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <Link
                  href={listHref}
                  className="hover:text-indigo-600 transition"
                >
                  Students
                </Link>
                <span>/</span>
                <span className="text-slate-600 truncate max-w-[200px]">
                  {toPascalCase(student.fullName)}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                Student Profile
              </h1>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {/* Refresh */}
            <Tooltip content="Refresh student details and courses">
              <button
                type="button"
                onClick={handleRefreshAll}
                disabled={isRefreshing}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer disabled:opacity-50"
                aria-label="Refresh student details and courses"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshing ? "animate-spin text-indigo-600" : "text-slate-500"}`}
                />
                <span>Refresh</span>
              </button>
            </Tooltip>

            {/* Toggle Active / Disabled Status (For Approved or Disabled students) */}
            {canToggle && (
              <Tooltip
                content={
                  student.isActive
                    ? "Disable student login access"
                    : "Enable student login access"
                }
              >
                <button
                  type="button"
                  onClick={() =>
                    handleToggleStatus(student.isActive ? "disable" : "enable")
                  }
                  disabled={toggleStatusMutation.isPending}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer disabled:opacity-50 ${
                    student.isActive
                      ? "border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800"
                      : "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                  }`}
                  aria-label={
                    student.isActive
                      ? "Disable student login access"
                      : "Enable student login access"
                  }
                >
                  {toggleStatusMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : student.isActive ? (
                    <UserX className="w-4 h-4 text-amber-600" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                  )}
                  <span>
                    {student.isActive ? "Disable Account" : "Enable Account"}
                  </span>
                </button>
              </Tooltip>
            )}

            {isPending && (
              <>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={
                    approveMutation.isPending || rejectMutation.isPending
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer disabled:opacity-50"
                >
                  {approveMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Approve Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(true)}
                  disabled={
                    approveMutation.isPending || rejectMutation.isPending
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-700 text-xs sm:text-sm font-bold transition cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── Top Hero Card ── */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#1d2d45] via-[#162235] to-[#0f172a] text-white p-6 sm:p-8 overflow-hidden shadow-xl shadow-slate-900/10">
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Avatar */}
              <StudentAvatar
                userId={student.userId}
                fullName={toPascalCase(student.fullName)}
                profileImage={student.profileImage}
                size="hero"
              />

              {/* Info */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                    {toPascalCase(student.fullName)}
                  </h2>

                  <span
                    className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold border ${badge.badgeClass}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    {badge.label}
                  </span>

                  {isApproved && (
                    <Tooltip
                      content={
                        student.isActive
                          ? "Account login is active"
                          : "Account login is disabled"
                      }
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          student.isActive
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                            : "bg-rose-500/20 text-rose-300 border-rose-400/30"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            student.isActive ? "bg-emerald-400" : "bg-rose-400"
                          }`}
                        />
                        {student.isActive ? "Active" : "Disabled"}
                      </span>
                    </Tooltip>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-indigo-200/90 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-300" />
                    {student.email}
                  </span>
                  {student.phoneNumber && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-indigo-300" />
                      <span>{student.phoneNumber}</span>
                      {student.isWhatsAppNumber && (
                        <Tooltip content="Open WhatsApp chat" variant="light">
                          <a
                            href={`https://wa.me/${student.phoneNumber.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="opacity-80 hover:opacity-100 transition-opacity"
                            aria-label="Open WhatsApp chat"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="w-3.5 h-3.5 shrink-0"
                              aria-label="WhatsApp"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="#25D366"
                            >
                              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.37c.01-4.54 3.7-8.24 8.25-8.24zM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.07-.1-.23-.16-.48-.27-.25-.11-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.82-.79 1-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43l-.47-.01z" />
                            </svg>
                          </a>
                        </Tooltip>
                      )}
                    </span>
                  )}
                  {student.address && (
                    <span className="flex items-center gap-1.5 truncate max-w-xs">
                      <MapPin className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                      <Tooltip content={student.address} variant="light">
                        <span className="truncate">{student.address}</span>
                      </Tooltip>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white font-medium">
                    {student.roleName || "Student"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-indigo-200 font-medium">
                    {student.isSelfRegistered
                      ? "Self-Registered"
                      : "Admin-Created"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats Pill */}
            <div className="flex sm:flex-col items-center sm:items-end gap-3 self-stretch sm:self-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-white/10">
              <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-center">
                <span className="text-[11px] uppercase tracking-wider text-indigo-200 font-semibold block">
                  Courses
                </span>
                <span className="text-2xl font-black text-white">
                  {totalEnrolledCount ?? totalCoursesCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Rejection Alert Banner if rejected */}
        {student.loginRejectionReason && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                Registration Rejected
              </h3>
              <p className="text-sm text-rose-800 leading-relaxed">
                {student.loginRejectionReason}
              </p>
              {student.loginReviewedByName && (
                <p className="text-xs text-rose-600 font-medium pt-1">
                  Reviewed by {student.loginReviewedByName} on{" "}
                  {formatDateTime(student.loginReviewedAt)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── Main 2-Column Grid: Details & Courses ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Student Details Card (4 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <User className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Personal Details
                </h3>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm">
                <div>
                  <span className="text-xs text-slate-400 font-medium block">
                    Full name
                  </span>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {toPascalCase(student.fullName)}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-medium block">
                    Email address
                  </span>
                  <a
                    href={`mailto:${student.email}`}
                    className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline mt-0.5 inline-flex items-center gap-1"
                  >
                    {student.email}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-medium block">
                    Phone number
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-800">
                      {student.phoneNumber || "Not provided"}
                    </p>
                    {student.phoneNumber && student.isWhatsAppNumber && (
                      <Tooltip content="Open WhatsApp chat">
                        <a
                          href={`https://wa.me/${student.phoneNumber.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold transition-colors"
                          aria-label="Open WhatsApp chat"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="w-3.5 h-3.5 shrink-0"
                            aria-label="WhatsApp"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="#25D366"
                          >
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.37c.01-4.54 3.7-8.24 8.25-8.24zM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.07-.1-.23-.16-.48-.27-.25-.11-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.82-.79 1-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43l-.47-.01z" />
                          </svg>
                          WhatsApp
                        </a>
                      </Tooltip>
                    )}
                  </div>
                </div>

                {isApproved && (
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Account Status
                    </span>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          student.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            student.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        {student.isActive
                          ? "Active (Login Enabled)"
                          : "Disabled (Login Suspended)"}
                      </span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Gender
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5 capitalize">
                      {student.gender || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">
                      Date of birth
                    </span>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {formatDate(student.dateOfBirth)}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-medium block">
                    Qualification
                  </span>
                  <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-slate-800">
                    <GraduationCap className="w-4 h-4 text-slate-500" />
                    <span>{student.qualification || "Not provided"}</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-medium block">
                    Address
                  </span>
                  <p className="text-slate-700 mt-0.5 leading-relaxed">
                    {student.address || "No address on file."}
                  </p>
                </div>
              </div>
            </div>

            {/* Account & Audit info */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Account Status
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Account Active</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      student.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {student.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Applied On</span>
                  <span className="font-semibold text-slate-700">
                    {formatDateTime(student.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Last Updated</span>
                  <span className="font-semibold text-slate-700">
                    {formatDateTime(student.updatedAt)}
                  </span>
                </div>

                {student.loginReviewedByName && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Reviewed By</span>
                    <span className="font-semibold text-slate-700">
                      {student.loginReviewedByName}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Courses (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Courses
                  </h3>
                  <span className="inline-flex w-8 h-8 min-w-6 min-h-6 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {totalCoursesCount}
                  </span>
                  {debouncedCourseSearch && (
                    <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                      (filtered)
                    </span>
                  )}
                </div>

                {/* Course Search Box */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search courses…"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all bg-slate-50/50 focus:bg-white"
                  />
                  {courseSearch ? (
                    <Tooltip content="Clear search">
                      <button
                        type="button"
                        onClick={() => setCourseSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  ) : isSearching || isCoursesFetching ? (
                    <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 animate-spin text-indigo-600 pointer-events-none" />
                  ) : null}
                </div>
              </div>

              {/* Loading Courses */}
              {isCoursesLoading && (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                  <span>Loading student&apos;s courses…</span>
                </div>
              )}

              {/* Error loading Courses */}
              {isCoursesError && (
                <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 flex items-center justify-between gap-3 text-xs text-rose-700">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {coursesError?.message || "Failed to load courses."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => refetchCourses()}
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 font-bold hover:bg-rose-50 transition cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Empty state */}
              {!isCoursesLoading &&
                !isCoursesError &&
                enrolledCourses.length === 0 && (
                  <CourseEmptyState
                    searchQuery={debouncedCourseSearch}
                    title={
                      debouncedCourseSearch ? undefined : "No Courses Found"
                    }
                    description={
                      debouncedCourseSearch
                        ? undefined
                        : "This student has not been enrolled in any courses yet."
                    }
                    onResetFilters={
                      debouncedCourseSearch
                        ? () => setCourseSearch("")
                        : undefined
                    }
                  />
                )}

              {/* List of Courses */}
              {!isCoursesLoading &&
                !isCoursesError &&
                enrolledCourses.length > 0 && (
                  <div className="space-y-3.5">
                    {enrolledCourses.map((course) => {
                      const courseRecord = course as unknown as Record<
                        string,
                        unknown
                      >;
                      const statusKey = (
                        course.status ||
                        course.enrolmentStatus ||
                        ""
                      ).toLowerCase();

                      const cBadge = getStatusBadge(
                        course.status || course.enrolmentStatus,
                      );
                      const CIcon = cBadge.icon;
                      const dateVal =
                        course.requestedAt ||
                        course.enrolledAt ||
                        course.createdAt ||
                        course.approvedAt;

                      const getStatusDateInfo = () => {
                        if (statusKey === "approved") {
                          const date = course.approvedAt || course.reviewedAt;
                          if (!date) return null;
                          return {
                            label: `Approved: ${formatDate(date)}`,
                            icon: (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ),
                            className: "text-emerald-700",
                          };
                        }
                        if (statusKey === "rejected") {
                          const date =
                            (typeof courseRecord.rejectedAt === "string" &&
                              courseRecord.rejectedAt) ||
                            course.reviewedAt ||
                            course.updatedAt;
                          if (!date) return null;
                          return {
                            label: `Rejected: ${formatDate(date)}`,
                            icon: (
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            ),
                            className: "text-rose-700",
                          };
                        }
                        if (statusKey === "cancelled") {
                          const date =
                            (typeof courseRecord.cancelledAt === "string" &&
                              courseRecord.cancelledAt) ||
                            course.reviewedAt ||
                            course.updatedAt;
                          if (!date) return null;
                          return {
                            label: `Cancelled: ${formatDate(date)}`,
                            icon: (
                              <Ban className="w-3.5 h-3.5 text-slate-500" />
                            ),
                            className: "text-slate-600",
                          };
                        }
                        if (statusKey === "completed") {
                          const date =
                            (typeof courseRecord.completedAt === "string" &&
                              courseRecord.completedAt) ||
                            course.reviewedAt ||
                            course.updatedAt;
                          if (!date) return null;
                          return {
                            label: `Completed: ${formatDate(date)}`,
                            icon: (
                              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                            ),
                            className: "text-blue-700",
                          };
                        }
                        if (statusKey === "pending") {
                          return {
                            label: "Awaiting Review",
                            icon: (
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                            ),
                            className: "text-amber-700",
                          };
                        }
                        return null;
                      };

                      const statusDateInfo = getStatusDateInfo();

                      return (
                        <div
                          key={course.enrolmentId || course.courseId}
                          onClick={() => {
                            if (course.courseId) {
                              router.push(`/admin/courses/${course.courseId}`);
                            }
                          }}
                          className="group p-4 sm:p-5 rounded-2xl bg-slate-50/60 border border-slate-200/90 hover:border-indigo-300 hover:bg-white hover:shadow-sm transition-all space-y-3 shadow-2xs cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 shadow-2xs mt-0.5 group-hover:scale-105 transition-transform">
                                <BookOpen className="w-5 h-5 stroke-[2.2]" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <Tooltip content={course.courseTitle}>
                                  <Link
                                    href={`/admin/courses/${course.courseId}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="block"
                                  >
                                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug truncate">
                                      {course.courseTitle}
                                    </h4>
                                  </Link>
                                </Tooltip>
                                {course.courseDescription && (
                                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                                    {course.courseDescription}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${cBadge.className}`}
                              >
                                <CIcon className="w-3.5 h-3.5" />
                                {cBadge.label}
                              </span>
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </div>

                          {/* Metadata row */}
                          <div className="pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-xs text-slate-500">
                            <div className="flex items-center gap-3 sm:gap-4 flex-wrap min-w-0 flex-1">
                              <span className="inline-flex items-center gap-1.5 shrink-0">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {course.requestedAt
                                    ? "Requested: "
                                    : course.enrolledAt
                                      ? "Enrolled: "
                                      : "Date: "}
                                  <strong className="text-slate-700 font-semibold">
                                    {formatDate(dateVal)}
                                  </strong>
                                </span>
                              </span>

                              {statusDateInfo && (
                                <span
                                  className={`inline-flex items-center gap-1.5 shrink-0 ${statusDateInfo.className}`}
                                >
                                  {statusDateInfo.icon}
                                  <span>{statusDateInfo.label}</span>
                                </span>
                              )}

                              {course.rejectionReason &&
                                (statusKey === "rejected" ||
                                  statusKey === "cancelled") && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setReasonModal({
                                        isOpen: true,
                                        title:
                                          statusKey === "rejected"
                                            ? "Rejection Reason"
                                            : "Cancellation Reason",
                                        courseTitle: course.courseTitle,
                                        reason: course.rejectionReason!,
                                        date:
                                          statusKey === "rejected"
                                            ? (courseRecord.rejectedAt as string) ||
                                              course.reviewedAt ||
                                              course.updatedAt
                                            : (courseRecord.cancelledAt as string) ||
                                              course.reviewedAt ||
                                              course.updatedAt,
                                        reviewedByName:
                                          course.reviewedByName ||
                                          course.approvedByName,
                                        isRejected: statusKey === "rejected",
                                      });
                                    }}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition cursor-pointer select-none shrink-0 ${
                                      statusKey === "rejected"
                                        ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200/80 active:scale-95"
                                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 active:scale-95"
                                    }`}
                                    aria-label={`View ${
                                      statusKey === "rejected"
                                        ? "rejection"
                                        : "cancellation"
                                    } reason`}
                                  >
                                    <AlertCircle className="w-3 h-3 shrink-0" />
                                    <span>View Reason</span>
                                  </button>
                                )}
                            </div>

                            <div className="flex items-center flex-wrap justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
                              {course.courseStatus && (
                                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white border border-slate-200 text-slate-700">
                                  {course.courseStatus}
                                </span>
                              )}
                              {course.enrolmentId && (
                                <Link
                                  href={`/admin/enrollments?enrolmentId=${encodeURIComponent(course.enrolmentId)}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-600 text-[11px] font-semibold transition-all shadow-2xs whitespace-nowrap ml-auto sm:ml-0"
                                >
                                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>View Enrolment</span>
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              {/* Pagination controls */}
              {!isCoursesLoading &&
                !isCoursesError &&
                totalCoursesCount > 0 && (
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-slate-500 font-medium">
                        Showing{" "}
                        <span className="font-bold text-slate-700">
                          {startItem}
                        </span>{" "}
                        to{" "}
                        <span className="font-bold text-slate-700">
                          {endItem}
                        </span>{" "}
                        of{" "}
                        <span className="font-bold text-slate-700">
                          {totalCoursesCount}
                        </span>{" "}
                        {debouncedCourseSearch ? "matching courses" : "courses"}
                      </p>
                      {isCoursesFetching && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Updating…
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Tooltip content="Previous page">
                        <button
                          type="button"
                          onClick={() =>
                            setCoursePage((p) => Math.max(1, p - 1))
                          }
                          disabled={coursePage === 1 || isCoursesFetching}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </Tooltip>

                      <div className="flex items-center gap-1">
                        {getPageNumbers(coursePage, totalCoursesPages).map(
                          (p, idx) =>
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
                                onClick={() => setCoursePage(Number(p))}
                                disabled={isCoursesFetching}
                                className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
                                  coursePage === p
                                    ? "bg-indigo-600 text-white shadow-xs shadow-indigo-600/30"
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
                            setCoursePage((p) =>
                              Math.min(totalCoursesPages, p + 1),
                            )
                          }
                          disabled={
                            coursePage >= totalCoursesPages || isCoursesFetching
                          }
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
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentDetailPage;
