"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Layers,
  ListChecks,
  MapPin,
  User,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Tooltip from "@/components/ui/Tooltip";
import type { ScheduledClass } from "@/types/scheduleClass";
import { normalizeExternalUrl } from "@/utils/url";
import {
  formatDateLabel,
  formatTime12h,
  getScheduleStatusStyle,
} from "../../utils/formatters";

export interface MentorClassDetailModalProps {
  selectedClass: ScheduledClass | null;
  onClose: () => void;
  onOpenAttendance?: (item: ScheduledClass) => void;
  onSwitchAttendanceMode?: (
    item: ScheduledClass,
    mode: "Online" | "Offline",
  ) => void;
  isSwitchingMode?: boolean;
  batchAttendanceHref?: string;
  batchAttendanceLabel?: string;
}

export const MentorClassDetailModal: React.FC<MentorClassDetailModalProps> = ({
  selectedClass,
  onClose,
  onOpenAttendance,
  onSwitchAttendanceMode,
  isSwitchingMode = false,
  batchAttendanceHref,
  batchAttendanceLabel = "Batch Attendance",
}) => {
  const badge = selectedClass
    ? getScheduleStatusStyle(selectedClass.status)
    : null;
  const rawMeetingLink =
    selectedClass?.meetingLink || selectedClass?.meetingUrl;
  const externalMeetingHref = normalizeExternalUrl(rawMeetingLink);

  return (
    <Modal
      isOpen={Boolean(selectedClass)}
      onClose={onClose}
      title={
        selectedClass?.title ? `Title: ${selectedClass.title}` : "Class Details"
      }
      subtitle="Complete session schedule, cohort, and delivery details"
      maxWidth="2xl"
    >
      {selectedClass && (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {badge && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${badge.className}`}
              >
                {badge.label}
              </span>
            )}
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
              Mode: {selectedClass.mode}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                Course
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {selectedClass.courseTitle}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                Batch
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {selectedClass.batchName}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                Session Date
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {formatDateLabel(selectedClass.classDate, true)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                Time Slot
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {formatTime12h(selectedClass.startTime)} –{" "}
                {formatTime12h(selectedClass.endTime)}
              </p>
            </div>
          </div>

          {(selectedClass.mentorName ||
            (selectedClass.courseSyllabi &&
              selectedClass.courseSyllabi.length > 0) ||
            selectedClass.courseSyllabusTitle) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {selectedClass.mentorName && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-500" />
                    Mentor
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {selectedClass.mentorName}
                  </p>
                </div>
              )}

              {((selectedClass.courseSyllabi &&
                selectedClass.courseSyllabi.length > 0) ||
                selectedClass.courseSyllabusTitle) && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-emerald-600" />
                    {selectedClass.courseSyllabi &&
                    selectedClass.courseSyllabi.length > 1
                      ? "Syllabus Topics"
                      : "Syllabus Topic"}
                  </p>
                  {selectedClass.courseSyllabi &&
                  selectedClass.courseSyllabi.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 mt-1.5 text-sm font-semibold text-slate-900">
                      {selectedClass.courseSyllabi.map((s) => (
                        <li key={s.id}>{s.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      {selectedClass.courseSyllabusTitle}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {externalMeetingHref && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
                Meeting Link
              </p>
              <a
                href={externalMeetingHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline mt-1 break-all"
              >
                {rawMeetingLink}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          )}

          {(selectedClass.location || selectedClass.classLocationName) && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                Classroom Location
              </p>
              <p className="text-sm font-semibold text-slate-800 mt-1">
                {selectedClass.location || selectedClass.classLocationName}
              </p>
            </div>
          )}

          {selectedClass.mode === "Hybrid" && (
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Hybrid Attendance
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Online: <strong>{selectedClass.onlineCount ?? 0}</strong> ·
                    Offline: <strong>{selectedClass.offlineCount ?? 0}</strong>
                    {selectedClass.availableOfflineSeats != null && (
                      <>
                        {" "}
                        · Seats left:{" "}
                        <strong>{selectedClass.availableOfflineSeats}</strong>
                      </>
                    )}
                  </p>
                </div>

                {selectedClass.myAttendanceMode && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white border border-emerald-200 text-emerald-700">
                    Your mode: {selectedClass.myAttendanceMode}
                  </span>
                )}
              </div>

              {onSwitchAttendanceMode &&
                selectedClass.status === "Scheduled" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200/60">
                    <span className="text-xs font-medium text-slate-700">
                      How will you attend this session?
                    </span>
                    <div className="inline-flex items-center rounded-xl bg-white p-1 border border-emerald-200">
                      {(["Online", "Offline"] as const).map((option) => {
                        const active =
                          selectedClass.myAttendanceMode === option;
                        const isOfflineFull =
                          option === "Offline" &&
                          !active &&
                          selectedClass.availableOfflineSeats === 0;
                        return (
                          <button
                            key={option}
                            type="button"
                            disabled={isSwitchingMode || isOfflineFull}
                            onClick={() =>
                              onSwitchAttendanceMode(selectedClass, option)
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                              active
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {option}
                            {isOfflineFull ? " (Full)" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
          )}

          {selectedClass.description && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Session Agenda & Notes
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedClass.description}
              </p>
            </div>
          )}

          {selectedClass.status === "Cancelled" && (
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 mb-1.5">
                Cancellation Reason
              </p>
              {selectedClass.cancellationReason?.trim() ? (
                <p className="text-sm text-rose-900 leading-relaxed whitespace-pre-wrap">
                  {selectedClass.cancellationReason.trim()}
                </p>
              ) : (
                <p className="text-sm text-rose-700/80 italic">
                  No cancellation reason provided.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
            {batchAttendanceHref && selectedClass.status !== "Cancelled" && (
              <Tooltip content={`Open ${batchAttendanceLabel.toLowerCase()} for this batch`}>
                <Link
                  href={batchAttendanceHref}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl font-bold px-3.5 py-2 text-xs bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-700 transition-all"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{batchAttendanceLabel}</span>
                </Link>
              </Tooltip>
            )}
            {onOpenAttendance && selectedClass.status !== "Cancelled" && (
              <Tooltip content="Open class attendance sheet">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenAttendance(selectedClass)}
                  leftIcon={<ClipboardCheck className="w-3.5 h-3.5" />}
                >
                  Take Attendance
                </Button>
              </Tooltip>
            )}
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default MentorClassDetailModal;
