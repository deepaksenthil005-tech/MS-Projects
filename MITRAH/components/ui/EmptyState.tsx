"use client";

import React from "react";
import Button from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  animation?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  animation,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 sm:py-16 px-6 bg-white rounded-3xl border border-dashed border-slate-200/90 shadow-2xs ${className}`}
    >
      {animation ? (
        <div className="flex items-center justify-center -mt-2 mb-2">
          {animation}
        </div>
      ) : icon ? (
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 mb-4 shadow-sm animate-float-slow">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed mb-6 font-normal">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
