"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LogOut, User, LockKeyhole } from "lucide-react";
import NotificationBell from "@/components/navigation/NotificationBell";
import LogoutConfirmModal from "@/components/ui/LogoutConfirmModal";
import Avatar from "@/components/ui/Avatar";
import {
  clearAuthTokens,
  getAccessToken,
  getUserData,
} from "@/lib/utils/cookies";
import { stripTenantSlug, withTenantSlug } from "@/lib/utils/tenantUrl";
import { useTenantBranding } from "@/hooks/useTenantBranding";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { logout, updateUser } from "@/store/slices/authSlice";
import { useMyProfile } from "@/hooks/useProfile";
import { useQueryClient } from "@tanstack/react-query";
import { clearAllApiCaches } from "@/lib/react-query/query-client";
import logoutService from "@/services/auth/logoutService";

type TopBarUser = {
  name: string;
  email?: string;
  initials: string;
  role?: string;
  avatarUrl?: string;
  profileImage?: string;
};

export interface TopBarProps {
  user?: {
    name: string;
    initials: string;
    role?: string;
    avatarUrl?: string;
    profileImage?: string;
  };
  onOpenMobile?: () => void;
}

const getInitials = (name: string) => {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "MA"
  );
};

function PathnameObserver({
  onChange,
}: {
  onChange: (pathname: string) => void;
}) {
  const pathname = usePathname();
  useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);
  return null;
}

