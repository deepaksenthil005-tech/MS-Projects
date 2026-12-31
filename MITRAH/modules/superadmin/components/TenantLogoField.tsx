"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { FileDropzone } from "@/components/common/files/FileDropzone";

export const LOGO_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
export const LOGO_MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface TenantLogoFieldProps {
  tenantName?: string;
  logoFile: File | null;
  logoPreviewUrl?: string;
  isSubmitting: boolean;
  onLogoChange: (file: File | null) => void;
}

export const TenantLogoField: React.FC<TenantLogoFieldProps> = ({
  tenantName,
  logoFile,
  logoPreviewUrl,
  isSubmitting,
  onLogoChange,
}) => {
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);
  const showPreview =
    Boolean(logoPreviewUrl) && failedPreviewUrl !== logoPreviewUrl;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">
          Tenant logo
          <span className="text-rose-500 ml-1" aria-hidden="true">
            *
          </span>
        </span>
        {logoFile && (
          <button
            type="button"
            onClick={() => onLogoChange(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Remove new logo
          </button>
        )}
      </div>

      {showPreview && logoPreviewUrl && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoPreviewUrl}
            alt={tenantName || "Tenant logo preview"}
            referrerPolicy="no-referrer"
            onError={() => setFailedPreviewUrl(logoPreviewUrl)}
            className="w-11 h-11 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {logoFile ? logoFile.name : "Current tenant logo"}
            </p>
            <p className="text-[11px] text-slate-500">
              {logoFile
                ? "New logo ready to upload"
                : "Upload a new image below to replace"}
            </p>
          </div>
        </div>
      )}

      <FileDropzone
        selectedFile={logoFile}
        onFileSelect={onLogoChange}
        disabled={isSubmitting}
        allowedExtensions={LOGO_EXTENSIONS}
        accept="image/png,image/jpeg,image/webp,image/gif"
        maxSizeBytes={LOGO_MAX_SIZE_BYTES}
        helperText="PNG, JPG, WEBP or GIF (max 5 MB)"
      />
    </div>
  );
};
