"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2 } from "lucide-react";
import LottieAnimation from "@/components/common/LottieAnimation";
import notFoundAnimation from "../../public/animations/404.json";
import { getAccessToken, isTokenExpired } from "@/lib/utils/cookies";
import {
  getTenantInitials,
  resolveTenantLogoUrl,
} from "@/modules/superadmin/utils/tenantDisplay";
import type { PublicTenantDto } from "@/types/tenant";

interface TenantBrandBannerProps {
  tenant: PublicTenantDto;
  subtitle?: string;
}

export function TenantBrandBanner({
  tenant,
  subtitle,
}: TenantBrandBannerProps) {
  const logoUrl = resolveTenantLogoUrl(tenant.logo);
  const initials = getTenantInitials(tenant.academyName);

  return (
    <div className="mb-5 flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={tenant.academyName}
          className="h-10 w-10 rounded-xl object-cover border border-indigo-200/70 bg-white shrink-0"
        />
      ) : (
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm">
          {initials}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-900 truncate">
          {tenant.academyName}
        </p>
        <p className="text-[11px] text-indigo-700/80 font-medium truncate">
          {subtitle || `/${tenant.slug}`}
        </p>
      </div>
      <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
    </div>
  );
}

export function TenantBrandSkeleton() {
  return (
    <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 animate-pulse">
      <div className="h-10 w-10 rounded-xl bg-slate-200 shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 w-36 rounded bg-slate-200" />
        <div className="h-2.5 w-24 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export function TenantNotFoundCard({ message }: { message?: string }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const token = getAccessToken();
      setIsAuthenticated(Boolean(token && !isTokenExpired(token)));
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const content = (
    <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col items-center justify-center px-4 sm:px-6 py-12">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-dashed border-indigo-100 shadow-sm p-8 sm:p-12 text-center flex flex-col items-center justify-center">
        <div className="flex items-center justify-center -mt-4 mb-2">
          <LottieAnimation
            animationData={notFoundAnimation}
            width={260}
            height={260}
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
          Page Not Found
        </h1>

        <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed font-normal">
          {message ||
            "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable."}
        </p>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#4f46e5] text-white text-xs sm:text-sm font-semibold hover:bg-[#4338ca] transition shadow-xs cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        )}
      </div>
    </div>
  );

  if (mounted) {
    return createPortal(content, document.body);
  }

  return content;
}
