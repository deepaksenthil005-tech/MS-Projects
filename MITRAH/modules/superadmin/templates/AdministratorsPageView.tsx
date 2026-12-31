"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Tooltip from "@/components/ui/Tooltip";
import LottieAnimation from "@/components/common/LottieAnimation";
import emptyAnimation from "../../../../public/animations/empty.json";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useDeleteTenant,
  useTenants,
  useToggleTenantStatus,
} from "@/hooks/useTenants";
import { tenantService } from "@/services/tenants";
import { showToast } from "@/utils/toast";
import type { TenantDto } from "@/types/tenant";
import TenantFormModal from "../components/TenantFormModal";
import {
  AdministratorsFilterBar,
  SORT_QUERY_MAP,
  type AdministratorSortOption,
  type StatusFilter,
} from "../components/AdministratorsFilterBar";
import { AdministratorsTableView } from "../components/AdministratorsTableView";

const PAGE_SIZE = 10;

export default function AdministratorsPageView() {
  const pathname = usePathname() ?? "";
  const detailBasePath = pathname.startsWith("/superadmin")
    ? "/superadmin/administrators"
    : "/admin/administrators";

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] =
    useState<AdministratorSortOption>("createdDate-desc");
  const [page, setPage] = useState(1);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<TenantDto | null>(null);
  const [deletingTenant, setDeletingTenant] = useState<TenantDto | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const param = new URLSearchParams(window.location.search).get("status");
      if (param === "active" || param === "inactive") {
        setStatusFilter(param);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const debouncedSearch = useDebouncedValue(search, 350);
  const activeSort = SORT_QUERY_MAP[sortOption];

  const listQuery = useTenants({
    start: (page - 1) * PAGE_SIZE,
    length: PAGE_SIZE,
    search: debouncedSearch || undefined,
    sortCol: activeSort.sortCol,
    sortDir: activeSort.sortDir,
    isActive: statusFilter === "all" ? undefined : statusFilter === "active",
  });

  const tenants = useMemo(
    () => listQuery.data?.data?.items ?? [],
    [listQuery.data?.data?.items],
  );
  const totalCount = listQuery.data?.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const toggleStatusMutation = useToggleTenantStatus({
    onSuccess: (res, vars) => {
      setTogglingId(null);
      showToast.success(
        res.message ||
          `Administrator ${vars.action === "enable" ? "activated" : "deactivated"} successfully.`,
      );
    },
    onError: (err) => {
      setTogglingId(null);
      showToast.error(err.message || "Failed to update administrator status.");
    },
  });

  const deleteMutation = useDeleteTenant({
    onSuccess: (res) => {
      showToast.success(res.message || "Administrator deleted successfully.");
      setDeletingTenant(null);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to delete administrator.");
    },
  });

  const handleRefresh = () => {
    void Promise.all([listQuery.refetch()]);
  };

  return (
    <>
      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Administrators
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm">
                Manage tenant administrator accounts, profiles, and access
                status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 self-start sm:self-auto flex-wrap">
            <Tooltip content="Refresh list">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleRefresh}
                isLoading={listQuery.isFetching}
                leftIcon={<RefreshCw className="w-4 h-4" />}
              >
                Refresh
              </Button>
            </Tooltip>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                setEditingTenant(null);
                setFormModalOpen(true);
              }}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Add Administrator
            </Button>
          </div>
        </div>

        <AdministratorsFilterBar
          statusFilter={statusFilter}
          onStatusChange={(next) => {
            setStatusFilter(next);
            setPage(1);
          }}
          search={search}
          onSearchChange={(next) => {
            setSearch(next);
            setPage(1);
          }}
          sortOption={sortOption}
          onSortChange={(next) => {
            setSortOption(next);
            setPage(1);
          }}
          allCount={listQuery.data?.data?.totalCount ?? 0}
          activeCount={listQuery.data?.data?.totalCount ?? 0}
          inactiveCount={listQuery.data?.data?.totalCount ?? 0}
          isSearching={listQuery.isFetching && !listQuery.isLoading}
        />

        {listQuery.isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-slate-400 text-sm">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <p className="font-medium">Loading administrators…</p>
          </div>
        ) : listQuery.isError ? (
          <ErrorState
            title="Failed to load administrators"
            description={
              listQuery.error?.message ||
              "Unable to fetch tenant administrator records. Please try again."
            }
            onRetry={handleRefresh}
          />
        ) : tenants.length === 0 ? (
          <EmptyState
            animation={<LottieAnimation animationData={emptyAnimation} />}
            title="No administrators found"
            description="No administrators match your current filters or search criteria."
          />
        ) : (
          <AdministratorsTableView
            tenants={tenants}
            detailBasePath={detailBasePath}
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={PAGE_SIZE}
            isFetching={listQuery.isFetching}
            togglingId={togglingId}
            isTogglePending={toggleStatusMutation.isPending}
            onPageChange={setPage}
            onEdit={(tenant) => {
              void tenantService
                .getTenantById(tenant.id)
                .then((res) => setEditingTenant(res.data))
                .catch(() => setEditingTenant(tenant))
                .finally(() => setFormModalOpen(true));
            }}
            onToggleStatus={(tenant) => {
              setTogglingId(tenant.id);
              toggleStatusMutation.mutate({
                id: tenant.id,
                action: tenant.isActive ? "disable" : "enable",
              });
            }}
            onDelete={setDeletingTenant}
          />
        )}
      </div>

      <TenantFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTenant(null);
        }}
        tenant={editingTenant}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingTenant)}
        onClose={() => setDeletingTenant(null)}
        onConfirm={() => {
          if (deletingTenant) deleteMutation.mutate(deletingTenant.id);
        }}
        title="Delete Administrator"
        itemName={toPascalCase(deletingTenant?.tenantName)}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}
