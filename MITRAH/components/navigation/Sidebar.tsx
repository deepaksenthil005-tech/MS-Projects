"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  BookOpen,
  Library,
  ChevronLeft,
  ChevronRight,
  X,
  UserPlus,
  Users,
  UserCheck,
  BookOpenCheck,
  ShieldCheck,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  Layers,
  MapPin,
  Bell,
} from "lucide-react";
import LogoutConfirmModal from "@/components/ui/LogoutConfirmModal";
import {
  clearAuthTokens,
  getAccessToken,
  getUserData,
} from "@/lib/utils/cookies";
import { stripTenantSlug, withTenantSlug } from "@/lib/utils/tenantUrl";
import { useTenantBranding } from "@/hooks/useTenantBranding";
import { useAppDispatch } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { useQueryClient } from "@tanstack/react-query";
import { clearAllApiCaches } from "@/lib/react-query/query-client";
import logoutService from "@/services/auth/logoutService";

/* ───────────────────────── Types ───────────────────────── */
export interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  exact?: boolean;
}

export interface SidebarProps {
  user?: {
    name: string;
    initials: string;
    role?: string;
    avatarUrl?: string;
    profileImage?: string;
  };
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  items?: SidebarNavItem[];
  badge?: string;
  homeHref?: string;
  sectionTitle?: string;
}

/* ─────────────────────── Nav configs ─────────────────────── */
export const STUDENT_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Courses", href: "/courses", icon: Compass },
  { label: "My Learning", href: "/my-learning", icon: BookOpen },
  {
    label: "Scheduled Classes",
    href: "/schedule-classes",
    icon: CalendarClock,
  },
  { label: "Attendance", href: "/attendance", icon: ClipboardCheck },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Resources", href: "/resources", icon: Library },
];

export const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Batches", href: "/admin/batches", icon: Layers },
  { label: "Students", href: "/admin/approve-students", icon: Users },
  { label: "Mentors", href: "/admin/mentors", icon: UserCheck },
  { label: "Enrollments", href: "/admin/enrollments", icon: BookOpenCheck },
  {
    label: "Schedule Classes",
    href: "/admin/schedule-classes",
    icon: CalendarClock,
  },
  { label: "Attendance", href: "/admin/attendance", icon: ClipboardCheck },
  { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
  { label: "Locations", href: "/admin/locations", icon: MapPin },
];

export const SUPERADMIN_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: "Dashboard",
    href: "/superadmin",
    icon: LayoutDashboard,
    exact: true,
  },
  { label: "Students", href: "/superadmin/approve-students", icon: Users },
  { label: "Mentors", href: "/superadmin/mentors", icon: UserCheck },
  { label: "Courses", href: "/superadmin/courses", icon: BookOpen },
  {
    label: "Administrators",
    href: "/superadmin/administrators",
    icon: ShieldCheck,
  },
  {
    label: "Notifications",
    href: "/superadmin/notifications",
    icon: Bell,
  },
];

export const MENTOR_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", href: "/mentor", icon: LayoutDashboard, exact: true },
  {
    label: "Scheduled Classes",
    href: "/mentor/schedule-classes",
    icon: CalendarClock,
  },
  { label: "Attendance", href: "/mentor/attendance", icon: ClipboardCheck },
  { label: "Calendar", href: "/mentor/calendar", icon: CalendarDays },
  { label: "Courses", href: "/mentor/courses", icon: BookOpen },
  { label: "Batches", href: "/mentor/batches", icon: Layers },
];

/* ─────────────────────── Sidebar Body (standalone component) ─────────────────────── */
interface SidebarBodyProps {
  mobile?: boolean;
  collapsed: boolean;
  pathname: string;
  onCloseMobile: () => void;
  items?: SidebarNavItem[];
  badge?: string;
  homeHref?: string;
  sectionTitle?: string;
}

