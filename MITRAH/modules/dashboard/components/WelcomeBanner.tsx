"use client";

import React, { useEffect, useState } from "react";
import { GRADIENTS, BANNER_COLORS } from "@/lib/constants/colors";
import "@/styles/animations.css";

export interface WelcomeBannerProps {
  userName?: string;
  dateText?: string;
  subtitle?: string;
  streakDays?: number;
  bestStreakDays?: number;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  userName = "Student",
  dateText = "",
  subtitle = "You're making great progress. Keep the momentum going.",
  streakDays = 8,
  bestStreakDays = 14,
}) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl text-white p-6 sm:p-8 lg:p-9 shadow-xl shadow-indigo-600/15">
      {/* Primary Flowing Gradient Layer */}
      <div
        className="pointer-events-none absolute inset-0 z-0 flow-gradient-layer"
        style={{
          backgroundImage: GRADIENTS.bannerFlow,
        }}
      />

      {/* Floating Aurora Wave */}
      <div
        className="pointer-events-none absolute -inset-[40%] z-0 opacity-45 blur-3xl aurora-wave-layer"
        style={{
          backgroundImage: GRADIENTS.auroraRadial,
        }}
      />

      {/* Shimmer light sweep */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent shimmer-sweep-layer" />
      </div>

      {/* Decorative concentric geometric rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <svg
          className="absolute -right-20 -bottom-24 w-[540px] h-[380px] text-white/[0.09]"
          viewBox="0 0 500 400"
          fill="none"
        >
          <circle
            cx="280"
            cy="240"
            r="210"
            stroke="currentColor"
            strokeWidth="50"
          />
          <circle
            cx="280"
            cy="240"
            r="290"
            stroke="currentColor"
            strokeWidth="35"
          />
        </svg>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1 max-w-xl">
          <p
            className="text-[11px] font-bold tracking-widest uppercase min-h-[16px]"
            style={{ color: BANNER_COLORS.softBlue }}
          >
            {dateText}
          </p>

          <h1 className="text-2xl sm:text-[28px] lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Welcome back, {isMounted ? userName : "Student"}!
          </h1>

          <p className="text-xs sm:text-[13px] text-indigo-100 font-normal leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
