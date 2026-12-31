"use client";

import { Suspense, useEffect, useState } from "react";
import PathnameObserver from "@/components/common/PathnameObserver";
import { useTenantBranding } from "@/hooks/useTenantBranding";

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);
  const [pathname, setPathname] = useState("");
  const { brandName, isLoading } = useTenantBranding(pathname);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setYear(new Date().getFullYear());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="py-3 px-6 text-center text-xs text-slate-400">
        <Suspense fallback={null}>
          <PathnameObserver onChange={setPathname} />
        </Suspense>
        &nbsp;
      </div>
    );
  }

  return (
    <div className="py-3 px-6 text-center text-xs text-slate-400">
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      © {year ?? "2026"} {brandName}. All rights reserved.
    </div>
  );
}
