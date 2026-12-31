import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "neutral" | "gradient";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = "neutral",
  size = "md",
  className = "",
  children,
  ...props
}) => {
  const variantStyles = {
    primary: "bg-indigo-50 text-indigo-700 border border-indigo-100",
    secondary: "bg-purple-50 text-purple-700 border border-purple-100",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    warning: "bg-amber-50 text-amber-700 border border-amber-100",
    danger: "bg-rose-50 text-rose-700 border border-rose-100",
    neutral: "bg-slate-100 text-slate-700 border border-slate-200/60",
    gradient: "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-xs",
  };

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5 font-semibold uppercase tracking-wider",
    md: "text-xs px-3 py-1 font-semibold",
    lg: "text-sm px-3.5 py-1.5 font-medium",
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full transition-colors ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
