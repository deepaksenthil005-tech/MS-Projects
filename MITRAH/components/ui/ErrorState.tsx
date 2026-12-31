"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import LottieAnimation from "@/components/common/LottieAnimation";
import defaultErrorAnimation from "../../../public/animations/empty.json";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  animationData?: object;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  description = "We encountered an issue loading this content. Please try again.",
  onRetry,
  retryLabel = "Try again",
  animationData,
  className = "",
}) => {
  return (
    <div
      className={`w-full bg-white rounded-3xl border border-dashed border-rose-200/90 shadow-2xs p-8 sm:p-12 text-center flex flex-col items-center justify-center my-4 ${className}`}
    >
      <div className="flex items-center justify-center -mt-2 mb-2">
        <LottieAnimation
          animationData={animationData ?? defaultErrorAnimation}
          width={240}
          height={240}
        />
      </div>
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto leading-relaxed mb-6 font-normal">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#4f46e5] text-white text-xs sm:text-sm font-semibold hover:bg-[#4338ca] transition-all shadow-xs active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
};

export default ErrorState;

