"use client";

import React, { useState } from "react";
import Sidebar, { SidebarProps } from "./Sidebar";
import TopBar from "./TopBar";

interface SidebarLayoutProps extends SidebarProps {
  children: React.ReactNode;
}

const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  children,
  user,
  items,
  badge,
  homeHref,
  sectionTitle,
  ...rest
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 antialiased flex flex-col">
      <Sidebar
        user={user}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        items={items}
        badge={badge}
        homeHref={homeHref}
        sectionTitle={sectionTitle}
        {...rest}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          collapsed ? "md:ml-[72px]" : "md:ml-64"
        }`}
      >
        <TopBar user={user} onOpenMobile={() => setMobileOpen(true)} />

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default SidebarLayout;
