"use client";

import { useState, useCallback, useMemo } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export interface UseAdminListStateOptions<TStatus, TSort extends string> {
  defaultStatus: TStatus;
  defaultSort: TSort;
  debounceMs?: number;
}

/**
 * Manages search, debounced search, status filter, sort option, and pagination
 * for admin list pages, resetting to page 1 whenever filters or sort change.
 */
export function useAdminListState<TStatus, TSort extends string>({
  defaultStatus,
  defaultSort,
  debounceMs = 400,
}: UseAdminListStateOptions<TStatus, TSort>) {
  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebouncedValue(search, debounceMs);
  const [statusFilter, setStatusFilterState] = useState<TStatus>(defaultStatus);
  const [sortOption, setSortOptionState] = useState<TSort>(defaultSort);
  const [currentPage, setCurrentPage] = useState(1);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setCurrentPage(1);
  }, []);

  const setStatusFilter = useCallback((value: TStatus) => {
    setStatusFilterState(value);
    setCurrentPage(1);
  }, []);

  const setSortOption = useCallback((value: TSort) => {
    setSortOptionState(value);
    setCurrentPage(1);
  }, []);

  const [sortCol, sortDir] = useMemo(
    () => sortOption.split("-") as [string, "asc" | "desc"],
    [sortOption],
  );

  return {
    search,
    setSearch,
    debouncedSearch,
    statusFilter,
    setStatusFilter,
    sortOption,
    setSortOption,
    sortCol,
    sortDir,
    currentPage,
    setCurrentPage,
  };
}