export const TopBar: React.FC<TopBarProps> = ({
  user: customUser,
  onOpenMobile,
}) => {
  const [pathname, setPathname] = useState("");
  const {
    brandName,
    brandLogo,
    brandInitials,
    isLoading: isBrandingLoading,
  } = useTenantBranding(pathname);
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const storedUser = typeof window !== "undefined" ? getUserData() : null;
  const tenantSlug = reduxUser?.tenantSlug ?? storedUser?.tenantSlug ?? null;
  const normalizedPathname = stripTenantSlug(pathname, tenantSlug);
  const isAdmin =
    normalizedPathname.startsWith("/admin") ||
    normalizedPathname.startsWith("/superadmin");
  const isMentorPortal = normalizedPathname.startsWith("/mentor");
  const queryClient = useQueryClient();
  const defaultUser: TopBarUser = isAdmin
    ? { name: "Admin", initials: "MA", role: "Administrator" }
    : isMentorPortal
      ? { name: "Mentor", initials: "MN", role: "Mentor" }
      : { name: "", initials: "", role: "Student" };

  const effectiveRole = customUser?.role || reduxUser?.role || storedUser?.role;
  const normalizedRole = effectiveRole?.toLowerCase().replace(/[\s_-]+/g, "");
  const isSuperAdmin =
    normalizedRole === "superadmin" ||
    normalizedPathname.startsWith("/superadmin") ||
    normalizedPathname.startsWith("/admin/administrators");
  const isTenantAdmin =
    !isSuperAdmin &&
    (normalizedRole === "administrator" || normalizedRole === "admin");
  const isMentorUser =
    !isSuperAdmin &&
    !isTenantAdmin &&
    (normalizedRole === "mentor" || isMentorPortal);
  const [currentUser, setCurrentUser] = useState<TopBarUser>(
    customUser ?? defaultUser,
  );

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: profileRes } = useMyProfile({
    enabled:
      typeof window !== "undefined" &&
      !isAdmin &&
      !isLoggingOut &&
      Boolean(getAccessToken()),
  });
  const apiProfileImage = profileRes?.data?.profileImage ?? "";

  const containerRef = useRef<HTMLDivElement>(null);
  const isLoggingOutRef = useRef(false);

  useEffect(() => {
    return () => {
      if (isLoggingOutRef.current) {
        queryClient.clear();
      }
    };
  }, [queryClient]);

  // Sync custom user, Redux, React Query profile, or cookie user after mounting.
  useEffect(() => {
    const stored = getUserData();
    const effectiveAvatar =
      customUser?.avatarUrl ||
      customUser?.profileImage ||
      reduxUser?.avatarUrl ||
      apiProfileImage ||
      stored?.avatarUrl ||
      stored?.profileImage;

    // Keep Redux store in sync if empty (e.g. after full page reload)
    if (!reduxUser && stored?.fullName) {
      dispatch(
        updateUser({
          id: stored.userId,
          name: stored.fullName,
          email: stored.email,
          role: stored.role,
          avatarUrl: effectiveAvatar,
        }),
      );
    }

    if (customUser) {
      const resolvedName =
        reduxUser?.name || profileRes?.data?.fullName || customUser.name;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentUser({
        ...customUser,
        name: resolvedName,
        email: reduxUser?.email || profileRes?.data?.email || stored?.email,
        initials: getInitials(resolvedName),
        avatarUrl: effectiveAvatar,
      });
      return;
    }

    if (profileRes?.data?.fullName || stored?.fullName) {
      const resolvedName =
        profileRes?.data?.fullName || stored?.fullName || "";
      setCurrentUser({
        name: resolvedName,
        email: profileRes?.data?.email || stored?.email || reduxUser?.email,
        initials: getInitials(resolvedName),
        role:
          profileRes?.data?.roleName ||
          stored?.role ||
          (isAdmin ? "Administrator" : isMentorPortal ? "Mentor" : "Student"),
        avatarUrl: effectiveAvatar,
      });
    } else {
      const fallbackUser: TopBarUser = isAdmin
        ? { name: "Admin", initials: "MA", role: "Administrator" }
        : isMentorPortal
          ? { name: "Mentor", initials: "MN", role: "Mentor" }
          : { name: "", initials: "", role: "Student" };
      setCurrentUser({
        ...fallbackUser,
        email: reduxUser?.email || profileRes?.data?.email,
        avatarUrl: effectiveAvatar,
      });
    }
  }, [
    customUser,
    isAdmin,
    isMentorPortal,
    reduxUser,
    apiProfileImage,
    profileRes?.data?.email,
    profileRes?.data?.fullName,
    profileRes?.data?.roleName,
    dispatch,
  ]);

  // Close dropdowns when clicking outside.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  const handleConfirmLogout = () => {
    setShowLogoutModal(true);
    setShowUserMenu(false);
  };

  const handleSignOut = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;
    setIsLoggingOut(true);

    const token = getAccessToken();
    try {
      if (token) {
        await logoutService.logout(token);
      }
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      const activeSlug = getUserData()?.tenantSlug ?? tenantSlug;
      clearAuthTokens();
      dispatch(logout());
      await clearAllApiCaches(queryClient);
      setShowLogoutModal(false);
      window.location.replace(withTenantSlug("/sign-in", activeSlug));
    }
  };

  const user = currentUser;

  return (
    <header className="sticky top-0 z-30 w-full h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-xs flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <Suspense fallback={null}>
        <PathnameObserver onChange={setPathname} />
      </Suspense>
      {/* Left: Mobile menu and logo */}
      <div className="flex items-center gap-3">
        {onOpenMobile && (
          <button
            type="button"
            id="topbar-mobile-menu-btn"
            onClick={onOpenMobile}
            className="md:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="md:hidden flex items-center gap-2.5 min-w-0">
          {isBrandingLoading ? (
            <>
              <div className="w-8 h-8 rounded-lg bg-slate-200 animate-pulse shrink-0" />
              <div className="h-3.5 w-24 rounded bg-slate-200 animate-pulse" />
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-200 shadow-xs flex items-center justify-center shrink-0">
                {brandLogo ? (
                  <img
                    src={brandLogo}
                    alt={brandName}
                    className="w-full h-full object-contain p-0.5"
                  />
                ) : (
                  <span className="text-[11px] font-extrabold text-indigo-700">
                    {brandInitials}
                  </span>
                )}
              </div>

              <span className="font-extrabold text-sm text-slate-900 tracking-tight truncate">
                {brandName}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right: Notifications and user profile */}
      <div
        ref={containerRef}
        className="flex items-center gap-3 sm:gap-4 ml-auto"
      >
        {/* Notifications */}
        <NotificationBell
          isOpen={showNotifications}
          onToggle={() => {
            setShowNotifications((prev) => !prev);
            setShowUserMenu(false);
          }}
          onClose={() => setShowNotifications(false)}
          tenantSlug={tenantSlug}
          isSuperAdmin={isSuperAdmin}
          isTenantAdmin={isTenantAdmin}
          isMentor={isMentorUser}
        />

        {/* User profile */}
        <div className="relative">
          <button
            type="button"
            id="topbar-user-profile-btn"
            onClick={() => {
              setShowUserMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 p-1 sm:px-2 sm:py-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer group focus:outline-none"
            aria-label="User profile"
          >
            {user.name ? (
              <>
                <Avatar
                  initials={user.initials}
                  src={user.avatarUrl || user.profileImage || apiProfileImage}
                  size="sm"
                  bgColor="bg-indigo-600"
                  textColor="text-white"
                  className="w-8 h-8 text-xs font-bold  group-hover:ring-indigo-500/40 transition-all"
                />

                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-slate-800 leading-tight group-hover:text-slate-900">
                    {user.name}
                  </p>

                  <p className="text-[10px] text-slate-500 leading-tight">
                    {user.role || "Student"}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
                <div className="hidden sm:flex flex-col gap-1 text-left">
                  <div className="h-3 w-16 bg-slate-200 rounded animate-pulse" />
                  <div className="h-2 w-10 bg-slate-100 rounded animate-pulse" />
                </div>
              </div>
            )}
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/80 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2.5 border-b border-slate-100 text-left flex items-center gap-2.5">
                <Avatar
                  initials={user.initials}
                  src={user.avatarUrl || user.profileImage || apiProfileImage}
                  size="sm"
                  bgColor="bg-indigo-600"
                  textColor="text-white"
                  className="w-8 h-8 text-xs font-bold shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs text-slate-900 truncate">
                    {user.name}
                  </p>

                  <p className="text-[11px] text-slate-500 truncate">
                    {user.role || "Student"}
                  </p>
                </div>
              </div>

              <div className="py-1 space-y-0.5">
                {!isSuperAdmin && (
                  <>
                    {isAdmin ? (
                      <>
                        <Link
                          href={withTenantSlug("/admin/profile", tenantSlug)}
                          id="topbar-admin-profile-link"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          Profile
                        </Link>

                        <Link
                          href={withTenantSlug("/admin/change-password", tenantSlug)}
                          id="topbar-admin-change-password-link"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                        >
                          <LockKeyhole className="w-4 h-4 text-slate-500" />
                          Change Password
                        </Link>
                      </>
                    ) : isMentorPortal ? (
                      <>
                        <Link
                          href={withTenantSlug("/mentor/profile", tenantSlug)}
                          id="topbar-mentor-profile-link"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          My Profile
                        </Link>

                        <Link
                          href={withTenantSlug("/mentor/change-password", tenantSlug)}
                          id="topbar-mentor-change-password-link"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                        >
                          <LockKeyhole className="w-4 h-4 text-slate-500" />
                          Change Password
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href={withTenantSlug("/profile", tenantSlug)}
                          id="topbar-profile-link"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          Profile
                        </Link>

                        {profileRes?.data?.authProvider === "Email" && (
                          <Link
                            href={withTenantSlug("/change-password", tenantSlug)}
                            id="topbar-change-password-link"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl transition-colors"
                          >
                            <LockKeyhole className="w-4 h-4 text-slate-500" />
                            Change Password
                          </Link>
                        )}
                      </>
                    )}

                    <div className="my-1 border-t border-slate-100" />
                  </>
                )}

                <button
                  type="button"
                  id="topbar-signout-btn"
                  onClick={handleConfirmLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
        <LogoutConfirmModal
          isOpen={showLogoutModal}
          isLoading={isLoggingOut}
          onClose={() => setShowLogoutModal(false)}
          onConfirm={handleSignOut}
          user={{
            name: currentUser.name,
            email:
              currentUser.email || reduxUser?.email || profileRes?.data?.email,
            initials: currentUser.initials,
            avatarUrl: currentUser.profileImage || currentUser.avatarUrl,
            role: currentUser.role,
          }}
        />
      </div>
    </header>
  );
};

export default TopBar;
