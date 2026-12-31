"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, ShieldCheck, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useCreateTenant, useUpdateTenant } from "@/hooks/useTenants";
import { showToast } from "@/utils/toast";
import type {
  CreateTenantPayload,
  TenantDto,
  UpdateTenantPayload,
} from "@/types/tenant";
import { resolveTenantLogoUrl } from "../utils/tenantDisplay";
import { TenantFormFields } from "./TenantFormFields";
import {
  tenantFormSchema,
  tenantEditSchema,
  type TenantFormValues,
} from "./tenantFormSchema";

export interface TenantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenant?: TenantDto | null;
  onSuccess?: (savedTenant?: TenantDto) => void;
}

const TenantFormInner: React.FC<Omit<TenantFormModalProps, "isOpen">> = ({
  tenant,
  onClose,
  onSuccess,
}) => {
  const isEdit = Boolean(tenant);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<TenantFormValues>({
    resolver: zodResolver(isEdit ? tenantEditSchema : tenantFormSchema),
    defaultValues: {
      tenantName: tenant?.tenantName ?? "",
      primaryContactFirstName: tenant?.primaryContactFirstName ?? "",
      primaryContactLastName: tenant?.primaryContactLastName ?? "",
      primaryContactEmailId: tenant?.primaryContactEmailId ?? "",
      primaryContactMobileNumber: tenant?.primaryContactMobileNumber ?? "",
      primaryContactMobileCountryId: "",
      availableOnWhatsApp: false,
      password: "",
      country: tenant?.country ?? "",
      state: tenant?.state ?? "",
      city: tenant?.city ?? "",
      address: tenant?.address ?? "",
      isActive: tenant ? tenant.isActive : true,
    },
  });

  const logoPreviewUrl = useMemo(() => {
    if (logoFile) return URL.createObjectURL(logoFile);
    return resolveTenantLogoUrl(tenant?.tenantLogo);
  }, [logoFile, tenant?.tenantLogo]);

  useEffect(() => {
    if (!logoFile || !logoPreviewUrl) return;
    return () => URL.revokeObjectURL(logoPreviewUrl);
  }, [logoFile, logoPreviewUrl]);

  const createMutation = useCreateTenant({
    onSuccess: (res) => {
      showToast.success(res.message || "Administrator created successfully.");
      onClose();
      onSuccess?.(res.data);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to create administrator.");
    },
  });

  const updateMutation = useUpdateTenant({
    onSuccess: (res) => {
      showToast.success(res.message || "Administrator updated successfully.");
      onClose();
      onSuccess?.(res.data);
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to update administrator.");
    },
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: TenantFormValues) => {
    const hasLogo = Boolean(logoFile) || Boolean(tenant?.tenantLogo);
    if (!hasLogo) {
      showToast.error("Tenant logo is required.");
      return;
    }
    const baseFields = {
      tenantName: values.tenantName.trim(),
      primaryContactFirstName: values.primaryContactFirstName.trim(),
      primaryContactLastName: values.primaryContactLastName.trim() || undefined,
      primaryContactEmailId: values.primaryContactEmailId.trim() || undefined,
      primaryContactMobileNumber:
        values.primaryContactMobileNumber.trim() || undefined,
      CountryId: values.country.trim() || undefined,
      StateId: values.state.trim() || undefined,
      CityId: values.city.trim() || undefined,
      address: values.address.trim() || undefined,
      isActive: values.isActive,
      tenantLogo: logoFile ?? undefined,
    };

    if (isEdit && tenant) {
      const payload: UpdateTenantPayload = {
        ...baseFields,
        ...(values.password.trim() ? { password: values.password } : {}),
      };
      updateMutation.mutate({ id: tenant.id, payload });
    } else {
      const payload: CreateTenantPayload = {
        ...baseFields,
      };
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="shrink-0 bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 px-4 sm:px-5 md:px-6 py-4 sm:py-5 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shrink-0">
            <ShieldCheck className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-bold leading-tight truncate">
              {isEdit ? "Edit Administrator" : "Add New Administrator"}
            </h2>
            <p className="text-[11px] sm:text-xs text-indigo-100 mt-0.5 truncate hidden sm:block">
              {isEdit
                ? `Update details and credentials for ${tenant?.tenantName}.`
                : "Complete the form below to create a new tenant account."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close"
          className="w-8 h-8 min-w-[2rem] min-h-[2rem] shrink-0 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition disabled:opacity-50 cursor-pointer"
        >
          <X className="w-4 h-4 shrink-0" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col flex-1 min-h-0"
      >
        <TenantFormFields
          isEdit={isEdit}
          isSubmitting={isSubmitting}
          tenantName={tenant?.tenantName}
          dialCode={tenant?.primaryContactDialCode}
          logoFile={logoFile}
          logoPreviewUrl={logoPreviewUrl}
          onLogoChange={setLogoFile}
          register={register}
          control={control}
          setValue={setValue}
          errors={errors}
        />

        <div className="px-4 py-3 sm:px-5 sm:py-4 md:px-6 border-t border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-start sm:items-center gap-2 text-xs text-slate-500 order-2 sm:order-1">
            <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5 sm:mt-0" />
            <span className="leading-snug sm:leading-normal">
              {isEdit
                ? "Changes will be saved to the tenant profile."
                : "Account credentials will be generated and sent via email."}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0 order-1 sm:order-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              className="flex-1 sm:flex-none"
            >
              {isEdit ? "Save Changes" : "Add Administrator"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

/**
 * Create / Edit Administrator (Tenant) modal reusing Modal, Button, and TenantFormFields.
 */
export const TenantFormModal: React.FC<TenantFormModalProps> = ({
  isOpen,
  onClose,
  tenant,
  onSuccess,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    maxWidth="2xl"
    showCloseButton={false}
    bodyClassName="flex-1 min-h-0 flex flex-col overflow-hidden"
  >
    <TenantFormInner
      key={`${tenant ? "edit" : "create"}-${tenant?.id ?? "new"}-${isOpen ? "1" : "0"}`}
      tenant={tenant}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  </Modal>
);

export default TenantFormModal;
