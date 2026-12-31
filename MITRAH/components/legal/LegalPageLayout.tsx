"use client";

import Footer from "@/components/Footer";
import {
  ArrowRight,
  ArrowUp,
  Calendar,
  ChevronDown,
  FileText,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import PathnameObserver from "@/components/common/PathnameObserver";
import { extractTenantSlug, withTenantSlug } from "@/lib/utils/tenantUrl";

export interface LegalSubsection {
  heading: string;
  items: string[];
}

export interface LegalSection {
  id: string;
  title: string;
  content?: string[];
  list?: string[];
  subsections?: LegalSubsection[];
  trailingContent?: string[];
}

export interface LegalHighlight {
  title: string;
  description: string;
}

interface LegalPageLayoutProps {
  activePage: "terms" | "privacy";
  badgeLabel: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
  highlight?: LegalHighlight;
}

const CONTACT_EMAIL = "support@mitrahcareerlabs.com";

/**
 * Splits a leading numeric prefix (e.g. "1. Acceptance of Terms")
 * into its number badge and clean heading text.
 */
function parseSectionTitle(rawTitle: string): {
  number: string | null;
  heading: string;
} {
  const match = rawTitle.match(/^(\d+)\.\s*(.+)$/);
  if (!match) return { number: null, heading: rawTitle };
  return { number: match[1], heading: match[2] };
}

export default function LegalPageLayout({
  activePage,
  badgeLabel,
  title,
  subtitle,
  lastUpdated,
  sections,
  highlight,
}: LegalPageLayoutProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const clickLockRef = useRef<number | null>(null);

  const [pathname, setPathname] = useState("");
  const pathSlug = extractTenantSlug(pathname);
  const isPrivacy = activePage === "privacy";
  const termsHref = withTenantSlug("/terms", pathSlug);
  const privacyHref = withTenantSlug("/privacy", pathSlug);
  const siblingHref = isPrivacy ? termsHref : privacyHref;
  const siblingLabel = isPrivacy ? "Terms of Service" : "Privacy Policy";

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (clickLockRef.current !== null) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0.05 },
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);

      if (clickLockRef.current !== null) return;
      const reachedBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (reachedBottom && sections.length > 0) {
        setActiveId(sections[sections.length - 1].id);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  useEffect(() => {
    return () => {
      if (clickLockRef.current !== null) {
        window.clearTimeout(clickLockRef.current);
      }
    };
  }, []);

  const handleTocClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    if (clickLockRef.current !== null) {
      window.clearTimeout(clickLockRef.current);
    }
    clickLockRef.current = window.setTimeout(() => {
      clickLockRef.current = null;
    }, 700);

    setActiveId(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col">

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div
          key={`hero-${activePage}`}
          className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-[fadeSlideIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-indigo-200 mb-5">
              {isPrivacy ? (
                <ShieldCheck className="w-3.5 h-3.5 text-violet-300" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-indigo-300" />
              )}
              {badgeLabel}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4">
              {title}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              {subtitle}
            </p>

            {/* Metadata chips */}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/10 px-3 py-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-300" />
                Last updated:{" "}
                <strong className="font-semibold text-white">
                  {lastUpdated}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/10 px-3 py-1.5">
                <FileText className="w-3.5 h-3.5 text-violet-300" />
                {sections.length} Sections
              </span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/10 px-3 py-1.5 hover:bg-white/15 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-300" />
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main
        key={`main-${activePage}`}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 animate-[fadeSlideIn_0.5s_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        {/* Mobile Collapsible Table of Contents */}
        <div className="lg:hidden mb-6">
          <button
            type="button"
            onClick={() => setMobileTocOpen((prev) => !prev)}
            className="w-full flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 shadow-sm"
          >
            <span>Table of Contents ({sections.length})</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${
                mobileTocOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {mobileTocOpen && (
            <nav className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <ol className="space-y-1">
                {sections.map((s) => {
                  const isActive = activeId === s.id;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => handleTocClick(e, s.id)}
                        className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700 font-semibold"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        {s.title}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-24 space-y-5">
            <nav
              aria-label="Table of contents"
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <p className="px-2.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                On this page
              </p>
              <ol className="space-y-0.5 max-h-[60vh] overflow-y-auto pr-1">
                {sections.map((s) => {
                  const isActive = activeId === s.id;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => handleTocClick(e, s.id)}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs leading-snug transition-all duration-300 ease-out ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700 font-semibold"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-300 ${
                            isActive
                              ? "bg-indigo-600 scale-125"
                              : "bg-slate-300 scale-100"
                          }`}
                        />
                        <span className="truncate">{s.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* Quick Help & Sibling Doc Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm space-y-3">
              <p className="text-xs font-bold text-slate-900">
                Questions about this policy?
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reach out to our team anytime for clarification or data
                requests.
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                {CONTACT_EMAIL}
              </a>
              <div className="pt-3 border-t border-slate-100">
                <Link
                  href={siblingHref}
                  className="inline-flex items-center justify-between w-full text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
                >
                  <span>Read {siblingLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Document Sections */}
          <div className="flex-1 min-w-0 space-y-6">
            {highlight && (
              <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-md shadow-indigo-900/10">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </span>
                  <div>
                    <p className="font-bold text-base mb-1">
                      {highlight.title}
                    </p>
                    <p className="text-sm text-white/90 leading-relaxed">
                      {highlight.description}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {sections.map((section) => {
              const { number, heading } = parseSectionTitle(section.title);
              return (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {number && (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold shrink-0">
                        {number}
                      </span>
                    )}
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                      {heading}
                    </h2>
                  </div>

                  {/* Opening paragraphs */}
                  {section.content && section.content.length > 0 && (
                    <div className="space-y-3">
                      {section.content.map((para, i) => (
                        <p
                          key={i}
                          className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Bullet list */}
                  {section.list && section.list.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {section.list.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm sm:text-base text-slate-600 leading-relaxed"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Subsections */}
                  {section.subsections && section.subsections.length > 0 && (
                    <div className="mt-5 space-y-4">
                      {section.subsections.map((sub, si) => (
                        <div
                          key={si}
                          className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5"
                        >
                          <h3 className="text-sm font-bold text-slate-800 mb-2.5">
                            {sub.heading}
                          </h3>
                          <ul className="space-y-2">
                            {sub.items.map((item, ii) => (
                              <li
                                key={ii}
                                className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                              >
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Trailing paragraphs */}
                  {section.trailingContent &&
                    section.trailingContent.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {section.trailingContent.map((para, i) => (
                          <p
                            key={i}
                            className="text-slate-600 text-sm sm:text-base leading-relaxed"
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    )}
                </section>
              );
            })}

            {/* Bottom Cross-Link Banner */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Continue reading
                </p>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Review our {siblingLabel} for complete details on how we
                  operate.
                </p>
              </div>
              <Link
                href={siblingHref}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shrink-0"
              >
                <span>{siblingLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <Suspense fallback={null}>
          <PathnameObserver onChange={setPathname} />
        </Suspense>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <Footer />
          <div className="pb-4 sm:pb-0 flex items-center gap-4 text-xs text-slate-500">
            <Link
              href={termsHref}
              className="hover:text-indigo-600 transition-colors"
            >
              Terms of Service
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href={privacyHref}
              className="hover:text-indigo-600 transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg hover:bg-indigo-600 transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
