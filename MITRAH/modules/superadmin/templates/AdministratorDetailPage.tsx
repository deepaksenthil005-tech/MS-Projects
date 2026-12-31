"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { toPascalCase } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { DeleteConfirmModal } from "@/components/ui/DeleteConfirmModal";
import {
  useDeleteTenant,
  useTenant,
  useToggleTenantStatus,
} from "@/hooks/useTenants";
import { showToast } from "@/utils/toast";
import { TenantFormModal } from "../components/TenantFormModal";
import { AdministratorHeroBanner } from "../components/AdministratorHeroBanner";
import { AdministratorProfileCards } from "../components/AdministratorProfileCards";

export interface AdministratorDetailPageProps {
  tenantId: string;
}

const BackHeader: React.FC<{ listHref: string; breadcrumbLabel?: string }> = ({
  listHref,
  breadcrumbLabel,
}) => (
  <div className="flex items-center gap-3 min-w-0">
    <Link
      href={listHref}
      aria-label="Back to Administrators"
      className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/40 shadow-2xs transition shrink-0"
    >
      <ArrowLeft className="w-4 h-4" />
    </Link>
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <Link href={listHref} className="hover:text-indigo-600 transition">
          Administrators
        </Link>
        {breadcrumbLabel && (
          <>
            <span>/</span>
            <span className="text-slate-600 truncate max-w-[220px] sm:max-w-sm">
              {breadcrumbLabel}
            </span>
          </>
        )}
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
        Administrator Profile
      </h1>
    </div>
  </div>
);

export const AdministratorDetailPage: React.FC<
  AdministratorDetailPageProps
> = ({ tenantId }) => {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const parsedId = Number(tenantId);
  const isValidId = Number.isInteger(parsedId) && parsedId > 0;
  const listHref = pathname.startsWith("/superadmin")
    ? "/superadmin/administrators"
    : "/admin/administrators";

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const {
    data: tenantResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useTenant(parsedId, { enabled: isValidId });

  const tenant = tenantResponse?.data ?? null;
  const toggleStatusMutation = useToggleTenantStatus();
  const deleteMutation = useDeleteTenant();

  const handleToggleStatus = async () => {
    if (!tenant) return;
    try {
      await toggleStatusMutation.mutateAsync({
        id: tenant.id,
        action: tenant.isActive ? "disable" : "enable",
      });
      showToast.success(
        tenant.isActive
          ? `${toPascalCase(tenant.tenantName)} has been disabled.`
          : `${toPascalCase(tenant.tenantName)} has been enabled.`,
      );
      refetch();
    } catch (err) {
      showToast.error(
        err instanceof Error
          ? err.message
          : "Failed to update administrator status.",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!tenant) return;
    try {
      await deleteMutation.mutateAsync(tenant.id);
      showToast.success(`${toPascalCase(tenant.tenantName)} has been deleted.`);
      setIsDeleteOpen(false);
      router.push(listHref);
    } catch (err) {
      showToast.error(
        err instanceof Error ? err.message : "Failed to delete administrator.",
      );
    }
  };

  if (!isValidId) {
    return (
      <div className="space-y-6 pb-8 p-7">
        <BackHeader listHref={listHref} />
        <ErrorState
          title="Invalid Administrator ID"
          description="The requested administrator identifier is invalid."
          onRetry={() => router.push(listHref)}
          retryLabel="Back to Administrators"
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-7 animate-pulse pb-8">
        <BackHeader listHref={listHref} />
        <div className="h-44 w-full rounded-3xl bg-slate-200" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <div className="h-72 rounded-2xl bg-slate-200" />
            <div className="h-52 rounded-2xl bg-slate-200" />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div className="h-48 rounded-2xl bg-slate-200" />
            <div className="h-72 rounded-2xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !tenant) {
    return (
      <div className="space-y-6 pb-8 p-7">
        <BackHeader listHref={listHref} />
        <ErrorState
          title="Unable to load administrator profile"
          description={
            error instanceof Error
              ? error.message
              : "The administrator record could not be loaded or may have been removed."
          }
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 p-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <BackHeader
          listHref={listHref}
          breadcrumbLabel={toPascalCase(tenant.tenantName)}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            isLoading={isFetching}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            leftIcon={<Pencil className="w-4 h-4" />}
          >
            Edit
          </Button>
          <button
            type="button"
            disabled={toggleStatusMutation.isPending}
            onClick={handleToggleStatus}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-60 ${
              tenant.isActive
                ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            {tenant.isActive ? (
              <UserX className="w-4 h-4" />
            ) : (
              <UserCheck className="w-4 h-4" />
            )}
            <span>
              {tenant.isActive ? "Disable Account" : "Enable Account"}
            </span>
          </button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Delete
          </Button>
        </div>
      </div>

      <AdministratorHeroBanner tenant={tenant} />
      <AdministratorProfileCards
        tenant={tenant}
        onEditLogo={() => setIsEditOpen(true)}
      />

      <TenantFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        tenant={tenant}
        onSuccess={() => {
          setIsEditOpen(false);
          refetch();
        }}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Administrator"
        itemName={toPascalCase(tenant.tenantName)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdministratorDetailPage;
