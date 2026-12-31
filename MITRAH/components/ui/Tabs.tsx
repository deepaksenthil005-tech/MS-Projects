"use client";

import React from "react";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  variant?: "pills" | "underline" | "cards";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Tabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = "pills",
  size = "md",
  className = "",
}: TabsProps<T>) {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };

  if (variant === "underline") {
    return (
      <div
        className={`flex items-center gap-6 border-b border-slate-200 ${className}`}
        role="tablist"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`pb-3.5 pt-1 font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer relative ${
                isActive
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
              } ${sizeClasses[size]}`}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Default "pills" variant
  return (
    <div
      className={`inline-flex items-center p-1.5 bg-slate-100/90 rounded-2xl gap-1 border border-slate-200/50 ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 rounded-xl font-bold transition-all duration-200 cursor-pointer select-none ${
              isActive
                ? "bg-white text-indigo-600 shadow-sm shadow-slate-200/50 ring-1 ring-slate-900/5"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
            } ${sizeClasses[size]}`}
          >
            {tab.icon && (
              <span
                className={`shrink-0 transition-colors ${
                  isActive ? "text-indigo-600" : "text-slate-400"
                }`}
              >
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600 border border-indigo-100"
                    : "bg-slate-200/80 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