const SidebarBody: React.FC<SidebarBodyProps> = ({
  mobile = false,
  collapsed,
  pathname,
  onCloseMobile,
  items,
  badge,
  homeHref,
  sectionTitle,
}) => {
  const narrow = collapsed && !mobile;
  const {
    brandName,
    brandLogo,
    brandInitials,
    isLoading: isBrandingLoading,
  } = useTenantBranding(pathname);
  const [tenantSlug, setTenantSlug] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTenantSlug(getUserData()?.tenantSlug ?? null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const normalizedPathname = stripTenantSlug(pathname, tenantSlug);
  const isSuperAdmin =
    normalizedPathname.startsWith("/superadmin") ||
    normalizedPathname.startsWith("/admin/administrators") ||
    badge === "Super Admin" ||
    sectionTitle === "Super Admin Menu";
  const isMentor =
    normalizedPathname.startsWith("/mentor") ||
    badge === "Mentor" ||
    stripTenantSlug(homeHref ?? "", tenantSlug) === "/mentor" ||
    sectionTitle === "Mentor Menu";
  const isAdmin =
    !isMentor &&
    (normalizedPathname.startsWith("/admin") ||
      normalizedPathname.startsWith("/superadmin") ||
      stripTenantSlug(homeHref ?? "", tenantSlug) === "/admin" ||
      homeHref === "/superadmin" ||
      badge === "Admin" ||
      sectionTitle === "Admin Menu");
  const activeSlug = isSuperAdmin ? null : tenantSlug;
  const baseNavItems =
    items ??
    (isSuperAdmin
      ? SUPERADMIN_NAV_ITEMS
      : isMentor
        ? MENTOR_NAV_ITEMS
        : isAdmin
          ? ADMIN_NAV_ITEMS
          : STUDENT_NAV_ITEMS);
  const navItems = baseNavItems.map((item) => ({
    ...item,
    href: withTenantSlug(item.href, activeSlug),
  }));
  const home = withTenantSlug(
    homeHref ??
      (isSuperAdmin
        ? "/superadmin"
        : isMentor
          ? "/mentor"
          : isAdmin
            ? "/admin"
            : "/dashboard"),
    activeSlug,
  );
  const roleBadge =
    badge ??
    (isSuperAdmin
      ? "Super Admin"
      : isMentor
        ? "Mentor"
        : isAdmin
          ? "Admin"
          : undefined);
  const heading =
    sectionTitle ??
    (isSuperAdmin
      ? "Super Admin Menu"
      : isMentor
        ? "Mentor Menu"
        : isAdmin
          ? "Admin Menu"
          : "Menu");

  const isActive = (item: SidebarNavItem) => {
    const itemPath = stripTenantSlug(item.href, activeSlug);
    if (item.exact) {
      return normalizedPathname === itemPath;
    }
    if (itemPath === "/dashboard") {
      return normalizedPathname === "/" || normalizedPathname === "/dashboard";
    }
    return (
      normalizedPathname === itemPath ||
      normalizedPathname.startsWith(itemPath + "/")
    );
  };

  return (
    <div
      className={`flex flex-col h-full transition-all duration-300 ${
        mobile ? "w-60" : narrow ? "w-[72px]" : "w-64"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center gap-3 px-4 pt-6 pb-6 shrink-0 ${
          narrow ? "justify-center px-2" : "justify-between"
        }`}
      >
        <Link
          href={home}
          className="flex items-center gap-3 group focus:outline-none min-w-0 flex-1"
          aria-label={narrow ? brandName || "Dashboard home" : "Dashboard home"}
        >
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shadow-md group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center border border-indigo-100">
            {isBrandingLoading ? (
              <div className="w-full h-full bg-slate-200/80 animate-pulse" />
            ) : brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                className="w-full h-full object-contain p-0.5"
              />
            ) : (
              <span className="text-xs font-extrabold text-indigo-700">
                {brandInitials}
              </span>
            )}
          </div>

          {!narrow && (
            <div className="min-w-0 flex-1">
              {isBrandingLoading ? (
                <div className="h-6 w-32 max-w-full rounded-md bg-white/15 animate-pulse" />
              ) : (
                <span className="font-extrabold text-base leading-6 text-white tracking-tight whitespace-nowrap block truncate">
                  {brandName}
                </span>
              )}
              {roleBadge && (
                <span className="inline-flex items-center mt-0.5 px-2 py-0.5 rounded-md bg-indigo-500/30 text-indigo-300 text-[10px] font-bold tracking-wider uppercase border border-indigo-400/30">
                  {roleBadge}
                </span>
              )}
            </div>
          )}
        </Link>

        {/* Close button for mobile drawer */}
        {mobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <p
          className={`text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-2 px-2 ${
            narrow ? "text-center" : ""
          }`}
        >
          {narrow ? "•" : heading}
        </p>
        {navItems.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={narrow ? item.label : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-sm transition-all duration-200 group
                ${narrow ? "justify-center px-2" : ""}
                ${
                  active
                    ? "bg-indigo-500/25 text-white shadow-[inset_0_0_0_1px_rgba(99,102,241,0.4)]"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.08]"
                }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full bg-indigo-400 shadow-[0_0_10px_3px_rgba(99,102,241,0.5)]" />
              )}
              <Icon
                className={`w-4.5 h-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110
                ${active ? "text-indigo-300" : "text-slate-400 group-hover:text-slate-200"}`}
              />
              {!narrow && <span className="truncate">{item.label}</span>}
              {active && narrow && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-indigo-400" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

/* ════════════════════════ Pathname-aware body wrapper ════════════════════════ */
interface SidebarBodyWithPathnameProps extends Omit<
  SidebarBodyProps,
  "pathname"
> {
  onPathnameChange?: () => void;
}

const SidebarBodyWithPathname: React.FC<SidebarBodyWithPathnameProps> = ({
  onPathnameChange,
  ...props
}) => {
  const pathname = usePathname();

  useEffect(() => {
    onPathnameChange?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return <SidebarBody {...props} pathname={pathname} />;
};

/* ════════════════════════ Component ════════════════════════ */
export const Sidebar: React.FC<SidebarProps> = ({
  collapsed: controlledCollapsed,
  onToggleCollapsed,
  mobileOpen: controlledMobileOpen,
  onCloseMobile,
  items,
  badge,
  homeHref,
  sectionTitle,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isControlledCollapsed = controlledCollapsed !== undefined;
  const collapsed = isControlledCollapsed
    ? controlledCollapsed
    : internalCollapsed;

  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const isControlledMobile = controlledMobileOpen !== undefined;
  const mobileOpen = isControlledMobile
    ? controlledMobileOpen
    : internalMobileOpen;

  const handleCloseMobile = () => {
    if (onCloseMobile) {
      onCloseMobile();
    } else {
      setInternalMobileOpen(false);
    }
  };

  const handleToggleCollapse = () => {
    if (onToggleCollapsed) {
      onToggleCollapsed();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  return (
    <>
      {/* ══════════ DESKTOP SIDEBAR ══════════ */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 left-0 h-screen z-40 shrink-0
          bg-[#1d2d45]
          border-r border-white/[0.08] shadow-[2px_0_32px_rgba(0,0,0,0.5)]
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-[72px]" : "w-64"}`}
      >
        {/* Glow blobs */}
        <div className="pointer-events-none absolute top-0 left-0 w-full h-64 opacity-25 overflow-hidden">
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-indigo-600/35 blur-3xl" />
          <div className="absolute top-16 left-8 w-32 h-32 rounded-full bg-cyan-500/20 blur-2xl" />
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 w-full h-40 opacity-20 overflow-hidden">
          <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-purple-600/35 blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col h-full overflow-hidden">
          <Suspense
            fallback={
              <SidebarBody
                collapsed={collapsed}
                pathname=""
                onCloseMobile={handleCloseMobile}
                items={items}
                badge={badge}
                homeHref={homeHref}
                sectionTitle={sectionTitle}
              />
            }
          >
            <SidebarBodyWithPathname
              collapsed={collapsed}
              onCloseMobile={handleCloseMobile}
              onPathnameChange={handleCloseMobile}
              items={items}
              badge={badge}
              homeHref={homeHref}
              sectionTitle={sectionTitle}
            />
          </Suspense>
        </div>

        {/* Collapse pill */}
        <button
          id="sidebar-collapse-btn"
          onClick={handleToggleCollapse}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-indigo-500 border-2 border-[#1d2d45] shadow-lg flex items-center justify-center text-white hover:bg-indigo-400 transition-all z-50 hover:scale-110 cursor-pointer"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-3 h-3 stroke-[3]" />
          ) : (
            <ChevronLeft className="w-3 h-3 stroke-[3]" />
          )}
        </button>
      </aside>

      {/* ══════════ MOBILE DRAWER BACKDROP ══════════ */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={handleCloseMobile}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      </div>

      {/* ══════════ MOBILE DRAWER PANEL ══════════ */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full z-[60]
          bg-[#1d2d45]
          border-r border-white/[0.08] shadow-2xl
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="pointer-events-none absolute top-0 left-0 w-full h-64 opacity-25 overflow-hidden">
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-indigo-600/35 blur-3xl" />
        </div>
        <div className="relative z-10 h-full overflow-y-auto">
          <Suspense
            fallback={
              <SidebarBody
                mobile
                collapsed={collapsed}
                pathname=""
                onCloseMobile={handleCloseMobile}
                items={items}
                badge={badge}
                homeHref={homeHref}
                sectionTitle={sectionTitle}
              />
            }
          >
            <SidebarBodyWithPathname
              mobile
              collapsed={collapsed}
              onCloseMobile={handleCloseMobile}
              items={items}
              badge={badge}
              homeHref={homeHref}
              sectionTitle={sectionTitle}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
