"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import Pagination from "@/components/ui/Pagination";
import ErrorState from "@/components/ui/ErrorState";
import LearningPageHeader from "../components/LearningPageHeader";
import LearningFilterBar, {
  EnrolmentTabCounts,
} from "../components/LearningFilterBar";
import EnrolledCourseGrid from "../components/EnrolledCourseGrid";
import EnrolmentDetailDialog from "../components/EnrolmentDetailDialog";
import {
  useEnrolmentById,
  useEnrolmentStatuses,
  useMyEnrolments,
} from "@/hooks/useMyEnrolments";
import { showToast } from "@/utils/toast";
import { LEARNING_SORT_QUERY } from "@/constants/learning";
import { EnrolmentDto, EnrolmentTab, LearningSortOption } from "../types";

const PAGE_SIZE = 12;

const EMPTY_ENROLMENTS: EnrolmentDto[] = [];

function StatusQuerySync({
  onStatusParam,
  onEnrolmentIdParam,
}: {
  onStatusParam: (status: string | null) => void;
  onEnrolmentIdParam: (enrolmentId: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const enrolmentId = searchParams.get("enrolmentId")?.trim() || null;

  useEffect(() => {
    onStatusParam(status);
  }, [status, onStatusParam]);

  useEffect(() => {
    onEnrolmentIdParam(enrolmentId);
  }, [enrolmentId, onEnrolmentIdParam]);

  return null;
}

export const MyLearningView: React.FC = () => {
  const router = useRouter();

  // Status API
  const { data: statusesResponse } = useEnrolmentStatuses();

  // Filter, Search, Sort & Pagination state
  const [activeTab, setActiveTab] = useState<EnrolmentTab>("all");
  const [statusParam, setStatusParam] = useState<string | null>(null);
  const [urlEnrolmentId, setUrlEnrolmentId] = useState<string | null>(null);
  const [dismissedEnrolmentId, setDismissedEnrolmentId] = useState<
    string | null
  >(null);
  const appliedStatusRef = useRef<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortOption, setSortOption] = useState<LearningSortOption>("recent");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [selectedEnrolment, setSelectedEnrolment] =
    useState<EnrolmentDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Get selected status ID from API response
  const selectedStatusId = useMemo(() => {
    if (activeTab === "all") return undefined;

    return statusesResponse?.data?.find(
      (status) => status.name?.toLowerCase() === activeTab.toLowerCase(),
    )?.id;
  }, [activeTab, statusesResponse]);

  const sortQuery = LEARNING_SORT_QUERY[sortOption] ?? {
    sortCol: "createdAt",
    sortDir: "desc",
  };

  // Fetch enrolments based on selected status, search, sort, and pagination (single API call for current page)
  const { data, isLoading, isFetching, isError, error, refetch } =
    useMyEnrolments(
      {
        start: (page - 1) * PAGE_SIZE,
        length: PAGE_SIZE,
        search: debouncedSearch || undefined,
        sortCol: sortQuery.sortCol,
        sortDir: sortQuery.sortDir,
        ...(selectedStatusId !== undefined && {
          statusId: selectedStatusId,
        }),
      },
      {
        enabled: activeTab === "all" || selectedStatusId !== undefined,
        placeholderData: keepPreviousData,
      },
    );

  const enrolled = useMemo(() => data?.data?.items ?? EMPTY_ENROLMENTS, [data]);

  const matchedUrlEnrolment = useMemo(
    () =>
      urlEnrolmentId
        ? enrolled.find((e) => e.enrolmentId === urlEnrolmentId) ?? null
        : null,
    [enrolled, urlEnrolmentId],
  );

  const { data: urlEnrolmentDetailRes } = useEnrolmentById(
    urlEnrolmentId ?? "",
    {
      enabled:
        Boolean(urlEnrolmentId) &&
        dismissedEnrolmentId !== urlEnrolmentId &&
        !matchedUrlEnrolment,
      retry: false,
    },
  );

  const effectiveSelectedEnrolment = useMemo(() => {
    if (selectedEnrolment) return selectedEnrolment;
    if (!urlEnrolmentId || dismissedEnrolmentId === urlEnrolmentId) return null;
    return matchedUrlEnrolment ?? urlEnrolmentDetailRes?.data ?? null;
  }, [
    selectedEnrolment,
    urlEnrolmentId,
    dismissedEnrolmentId,
    matchedUrlEnrolment,
    urlEnrolmentDetailRes?.data,
  ]);

  const handleCloseEnrolmentDialog = () => {
    setSelectedEnrolment(null);
    if (urlEnrolmentId) {
      setDismissedEnrolmentId(urlEnrolmentId);
      setUrlEnrolmentId(null);
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        params.delete("enrolmentId");
        const qs = params.toString();
        router.replace(
          qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
          { scroll: false },
        );
      }
    }
  };

  const totalCount = data?.data?.totalCount ?? 0;
  const totalPages = data?.data?.totalPages ?? 0;

  // Track status counts as statuses are loaded (without search filter)
  useEffect(() => {
    if (data?.data && !debouncedSearch) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatusCounts((prev) => ({
        ...prev,
        [activeTab]: data.data.totalCount,
      }));
    }
  }, [data, activeTab, debouncedSearch]);

  // Clamp page if totalPages changes and page exceeds totalPages
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage(totalPages);
    }
  }, [totalPages, page]);

  // Merge known counts with active tab count
  const counts = useMemo<EnrolmentTabCounts>(() => {
    const merged: EnrolmentTabCounts = {
      ...statusCounts,
    };
    if (!debouncedSearch) {
      merged[activeTab] = totalCount;
    }
    return merged;
  }, [statusCounts, activeTab, totalCount, debouncedSearch]);

  const isFiltered =
    activeTab !== "all" || searchQuery.trim() !== "" || sortOption !== "recent";

  useEffect(() => {
    if (!statusParam) {
      if (appliedStatusRef.current !== null) {
        setActiveTab("all");
        setPage(1);
        appliedStatusRef.current = null;
      }
      return;
    }
    const normalized = statusParam.trim().toLowerCase();
    if (appliedStatusRef.current === normalized) return;

    setActiveTab(normalized as EnrolmentTab);
    setPage(1);
    appliedStatusRef.current = normalized;
  }, [statusParam]);

  const syncStatusUrl = (tab: EnrolmentTab) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (tab === "all") {
      params.delete("status");
      appliedStatusRef.current = null;
    } else {
      const normalized = tab.toLowerCase();
      params.set("status", normalized);
      appliedStatusRef.current = normalized;
    }
    const qs = params.toString();
    router.replace(
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
      { scroll: false },
    );
  };

  const handleTabChange = (tab: EnrolmentTab) => {
    setActiveTab(tab);
    setPage(1);
    syncStatusUrl(tab);
  };

  const handleSortChange = (newSort: LearningSortOption) => {
    setSortOption(newSort);
    setPage(1);
  };

  const handleResetFilters = () => {
    setActiveTab("all");
    setSearchQuery("");
    setSortOption("recent");
    setPage(1);
    syncStatusUrl("all");
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStartLearning = (enrolment: EnrolmentDto) => {
    if (enrolment.courseId) {
      router.push(`/courses/${enrolment.courseId}`);
    } else {
      showToast.info(
        `Explore the Resources module to access learning materials for "${enrolment.courseTitle ?? "this course"}".`,
      );
    }
  };

  const fromItem = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const toItem = Math.min(page * PAGE_SIZE, totalCount);

  const overallEnrolledCount =
    statusCounts["all"] ??
    (activeTab === "all" && !debouncedSearch ? totalCount : totalCount);

  return (
    <>
      <Suspense fallback={null}>
        <StatusQuerySync
          onStatusParam={setStatusParam}
          onEnrolmentIdParam={setUrlEnrolmentId}
        />
      </Suspense>
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Header with Total & Status Counts */}
        <LearningPageHeader
          totalEnrolments={overallEnrolledCount}
          statuses={statusesResponse?.data ?? []}
          counts={counts}
        />

        {/* Filter, Search & Sort Toolbar with Tab Counts */}
        <LearningFilterBar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          counts={counts}
          statuses={statusesResponse?.data ?? []}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortOption={sortOption}
          onSortChange={handleSortChange}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <section className="space-y-4 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
            <span>
              {isLoading ? (
                <span className="inline-flex items-center gap-2 text-slate-400">
                  <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                  <span>Loading your enrolments…</span>
                </span>
              ) : totalCount === 0 ? (
                <span>No enrolments found</span>
              ) : (
                <>
                  Showing {fromItem}–{toItem} of {totalCount} enrolments
                  {isFetching && (
                    <span className="inline-block w-3 h-3 ml-2 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin align-middle" />
                  )}
                </>
              )}
            </span>

            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-indigo-600 hover:text-indigo-700 underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          {isError ? (
            <ErrorState
              title="Couldn't load your enrolments"
              description={
                error?.message ||
                "Something went wrong while fetching your enrolments. Please try again."
              }
              onRetry={() => refetch()}
            />
          ) : (
            <EnrolledCourseGrid
              enrolments={enrolled}
              onStartLearning={handleStartLearning}
              onViewDetails={setSelectedEnrolment}
              onResetFilters={handleResetFilters}
              onClearSearch={handleClearSearch}
              searchQuery={debouncedSearch || searchQuery}
              isFiltered={isFiltered}
              isLoading={isLoading || (isFetching && enrolled.length === 0)}
              viewMode={viewMode}
            />
          )}

          {/* Pagination */}
          {!isError && totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={PAGE_SIZE}
              isLoading={isFetching}
              onPageChange={handlePageChange}
              itemLabel="enrolments"
            />
          )}
        </section>
      </div>

      {/* Enrolment Detail Dialog (reusing shared Modal component) */}
      <EnrolmentDetailDialog
        isOpen={Boolean(effectiveSelectedEnrolment)}
        enrolment={effectiveSelectedEnrolment}
        onClose={handleCloseEnrolmentDialog}
        onStartLearning={handleStartLearning}
      />
    </>
  );
};

export default MyLearningView;
