import React from "react";

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  height?: string;
  gradient?: string;
  className?: string;
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  height = "h-2",
  gradient = "from-indigo-600 via-indigo-500 to-teal-400",
  className = "",
  animated = false,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div
      className={`w-full bg-slate-100 rounded-full overflow-hidden ${height} ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-700 ease-out ${
          animated ? "animate-pulse" : ""
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;
