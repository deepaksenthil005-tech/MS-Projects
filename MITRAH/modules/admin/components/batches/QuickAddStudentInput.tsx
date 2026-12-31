"use client";

import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, UserPlus, X } from "lucide-react";
import { useAssignStudentToBatch } from "@/hooks/useBatches";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { enrolmentService } from "@/services/enrolments";
import Input from "@/components/ui/Input";
import LottieAnimation from "@/components/common/LottieAnimation";
import searchAnimation from "../../../../../public/animations/No History.json";
import { showToast } from "@/utils/toast";
import type { BatchResponseDto } from "@/types/batch";
import { DeliveryModeEnum } from "@/types/mode";
import { ENROLMENT_STATUS_ID, type EnrolmentDto } from "@/types/enrolment";

export interface QuickAddStudentInputProps {
  batch: BatchResponseDto;
}

export const QuickAddStudentInput: React.FC<QuickAddStudentInputProps> = ({
  batch,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const debouncedQuery = useDebouncedValue(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  const assignMutation = useAssignStudentToBatch();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        if (!query.trim()) {
          setIsExpanded(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [query]);

  const isHybrid = batch.mode === DeliveryModeEnum.Hybrid;

  const { data: items = [], isFetching } = useQuery({
    queryKey: [
      "enrolments",
      "quick-add",
      batch.id,
      batch.courseId,
      batch.mode,
      batch.locationId,
      debouncedQuery.trim(),
    ],
    queryFn: async (): Promise<EnrolmentDto[]> => {
      const res = await enrolmentService.getEnrolments({
        start: 0,
        length: 8,
        courseId: batch.courseId,
        mode: batch.mode || undefined,
        locationId: batch.locationId ?? undefined,
        excludeBatchId: batch.id,
        StatusId: ENROLMENT_STATUS_ID.Approved,
        search: debouncedQuery.trim() || undefined,
      });
      return res?.data?.items ?? [];
    },
    enabled: isOpen && debouncedQuery.trim().length > 0,
  });

  const handleQuickAssign = async (enrolment: EnrolmentDto) => {
    setAssigningId(enrolment.enrolmentId);
    try {
      await assignMutation.mutateAsync({
        batchId: batch.id,
        payload: {
          students: [
            {
              studentId: enrolment.studentId,
              enrolmentId: enrolment.enrolmentId,
            },
          ],
        },
      });
      showToast.success(
        `${enrolment.studentName || "Student"} assigned to ${batch.batchName}.`,
      );
      setQuery("");
      setIsOpen(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to assign student.";
      showToast.error(msg);
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {!isExpanded ? (
        <button
          type="button"
          onClick={() => {
            setIsExpanded(true);
            setIsOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Quick add</span>
        </button>
      ) : (
        <div className="relative w-52 sm:w-56 animate-quick-add-expand">
          <Input
            type="text"
            autoFocus
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder="Quick add student..."
            leftIcon={<UserPlus className="w-3.5 h-3.5" />}
            className="py-1.5 text-xs pr-7"
          />
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              setIsExpanded(false);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label="Close quick add"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isOpen && query.trim().length > 0 && (
        <div className="absolute right-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
          {isFetching ? (
            <div className="p-3 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              Searching...
            </div>
          ) : items.length === 0 ? (
            <div className="p-4 flex flex-col items-center justify-center text-center">
              <LottieAnimation
                animationData={searchAnimation}
                width={84}
                height={84}
                loop
              />
              <p className="text-xs font-medium text-slate-500 mt-1">
                No matching approved students found.
              </p>
            </div>
          ) : (
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
              {items.map((item) => {
                const isAssigning = assigningId === item.enrolmentId;
                return (
                  <button
                    key={item.enrolmentId}
                    type="button"
                    disabled={Boolean(assigningId)}
                    onClick={() => handleQuickAssign(item)}
                    className="w-full text-left px-3 py-2 flex items-center justify-between gap-2 hover:bg-indigo-50/70 transition-colors disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.studentName || "Unnamed Student"}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.studentEmail}
                      </p>
                      {isHybrid && item.mode && (
                        <p className="text-[10px] text-emerald-700 font-medium truncate">
                          {item.mode} enrolment
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 p-1 rounded-md bg-indigo-50 text-indigo-600">
                      {isAssigning ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuickAddStudentInput;
