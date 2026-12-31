"use client";

import { Suspense, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import PathnameObserver from "@/components/common/PathnameObserver";
import { getFallbackTenantSlug } from "@/lib/utils/cookies";
import {
  extractTenantSlug,
  stripTenantSlug,
  withTenantSlug,
} from "@/lib/utils/tenantUrl";

export default function LegalHeader() {
  const [pathname, setPathname] = useState("");
  const pathSlug = extractTenantSlug(pathname);
  const [fallbackSlug, setFallbackSlug] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!pathname || pathSlug) return;
    const timer = window.setTimeout(() => {
      setFallbackSlug(getFallbackTenantSlug());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, pathSlug]);

  const activeSlug = pathSlug ?? fallbackSlug;
  const normalizedPath = stripTenantSlug(pathname, activeSlug);
  const activeTab: "terms" | "privacy" = normalizedPath.startsWith("/privacy")
    ? "privacy"
    : "terms";
  const signInHref = withTenantSlug("/sign-in", activeSlug);
  const termsHref = withTenantSlug("/terms", activeSlug);
  const privacyHref = withTenantSlug("/privacy", activeSlug);

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href={signInHref} className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm">
            <img
              src="/mitrah-logo.png"
              alt="Mitrah Career Labs"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-bold text-slate-900 text-sm tracking-tight hidden sm:inline">
            Mitrah Career Labs
          </span>
        </Link>

        {/* Persistent Document Switcher */}
        <nav
          aria-label="Legal documents"
          className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1 border border-slate-200/70"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm ring-1 ring-slate-200/60 will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              activeTab === "privacy" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          <Link
            href={termsHref}
            className={`relative z-10 text-center px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-300 ${
              activeTab === "terms"
                ? "text-indigo-600"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Terms of Service
          </Link>
          <Link
            href={privacyHref}
            className={`relative z-10 text-center px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-300 ${
              activeTab === "privacy"
                ? "text-indigo-600"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Privacy Policy
          </Link>
        </nav>

        <Link
          href={signInHref}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back to Sign In</span>
          <span className="sm:hidden">Back</span>
        </Link>
      </div>
    </header>
  );
}
