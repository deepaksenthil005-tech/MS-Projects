"use client";

import { Suspense, useState } from "react";
import PathnameObserver from "@/components/common/PathnameObserver";
import { useTenantBranding } from "@/hooks/useTenantBranding";

export default function AuthMobileBrand() {
  const [pathname, setPathname] = useState("");
  const { brandName, brandLogo, brandInitials, isLoading } =
    useTenantBranding(pathname);

  return (
    <div className="md:hidden relative flex items-center gap-3 px-6 py-5 shrink-0">
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      {isLoading ? (
        <>
          <div className="w-9 h-9 rounded-lg bg-white/15 animate-pulse shrink-0" />
          <div className="h-4 w-32 rounded bg-white/15 animate-pulse" />
        </>
      ) : (
        <>
          <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm flex items-center justify-center shrink-0">
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold text-indigo-700">
                {brandInitials}
              </span>
            )}
          </div>
          <p className="text-white font-bold text-base tracking-tight truncate">
            {brandName}
          </p>
        </>
      )}
    </div>
  );
}
